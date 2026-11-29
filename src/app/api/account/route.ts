import { NextResponse } from "next/server";
import { createInitialProgress, normalizeProgressSnapshot, type UserStudyProgress } from "@/lib/srs";
import {
  buildExpiredSessionCookie,
  buildSessionCookie,
  createSession,
  getDatabase,
  getSessionAccount,
  hashSessionToken,
  isSameOriginRequest,
  normalizeUsername,
  sessionTokenFromRequest,
} from "@/lib/accounts";

export const preferredRegion = "sin1";

type AccountRow = {
  id: number;
  username: string;
  progress: Partial<UserStudyProgress>;
};

function unavailable() {
  return NextResponse.json(
    {
      ok: false,
      enabled: false,
      message: "Tính năng tài khoản đang được khởi tạo. Tiến độ trên thiết bị vẫn được giữ nguyên.",
    },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}

function isDatabaseMissing(error: unknown) {
  return error instanceof Error && error.message === "ACCOUNT_DATABASE_NOT_CONFIGURED";
}

export async function GET(request: Request) {
  try {
    const { ready } = getDatabase();
    await ready;
    const account = await getSessionAccount(request);
    return NextResponse.json(
      {
        ok: true,
        enabled: true,
        user: account ? { username: account.username } : null,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (isDatabaseMissing(error)) return unavailable();
    console.error("Account session lookup failed.");
    return unavailable();
  }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, message: "Yêu cầu không hợp lệ." }, { status: 403 });
  }

  const sessionToken = sessionTokenFromRequest(request);
  let body: { action?: string; username?: string; progress?: Partial<UserStudyProgress> };
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 1_000_000) {
      return NextResponse.json({ ok: false, message: "Dữ liệu gửi lên quá lớn." }, { status: 413 });
    }
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, message: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  if (body.action === "logout") {
    if (sessionToken && process.env.DATABASE_URL) {
      try {
        const { sql, ready } = getDatabase();
        await ready;
        await sql`DELETE FROM hsk_name_sessions WHERE token_hash = ${hashSessionToken(sessionToken)}`;
      } catch {
        // Clear the browser session even if the database is temporarily unavailable.
      }
    }
    return NextResponse.json(
      { ok: true },
      { headers: { "Set-Cookie": buildExpiredSessionCookie(), "Cache-Control": "no-store" } },
    );
  }

  const username = normalizeUsername(body.username);
  if (!username) {
    return NextResponse.json(
      { ok: false, code: "invalid_username", message: "Tên đăng nhập cần có 2–32 ký tự: chữ, số, khoảng trắng, _ hoặc -." },
      { status: 400 },
    );
  }

  try {
    const { sql, ready } = getDatabase();
    await ready;
    let account: AccountRow | undefined;

    if (body.action === "register") {
      let initialProgress = createInitialProgress();
      if (body.progress && typeof body.progress === "object" && body.progress.srsCards && body.progress.streak) {
        initialProgress = normalizeProgressSnapshot(body.progress);
      }
      const rows = await sql`
        INSERT INTO hsk_name_accounts (username, username_key, progress)
        VALUES (${username.username}, ${username.usernameKey}, ${JSON.stringify(initialProgress)}::jsonb)
        ON CONFLICT (username_key) DO NOTHING
        RETURNING id, username, progress
      `;
      account = rows[0] as AccountRow | undefined;
      if (!account) {
        return NextResponse.json(
          { ok: false, code: "username_taken", message: "Tên đăng nhập này đã được đặt. Hãy chọn tên khác." },
          { status: 409 },
        );
      }
    } else if (body.action === "login") {
      const rows = await sql`
        SELECT id, username, progress
        FROM hsk_name_accounts
        WHERE username_key = ${username.usernameKey}
        LIMIT 1
      `;
      account = rows[0] as AccountRow | undefined;
      if (!account) {
        return NextResponse.json(
          { ok: false, code: "account_not_found", message: "Chưa có tài khoản với tên này. Hãy tạo tài khoản trước." },
          { status: 404 },
        );
      }
    } else {
      return NextResponse.json({ ok: false, message: "Thao tác không hợp lệ." }, { status: 400 });
    }

    const token = await createSession(sql, account.id);
    return NextResponse.json(
      {
        ok: true,
        enabled: true,
        user: { username: account.username },
        progress: normalizeProgressSnapshot(account.progress),
      },
      { headers: { "Set-Cookie": buildSessionCookie(token), "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (isDatabaseMissing(error)) return unavailable();
    console.error("Account sign-in action failed.");
    return unavailable();
  }
}
