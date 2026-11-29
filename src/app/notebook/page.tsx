"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { getWordById, type VocabWord } from "@/data/hsk";
import { SPEAKING_SCENARIOS } from "@/data/speaking-scenarios";
import { useProgress } from "@/components/providers/ProgressProvider";
import { AudioButton } from "@/components/audio/AudioButton";

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}p ${String(secs).padStart(2, "0")}s`;
}

export default function NotebookPage() {
  const {
    progress,
    hydrated,
    syncStatus,
    account,
    lastSyncedAt,
    toggleBookmark,
    setDailyGoal,
    exportBackupJson,
    importBackupJson,
  } = useProgress();

  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const savedWords = progress.bookmarkedWordIds
    .map((id) => getWordById(id))
    .filter((w): w is VocabWord => Boolean(w));

  const examHistory = progress.examHistory ?? [];
  const completedScenarioIds = progress.completedScenarios ?? [];

  const handleExport = () => {
    const raw = exportBackupJson();
    const blob = new Blob([raw], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `han-ngu-lab-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice("Đã xuất tệp JSON sao lưu toàn bộ tiến độ học tập.");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importBackupJson(String(reader.result ?? ""));
      setNotice(res.message);
    };
    reader.readAsText(file);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 space-y-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--vermilion)]">
            Sổ tay cá nhân & Sao lưu dữ liệu
          </span>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            Kho Từ Vựng Đã Lưu & Hồ Sơ Học Tập
          </h1>
        </div>
        <div className="text-xs text-[var(--fg-muted)]">
          Trạng thái đồng bộ:{" "}
          <strong className="text-[var(--jade)]">
            {syncStatus === "saved"
              ? account ? "Đã đồng bộ tài khoản" : "Đã lưu trên thiết bị này"
              : syncStatus === "saving"
                ? "Đang đồng bộ..."
                : "Chỉ lưu trên thiết bị"}
          </strong>
          {hydrated && lastSyncedAt && (
            <span className="ml-1 opacity-75">
              ({new Date(lastSyncedAt).toLocaleTimeString("vi-VN")})
            </span>
          )}
        </div>
      </div>

      {/* Persistence & Daily Goal Controls */}
      <section className="surface-card rounded-2xl p-6 grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <h2 className="text-sm font-semibold">
            Mục tiêu tương tác mỗi ngày ({progress.dailyGoalWords} lượt/ngày)
          </h2>
          <p className="text-xs text-[var(--fg-muted)]">
            Mỗi lần lật ôn từ SRS, hoàn tất viết chữ Hán hoặc chấm phát âm đều cộng điểm giữ chuỗi Streak.
          </p>
          <input
            type="range"
            min={5}
            max={50}
            step={5}
            value={progress.dailyGoalWords}
            onChange={(e) => setDailyGoal(Number(e.target.value))}
            className="w-full accent-[var(--vermilion)]"
          />
        </div>

        <div className="space-y-2.5">
          <h2 className="text-sm font-semibold">
            Bảo toàn dữ liệu (tài khoản + thiết bị + tệp sao lưu)
          </h2>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="rounded-xl bg-[var(--jade)] px-4 py-2 text-xs font-semibold text-white"
            >
              ⬇ Tải bản sao lưu (.json)
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-medium hover:border-[var(--vermilion)]"
            >
              ⬆ Khôi phục từ tệp (.json)
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
          {notice && (
            <p className="text-xs font-medium text-[var(--jade)]">{notice}</p>
          )}
        </div>
      </section>

      {/* Persistent Official HSK Mock Exam History */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">
            Lịch sử Thi thử HSK ({examHistory.length})
          </h2>
          <Link
            href="/mock-exam"
            className="text-xs font-semibold text-[var(--vermilion)] hover:underline"
          >
            + Vào Phòng Thi Thử HSK 1–6 →
          </Link>
        </div>

        {examHistory.length === 0 ? (
          <div className="surface-card rounded-2xl p-6 text-sm text-[var(--fg-muted)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p>
              Chưa có bài thi thử nào được ghi nhận. Hãy thử sức với đề thi chuẩn 3 kỹ năng (Nghe · Đọc · Viết, thang 300 điểm) để lưu bảng điểm vào hồ sơ cá nhân!
            </p>
            <Link
              href="/mock-exam"
              className="shrink-0 rounded-full bg-[var(--vermilion)] px-4 py-2 text-xs font-semibold text-white text-center"
            >
              Thi thử ngay →
            </Link>
          </div>
        ) : (
          <div className="surface-card overflow-x-auto rounded-2xl">
            <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--bg-muted)]/60 text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Cấp độ</th>
                  <th className="px-4 py-3 font-semibold">Nghe (听力)</th>
                  <th className="px-4 py-3 font-semibold">Đọc (阅读)</th>
                  <th className="px-4 py-3 font-semibold">Viết (书写)</th>
                  <th className="px-4 py-3 font-semibold">Tổng / 300</th>
                  <th className="px-4 py-3 font-semibold">Kết quả</th>
                  <th className="px-4 py-3 font-semibold">Thời gian</th>
                  <th className="px-4 py-3 font-semibold">Ngày nộp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {examHistory.map((attempt) => (
                  <tr key={attempt.id} className="hover:bg-[var(--bg-muted)]/30">
                    <td className="px-4 py-3 font-semibold">
                      <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-xs">
                        HSK {attempt.hskLevel}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {attempt.listeningScore}/100
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {attempt.readingScore}/100
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {attempt.writingScore}/100
                    </td>
                    <td className="px-4 py-3 font-bold text-base text-[var(--fg)]">
                      {attempt.totalScore}
                      <span className="text-xs font-normal text-[var(--fg-muted)]">
                        /300
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          attempt.passed
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {attempt.passed ? "合格 · ĐẠT" : "未合格 · CHƯA ĐẠT"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--fg-muted)]">
                      {formatDuration(attempt.durationSeconds)}
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--fg-muted)]">
                      {hydrated
                        ? new Date(attempt.completedAt).toLocaleString("vi-VN", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : attempt.completedAt.slice(0, 10)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Completed AI Speaking Roleplay Scenarios */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">
            Hội thoại Nhập vai AI đã hoàn thành ({completedScenarioIds.length}/{SPEAKING_SCENARIOS.length})
          </h2>
          <Link
            href="/speaking"
            className="text-xs font-semibold text-[var(--jade)] hover:underline"
          >
            + Luyện phản xạ nói AI →
          </Link>
        </div>

        {completedScenarioIds.length === 0 ? (
          <div className="surface-card rounded-2xl p-6 text-sm text-[var(--fg-muted)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p>
              Chưa hoàn thành tình huống đóng vai giao tiếp AI nào. Hoàn tất tối thiểu 3 lượt đối thoại tiếng Trung tại Phòng Luyện Nói AI để lưu dấu ấn vào sổ tay!
            </p>
            <Link
              href="/speaking"
              className="shrink-0 rounded-full bg-[var(--jade)] px-4 py-2 text-xs font-semibold text-white text-center"
            >
              Vào Phòng Luyện Nói →
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {completedScenarioIds.map((scenarioId) => {
              const meta = SPEAKING_SCENARIOS.find((s) => s.id === scenarioId);
              return (
                <Link
                  key={scenarioId}
                  href="/speaking"
                  className="surface-card surface-card-hover rounded-2xl p-4 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        {meta ? `HSK ${meta.hskLevel}` : "AI Roleplay"}
                      </span>
                      <span className="text-xs font-semibold text-[var(--jade)]">
                        ✓ Đã hoàn thành
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-semibold">
                      {meta ? meta.title : scenarioId}
                    </h3>
                    {meta && (
                      <p className="mt-0.5 font-hanzi text-xs text-[var(--fg-muted)]">
                        {meta.titleZh} · {meta.titlePinyin}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Bookmarked Words */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold">
          Từ vựng đã đánh dấu sao ({savedWords.length})
        </h2>

        {savedWords.length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--fg-muted)]">
            Chưa có từ nào trong sổ tay. Khi học trong{" "}
            <Link
              href="/hsk/1/chao-hoi-va-dai-tu"
              className="font-semibold text-[var(--vermilion)] underline"
            >
              Phòng học HSK
            </Link>
            , hãy bấm nút <strong>☆ Lưu từ</strong> để ghim những từ cần chú ý vào đây!
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedWords.map((w) => (
              <div
                key={w.id}
                className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-hanzi text-3xl font-medium">
                        {w.hanzi}
                      </span>
                      <span className="ml-2 text-sm font-semibold text-[var(--vermilion)]">
                        {w.pinyin}
                      </span>
                    </div>
                    <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-[11px] font-medium">
                      HSK {w.hskLevel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--fg-muted)]">
                    <strong className="uppercase text-[var(--fg)]">
                      {w.hanViet}
                    </strong>{" "}
                    — {w.meaning}
                  </p>
                  <p className="mt-2 font-hanzi text-sm text-[var(--fg)]">
                    {w.example.zh}
                  </p>
                  <p className="text-xs text-[var(--fg-muted)]">
                    {w.example.vi}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border)] pt-3">
                  <div className="flex gap-1.5">
                    <AudioButton text={w.hanzi} speed={1} compact />
                    <AudioButton text={w.hanzi} speed={0.7} compact />
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(w.id)}
                    className="text-xs text-[var(--fg-muted)] hover:text-rose-600"
                  >
                    Bỏ lưu
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved AI Sentence Practice History */}
      {progress.sentenceNotes.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold">
            Nhật ký Đặt câu đã chấm điểm ({progress.sentenceNotes.length})
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {progress.sentenceNotes.map((note) => (
              <div
                key={note.id}
                className="surface-card rounded-2xl p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--jade)]">
                    Từ mục tiêu: {note.hanzi}
                  </span>
                  <span className="font-bold text-[var(--vermilion)]">
                    {note.score}/100 điểm
                  </span>
                </div>
                <p className="font-hanzi text-base">{note.sentence}</p>
                {note.correctedSentence &&
                  note.correctedSentence !== note.sentence && (
                    <p className="text-xs text-[var(--jade)]">
                      Gợi ý sửa: <span className="font-hanzi">{note.correctedSentence}</span>
                    </p>
                  )}
                <p className="text-xs text-[var(--fg-muted)]">{note.feedback}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
