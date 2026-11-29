import { createHash, randomBytes } from "node:crypto";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

const SESSION_COOKIE_PRODUCTION = "__Host-hsk_session";
const SESSION_COOKIE_DEVELOPMENT = "hsk_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

let schemaPromise: Promise<void> | null = null;

export function accountCookieName() {
  return process.env.NODE_ENV === "production"
    ? SESSION_COOKIE_PRODUCTION
    : SESSION_COOKIE_DEVELOPMENT;
}

export function getDatabase() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("ACCOUNT_DATABASE_NOT_CONFIGURED");
  }

  const sql = neon(connectionString);
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS hsk_name_accounts (
          id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          username TEXT NOT NULL,
          username_key TEXT NOT NULL UNIQUE,
          progress JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS hsk_name_sessions (
          token_hash CHAR(64) PRIMARY KEY,
          account_id BIGINT NOT NULL REFERENCES hsk_name_accounts(id) ON DELETE CASCADE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS hsk_name_sessions_account_id_idx
        ON hsk_name_sessions(account_id)
      `;
    })().catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }

  return { sql, ready: schemaPromise };
}

export function normalizeUsername(input: unknown): {
  username: string;
  usernameKey: string;
} | null {
  if (typeof input !== "string") return null;
  const username = input.normalize("NFKC").trim().replace(/\s+/gu, " ");
  const length = Array.from(username).length;
  if (
    length < 2 ||
    length > 32 ||
    !/^[\p{L}\p{N}_-]+(?: [\p{L}\p{N}_-]+)*$/u.test(username)
  ) {
    return null;
  }

  return {
    username,
    usernameKey: username.toLocaleLowerCase("vi-VN"),
  };
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function readCookie(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;

  for (const cookie of cookieHeader.split(";")) {
    const separator = cookie.indexOf("=");
    if (separator < 0 || cookie.slice(0, separator).trim() !== name) continue;
    const value = cookie.slice(separator + 1).trim();
    return /^[A-Za-z0-9_-]{40,64}$/.test(value) ? value : null;
  }
  return null;
}

export function sessionTokenFromRequest(request: Request) {
  return readCookie(request, accountCookieName());
}

export function buildSessionCookie(token: string) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${accountCookieName()}=${token}; Max-Age=${SESSION_MAX_AGE_SECONDS}; Path=/; HttpOnly; SameSite=Lax${secure}`;
}

export function buildExpiredSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${accountCookieName()}=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax${secure}`;
}

export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

export async function createSession(sql: NeonQueryFunction<false, false>, accountId: string | number) {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
  await sql`
    INSERT INTO hsk_name_sessions (token_hash, account_id, expires_at)
    VALUES (${tokenHash}, ${accountId}, ${expiresAt.toISOString()})
  `;
  return token;
}

export async function getSessionAccount(request: Request) {
  const token = sessionTokenFromRequest(request);
  if (!token) return null;

  const { sql, ready } = getDatabase();
  await ready;
  const rows = await sql`
    SELECT a.id, a.username
    FROM hsk_name_sessions AS s
    INNER JOIN hsk_name_accounts AS a ON a.id = s.account_id
    WHERE s.token_hash = ${hashSessionToken(token)}
      AND s.expires_at > NOW()
    LIMIT 1
  `;
  return (rows[0] as { id: number; username: string } | undefined) ?? null;
}
