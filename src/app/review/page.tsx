"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ALL_WORDS,
  HSK_LEVELS,
  getWordById,
  type HskLevelNumber,
  type VocabWord,
} from "@/data/hsk";
import type { SrsQuality } from "@/lib/srs";
import { useProgress } from "@/components/providers/ProgressProvider";
import { AudioButton } from "@/components/audio/AudioButton";

export default function SrsReviewPage() {
  const { dueWordIds, reviewWord } = useProgress();
  const [practiceLevel, setPracticeLevel] = useState<HskLevelNumber>(1);
  const [customSession, setCustomSession] = useState<VocabWord[] | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [completedInSession, setCompletedInSession] = useState(0);

  const dueWords = useMemo(
    () =>
      dueWordIds
        .map((id) => getWordById(id))
        .filter((w): w is VocabWord => Boolean(w)),
    [dueWordIds],
  );

  const queue = customSession ?? dueWords;
  const currentWord = queue[0];

  const startQuickSprint = (level: HskLevelNumber) => {
    const candidates = ALL_WORDS.filter((w) => w.hskLevel === level).slice(
      0,
      10,
    );
    setCustomSession(candidates);
    setRevealed(false);
    setCompletedInSession(0);
  };

  const handleGrade = (quality: SrsQuality) => {
    if (!currentWord) return;
    reviewWord(currentWord.id, quality);
    setRevealed(false);
    setCompletedInSession((c) => c + 1);
    if (customSession) {
      const remaining = customSession.slice(1);
      setCustomSession(remaining.length > 0 ? remaining : null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--vermilion)]">
            Thuật toán Lặp lại Ngắt quãng SM-2
          </span>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            Phòng Ôn Tập Ghi Nhớ Dài Hạn
          </h1>
        </div>
        <span className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1 text-xs font-medium">
          Đã ôn phiên này: <strong>{completedInSession}</strong> từ
        </span>
      </div>

      {currentWord ? (
        <div className="surface-card rounded-3xl p-6 sm:p-10 space-y-6 animate-fade-up">
          <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
            <span>
              HSK {currentWord.hskLevel} · Còn <strong>{queue.length}</strong> thẻ trong hàng đợi
            </span>
            <span>Bộ thủ: {currentWord.radical}</span>
          </div>

          <div className="py-6 text-center">
            <div className="font-hanzi text-6xl sm:text-7xl font-medium">
              {currentWord.hanzi}
            </div>
            <div className="mt-4 flex justify-center gap-2">
              <AudioButton text={currentWord.hanzi} speed={1} />
              <AudioButton text={currentWord.hanzi} speed={0.7} />
            </div>
          </div>

          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] py-4 text-sm font-semibold transition hover:border-[var(--vermilion)]"
            >
              Hiện Pinyin, Âm Hán Việt & Đáp án
            </button>
          ) : (
            <div className="space-y-5 animate-fade-up">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 text-center space-y-1.5">
                <p className="text-xl font-semibold text-[var(--vermilion)]">
                  {currentWord.pinyin}
                </p>
                <p className="text-sm">
                  <strong className="uppercase">{currentWord.hanViet}</strong> —{" "}
                  {currentWord.meaning} ({currentWord.pos})
                </p>
                <p className="pt-2 font-hanzi text-lg text-[var(--fg)]">
                  {currentWord.example.zh}
                </p>
                <p className="text-xs text-[var(--fg-muted)]">
                  {currentWord.example.pinyin} · {currentWord.example.vi}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { q: 1 as SrsQuality, title: "Quên rồi", sub: "Ôn lại sau 10p" },
                  { q: 3 as SrsQuality, title: "Nhớ mang máng", sub: "Ôn sau 1 ngày" },
                  { q: 4 as SrsQuality, title: "Nhớ chuẩn", sub: "Ôn sau 4 ngày" },
                  { q: 5 as SrsQuality, title: "Phản xạ ngay", sub: "Ôn sau 7+ ngày" },
                ].map((btn) => (
                  <button
                    key={btn.q}
                    type="button"
                    onClick={() => handleGrade(btn.q)}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3 text-center transition hover:border-[var(--vermilion)]"
                  >
                    <span className="block text-xs font-semibold">
                      {btn.title}
                    </span>
                    <span className="block text-[11px] text-[var(--fg-muted)]">
                      {btn.sub}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="surface-card rounded-3xl p-8 text-center space-y-5">
          <div className="text-4xl">🍵</div>
          <h2 className="text-xl font-bold">
            Tuyệt vời! Bạn đã hoàn tất toàn bộ từ vựng đến hạn ôn hôm nay.
          </h2>
          <p className="mx-auto max-w-md text-sm text-[var(--fg-muted)]">
            Bạn có thể mở một lượt ôn nhanh 10 từ theo cấp độ bất kỳ bên dưới, hoặc quay về Lộ trình học bài mới.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {HSK_LEVELS.map((lvl) => (
              <button
                key={lvl.level}
                type="button"
                onClick={() => setPracticeLevel(lvl.level)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                  practiceLevel === lvl.level
                    ? "border-[var(--vermilion)] bg-[var(--vermilion-soft)] text-[var(--vermilion)]"
                    : "border-[var(--border)] text-[var(--fg-muted)]"
                }`}
              >
                {lvl.code}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => startQuickSprint(practiceLevel)}
              className="rounded-full bg-[var(--vermilion)] px-6 py-2.5 text-xs font-semibold text-white"
            >
              Ôn nhanh 10 từ HSK {practiceLevel}
            </button>
            <Link
              href="/#lo-trinh"
              className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-6 py-2.5 text-xs font-medium"
            >
              Về Lộ trình HSK 1–6
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
