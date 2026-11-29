"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { getWordById, type VocabWord } from "@/data/hsk";
import { useProgress } from "@/components/providers/ProgressProvider";
import { AudioButton } from "@/components/audio/AudioButton";

export default function NotebookPage() {
  const {
    progress,
    syncStatus,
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
            Sổ tay cá nhân & Lưu trữ bền vững
          </span>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            Kho Từ Vựng Đã Lưu & Hồ Sơ Học Tập
          </h1>
        </div>
        <div className="text-xs text-[var(--fg-muted)]">
          Trạng thái đồng bộ:{" "}
          <strong className="text-[var(--jade)]">
            {syncStatus === "saved"
              ? "Đã ghi xuống máy chủ & trình duyệt"
              : syncStatus === "saving"
                ? "Đang đồng bộ..."
                : "Lưu cục bộ trình duyệt"}
          </strong>
          {lastSyncedAt && (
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
            Bảo toàn dữ liệu 3 lớp (LocalStorage + Server JSON + Tệp Backup)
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
