"use client";

import { useState } from "react";
import type { VocabWord } from "@/data/hsk";
import type { SrsQuality } from "@/lib/srs";
import { useProgress } from "@/components/providers/ProgressProvider";
import { AudioButton } from "@/components/audio/AudioButton";

interface VocabStudyDeckProps {
  words: VocabWord[];
  onSelectWordForWriting?: (word: VocabWord) => void;
  onSelectWordForSpeech?: (word: VocabWord) => void;
}

const SRS_BUTTONS: {
  quality: SrsQuality;
  label: string;
  sub: string;
  toneClass: string;
}[] = [
  {
    quality: 1,
    label: "Chưa nhớ",
    sub: "10 phút",
    toneClass:
      "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:border-rose-500",
  },
  {
    quality: 3,
    label: "Hơi khó",
    sub: "1 ngày",
    toneClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:border-amber-500",
  },
  {
    quality: 4,
    label: "Đã nhớ",
    sub: "4 ngày",
    toneClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:border-emerald-500",
  },
  {
    quality: 5,
    label: "Rất thuộc",
    sub: "7+ ngày",
    toneClass:
      "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:border-sky-500",
  },
];

export function VocabStudyDeck({
  words,
  onSelectWordForWriting,
  onSelectWordForSpeech,
}: VocabStudyDeckProps) {
  const { progress, reviewWord, toggleBookmark } = useProgress();
  const [viewMode, setViewMode] = useState<"both" | "flashcard" | "table">("both");
  const [activeIndex, setActiveIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [filterText, setFilterText] = useState("");

  const activeWord = words[activeIndex] ?? words[0];

  const filteredWords = words.filter((w) => {
    if (!filterText.trim()) return true;
    const q = filterText.toLowerCase();
    return (
      w.hanzi.includes(q) ||
      w.pinyin.toLowerCase().includes(q) ||
      w.hanViet.toLowerCase().includes(q) ||
      w.meaning.toLowerCase().includes(q)
    );
  });

  const handleGrade = (quality: SrsQuality) => {
    if (!activeWord) return;
    reviewWord(activeWord.id, quality);
    setFlipped(false);
    setActiveIndex((idx) => (idx + 1) % words.length);
  };

  if (!activeWord) return null;

  const isBookmarked = progress.bookmarkedWordIds.includes(activeWord.id);
  const activeSrs = progress.srsCards[activeWord.id];

  return (
    <div className="space-y-8">
      {/* View Switcher & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] p-1 text-xs">
          {[
            { id: "both", label: "Thẻ lật + Bảng từ" },
            { id: "flashcard", label: "Chỉ thẻ Flashcard 3D" },
            { id: "table", label: "Bảng tra cứu chi tiết" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id as "both" | "flashcard" | "table")}
              className={`rounded-full px-3.5 py-1.5 font-medium transition ${
                viewMode === tab.id
                  ? "bg-[var(--vermilion)] text-white"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="Tìm chữ Hán, Pinyin, Hán Việt, nghĩa..."
          className="w-full sm:w-68 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-1.5 text-xs outline-none focus:border-[var(--vermilion)]"
        />
      </div>

      {/* 3D Interactive Focus Flashcard */}
      {(viewMode === "both" || viewMode === "flashcard") && (
        <div className="mx-auto max-w-2xl">
          <div className="mb-2.5 flex items-center justify-between text-xs text-[var(--fg-muted)]">
            <span>
              Thẻ từ <strong className="text-[var(--fg)]">{activeIndex + 1}</strong> /{" "}
              {words.length}
            </span>
            <span>Bấm vào thẻ để lật xem ví dụ & mẹo nhớ</span>
          </div>

          <div
            onClick={() => setFlipped((v) => !v)}
            className="perspective-1000 h-[330px] sm:h-[310px] w-full cursor-pointer select-none"
          >
            <div className={`flip-card-inner ${flipped ? "is-flipped" : ""}`}>
              {/* Front Face */}
              <div className="flip-card-face surface-card flex flex-col justify-between rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[var(--bg-muted)] px-3 py-1 text-xs font-medium text-[var(--fg-muted)]">
                      {activeWord.pos}
                    </span>
                    <span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--fg-muted)]">
                      Bộ thủ: {activeWord.radical}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBookmark(activeWord.id);
                    }}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      isBookmarked
                        ? "border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--vermilion)]"
                    }`}
                  >
                    {isBookmarked ? "★ Đã lưu sổ tay" : "☆ Lưu từ"}
                  </button>
                </div>

                <div className="my-auto text-center">
                  <div className="font-hanzi text-6xl sm:text-7xl font-medium tracking-wide text-[var(--fg)]">
                    {activeWord.hanzi}
                  </div>
                  <div className="mt-3 text-xl font-medium text-[var(--vermilion)]">
                    {activeWord.pinyin}
                  </div>
                  <div className="mt-1 text-sm text-[var(--fg-muted)]">
                    Âm Hán Việt: <strong className=" uppercase tracking-wide text-[var(--fg)]">{activeWord.hanViet}</strong> ·{" "}
                    <span>{activeWord.meaning}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div className="flex items-center gap-2">
                    <AudioButton text={activeWord.hanzi} speed={1} />
                    <AudioButton text={activeWord.hanzi} speed={0.7} />
                  </div>
                  <span className="text-xs text-[var(--fg-muted)]">
                    Lật mặt sau →
                  </span>
                </div>
              </div>

              {/* Back Face */}
              <div className="flip-card-face flip-card-back surface-card flex flex-col justify-between rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--jade)]">
                    Ngữ cảnh & Ghi nhớ sâu
                  </span>
                  <span className="font-hanzi text-2xl font-semibold">
                    {activeWord.hanzi} ({activeWord.pinyin})
                  </span>
                </div>

                <div className="my-auto space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <p className="font-hanzi text-2xl text-[var(--fg)]">
                    {activeWord.example.zh}
                  </p>
                  <p className="text-sm font-medium text-[var(--vermilion)]">
                    {activeWord.example.pinyin}
                  </p>
                  <p className="text-sm text-[var(--fg-muted)]">
                    {activeWord.example.vi}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <AudioButton text={activeWord.example.zh} speed={1} label="Nghe câu 1.0x" compact />
                    <AudioButton text={activeWord.example.zh} speed={0.7} label="Nghe chậm 0.7x" compact />
                  </div>
                </div>

                {activeWord.memoryTip && (
                  <p className="text-xs leading-relaxed text-[var(--fg-muted)]">
                    💡 <strong className="text-[var(--fg)]">Mẹo nhớ chiết tự:</strong>{" "}
                    {activeWord.memoryTip}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* SRS Self-Grading & Prev/Next Bar */}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setActiveIndex((idx) => (idx - 1 + words.length) % words.length);
                }}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium hover:border-[var(--vermilion)]"
              >
                ← Từ trước
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setActiveIndex((idx) => (idx + 1) % words.length);
                }}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium hover:border-[var(--vermilion)]"
              >
                Từ tiếp →
              </button>
              {activeSrs?.mastered && (
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  ✓ Đã thuộc SRS
                </span>
              )}
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {SRS_BUTTONS.map((btn) => (
                <button
                  key={btn.quality}
                  type="button"
                  onClick={() => handleGrade(btn.quality)}
                  className={`rounded-xl border px-2.5 py-1.5 text-center transition ${btn.toneClass}`}
                >
                  <span className="block text-xs font-semibold">{btn.label}</span>
                  <span className="block text-[10px] opacity-80">{btn.sub}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Structured Vocabulary Table (tuvung123-inspired + upgraded interactive actions) */}
      {(viewMode === "both" || viewMode === "table") && (
        <div className="surface-card overflow-hidden rounded-2xl">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5">
            <h3 className="text-sm font-semibold">
              Bảng Từ Vựng Theo Lộ Trình ({filteredWords.length} từ)
            </h3>
            <span className="text-xs text-[var(--fg-muted)]">
              Bấm nghe Audio, luyện nét hoặc chấm phát âm từng từ
            </span>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {filteredWords.map((word, index) => {
              const srs = progress.srsCards[word.id];
              const saved = progress.bookmarkedWordIds.includes(word.id);
              const wrote = progress.writingMasteredIds.includes(word.id);
              const speechBest = progress.pronunciationScores[word.id];

              return (
                <div
                  key={word.id}
                  className="grid gap-4 p-4 sm:p-5 transition hover:bg-[var(--bg-muted)]/45 lg:grid-cols-[200px_1fr_auto] lg:items-center"
                >
                  {/* Column 1: Hanzi + Pinyin + Han Viet */}
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-xs font-mono text-[var(--fg-muted)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="font-hanzi text-3xl font-medium text-[var(--fg)]">
                        {word.hanzi}
                      </span>
                      <span className="text-sm font-semibold text-[var(--vermilion)]">
                        {word.pinyin}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[var(--fg-muted)]">
                      <span className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 font-medium uppercase text-[var(--fg)]">
                        {word.hanViet}
                      </span>
                      <span>· {word.pos}</span>
                      <span>· Bộ {word.radical}</span>
                    </div>
                  </div>

                  {/* Column 2: Meaning + Example */}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--fg)]">
                        {word.meaning}
                      </span>
                      {srs?.mastered && (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                          Đã thuộc
                        </span>
                      )}
                      {wrote && (
                        <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300">
                          Đã viết nét
                        </span>
                      )}
                      {speechBest !== undefined && (
                        <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[11px] font-medium text-violet-700 dark:text-violet-300">
                          Phát âm: {speechBest}đ
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--fg-muted)]">
                      <span className="font-hanzi text-sm text-[var(--fg)] mr-1.5">
                        {word.example.zh}
                      </span>
                      ({word.example.pinyin}) — {word.example.vi}
                    </p>
                  </div>

                  {/* Column 3: Quick Interactive Actions */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <AudioButton text={word.hanzi} speed={1} label="1.0x" compact />
                    <AudioButton text={word.hanzi} speed={0.7} label="0.7x" compact />
                    {onSelectWordForWriting && (
                      <button
                        type="button"
                        onClick={() => onSelectWordForWriting(word)}
                        className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs text-[var(--fg-muted)] transition hover:border-[var(--jade)] hover:text-[var(--fg)]"
                      >
                        ✎ Luyện chữ
                      </button>
                    )}
                    {onSelectWordForSpeech && (
                      <button
                        type="button"
                        onClick={() => onSelectWordForSpeech(word)}
                        className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs text-[var(--fg-muted)] transition hover:border-[var(--vermilion)] hover:text-[var(--fg)]"
                      >
                        🎙 Chấm nói
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleBookmark(word.id)}
                      title={saved ? "Bỏ lưu khỏi sổ tay" : "Lưu vào sổ tay"}
                      className={`rounded-full border px-2.5 py-1 text-xs transition ${
                        saved
                          ? "border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                      }`}
                    >
                      {saved ? "★" : "☆"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
