import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import {
  createInitialProgress,
  mergeProgressSnapshots,
  type UserStudyProgress,
} from "@/lib/srs";

const DATA_DIR = path.join(process.cwd(), "data");
const PROGRESS_FILE = path.join(DATA_DIR, "user-progress.json");

async function readDiskProgress(): Promise<UserStudyProgress | null> {
  try {
    const raw = await fs.readFile(PROGRESS_FILE, "utf8");
    const parsed = JSON.parse(raw) as UserStudyProgress;
    if (parsed && typeof parsed === "object" && parsed.srsCards) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function writeDiskProgress(progress: UserStudyProgress): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${PROGRESS_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(progress, null, 2), "utf8");
  await fs.rename(tempFile, PROGRESS_FILE);
}

export async function GET() {
  const stored = await readDiskProgress();
  return NextResponse.json({
    ok: true,
    progress: stored ?? createInitialProgress(),
    hasDiskSnapshot: Boolean(stored),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      progress?: UserStudyProgress;
      replace?: boolean;
    };

    if (!body?.progress || typeof body.progress !== "object") {
      return NextResponse.json(
        { ok: false, error: "Dữ liệu tiến độ không hợp lệ." },
        { status: 400 },
      );
    }

    const existing = await readDiskProgress();
    const nextProgress = body.replace
      ? body.progress
      : mergeProgressSnapshots(body.progress, existing);

    await writeDiskProgress(nextProgress);

    return NextResponse.json({
      ok: true,
      savedAt: new Date().toISOString(),
      progress: nextProgress,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Không thể lưu dữ liệu tiến độ lên máy chủ." },
      { status: 500 },
    );
  }
}
