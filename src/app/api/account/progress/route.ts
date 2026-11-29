import { NextResponse } from "next/server";
import { normalizeProgressSnapshot, type UserStudyProgress } from "@/lib/srs";
import { getDatabase, getSessionAccount, isSameOriginRequest } from "@/lib/accounts";

export const preferredRegion = "sin1";

function unavailable() {
  return NextResponse.json(
    { ok: false, message: "Không thể đồng bộ tài khoản lúc này. Tiến độ trên thiết bị vẫn được giữ nguyên." },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}

function isDatabaseMissing(error: unknown) {
  return error instanceof Error && error.message === "ACCOUNT_DATABASE_NOT_CONFIGURED";
}

export async function GET(request: Request) {
  try {
    const account = await getSessionAccount(request);
    if (!account) {
      return NextResponse.json({ ok: false, message: "Vui lòng đăng nhập lại." }, { status: 401 });
    }
    const { sql, ready } = getDatabase();
    await ready;
    const rows = await sql`
      SELECT progress
      FROM hsk_name_accounts
      WHERE id = ${account.id}
      LIMIT 1
    `;
    if (!rows[0]) {
      return NextResponse.json({ ok: false, message: "Không tìm thấy tài khoản." }, { status: 404 });
    }
    return NextResponse.json(
      { ok: true, progress: normalizeProgressSnapshot(rows[0].progress as Partial<UserStudyProgress>) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (isDatabaseMissing(error)) return unavailable();
    console.error("Account progress read failed.");
    return unavailable();
  }
}

async function saveProgress(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, message: "Yêu cầu không hợp lệ." }, { status: 403 });
  }

  let body: { progress?: Partial<UserStudyProgress> };
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 1_000_000) {
      return NextResponse.json({ ok: false, message: "Dữ liệu tiến độ quá lớn." }, { status: 413 });
    }
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, message: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  if (!body.progress || typeof body.progress !== "object" || !body.progress.srsCards || !body.progress.streak) {
    return NextResponse.json({ ok: false, message: "Dữ liệu tiến độ không hợp lệ." }, { status: 400 });
  }

  try {
    const account = await getSessionAccount(request);
    if (!account) {
      return NextResponse.json({ ok: false, message: "Vui lòng đăng nhập lại." }, { status: 401 });
    }
    const { sql, ready } = getDatabase();
    await ready;
    const progress = normalizeProgressSnapshot(body.progress);
    await sql`
      UPDATE hsk_name_accounts
      SET progress = ${JSON.stringify(progress)}::jsonb,
          updated_at = NOW()
      WHERE id = ${account.id}
    `;
    return NextResponse.json(
      { ok: true, savedAt: new Date().toISOString() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (isDatabaseMissing(error)) return unavailable();
    console.error("Account progress write failed.");
    return unavailable();
  }
}

export async function PUT(request: Request) {
  return saveProgress(request);
}

export async function POST(request: Request) {
  return saveProgress(request);
}
