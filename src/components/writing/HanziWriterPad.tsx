"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import HanziWriter from "hanzi-writer";
import { extractHanziChars } from "@/data/hsk";

interface HanziWriterPadProps {
  wordId: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  isMastered?: boolean;
  onCompleteWord?: (wordId: string) => void;
}

export function HanziWriterPad({
  wordId,
  hanzi,
  pinyin,
  meaning,
  isMastered = false,
  onCompleteWord,
}: HanziWriterPadProps) {
  const chars = useMemo(() => extractHanziChars(hanzi), [hanzi]);
  const [selectedCharIdx, setSelectedCharIdx] = useState(0);
  const [mode, setMode] = useState<"animate" | "quiz">("animate");
  const [showOutline, setShowOutline] = useState(true);
  const [mistakes, setMistakes] = useState(0);
  const [strokeProgress, setStrokeProgress] = useState<string>(
    "Bấm «Xem nét mẫu» hoặc chuyển sang «Tự viết kiểm tra»",
  );
  const [completedChars, setCompletedChars] = useState<Record<number, boolean>>({});
  const [loadError, setLoadError] = useState(false);

  const targetRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriter | null>(null);

  const activeChar = chars[selectedCharIdx] ?? chars[0] ?? "好";

  const startQuiz = useCallback(
    (writerInstance: HanziWriter, charIndex: number) => {
      setMistakes(0);
      setStrokeProgress("Hãy dùng chuột hoặc ngón tay tô theo thứ tự nét chuẩn...");
      writerInstance.quiz({
        showHintAfterMisses: 2,
        highlightOnComplete: true,
        onCorrectStroke: (strokeData) => {
          setStrokeProgress(
            `Đúng nét ${strokeData.strokeNum + 1}! Còn ${strokeData.strokesRemaining} nét nữa.`,
          );
        },
        onMistake: (strokeData) => {
          setMistakes(strokeData.totalMistakes);
          setStrokeProgress(
            `Lệch nét số ${strokeData.strokeNum + 1} — hãy kéo theo đúng chiều nét bút nhé!`,
          );
        },
        onComplete: (summaryData) => {
          setMistakes(summaryData.totalMistakes);
          setStrokeProgress(
            summaryData.totalMistakes === 0
              ? `Tuyệt vời! Bạn viết chữ «${activeChar}» chuẩn xác 100% không sai nét nào!`
              : `Hoàn thành chữ «${activeChar}» (${summaryData.totalMistakes} lần lệch nét).`,
          );
          setCompletedChars((prev) => {
            const next = { ...prev, [charIndex]: true };
            const allDone = chars.every((_, idx) => Boolean(next[idx]));
            if (allDone && onCompleteWord) {
              onCompleteWord(wordId);
            }
            return next;
          });
        },
      });
    },
    [activeChar, chars, onCompleteWord, wordId],
  );

  useEffect(() => {
    const container = targetRef.current;
    if (!container || !activeChar) return;

    container.innerHTML = "";

    const isDark = document.documentElement.classList.contains("dark");

    try {
      const writer = HanziWriter.create(container, activeChar, {
        width: 260,
        height: 260,
        padding: 18,
        showOutline,
        showCharacter: mode === "animate",
        strokeAnimationSpeed: 1.05,
        delayBetweenStrokes: 210,
        strokeColor: isDark ? "#f4f3ee" : "#18181b",
        radicalColor: isDark ? "#e86b51" : "#c84b31",
        outlineColor: isDark ? "#333a48" : "#dfd8ca",
        drawingColor: isDark ? "#52b788" : "#c84b31",
        drawingWidth: 22,
        onLoadCharDataError: () => {
          setLoadError(true);
        },
      });

      writerRef.current = writer;

      if (mode === "quiz") {
        startQuiz(writer, selectedCharIdx);
      } else {
        void writer.animateCharacter();
      }
    } catch {
      setLoadError(true);
    }

    return () => {
      container.innerHTML = "";
      writerRef.current = null;
    };
  }, [activeChar, mode, showOutline, selectedCharIdx, startQuiz]);

  const handleAnimate = () => {
    if (mode !== "animate") {
      setMode("animate");
      return;
    }
    setStrokeProgress(`Đang trình diễn thứ tự từng nét chữ «${activeChar}»...`);
    void writerRef.current?.animateCharacter();
  };

  const handleStartQuiz = () => {
    if (mode !== "quiz") {
      setMode("quiz");
      return;
    }
    if (writerRef.current) {
      startQuiz(writerRef.current, selectedCharIdx);
    }
  };

  return (
    <div className="surface-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold tracking-wider uppercase text-[var(--vermilion)]">
              Ô Chữ Mễ · 米字格
            </span>
            {isMastered && (
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                ✓ Đã luyện nét
              </span>
            )}
          </div>
          <h3 className="mt-1 text-lg font-semibold">
            <span className="font-hanzi text-2xl mr-2">{hanzi}</span>
            <span className="text-sm font-normal text-[var(--fg-muted)]">
              {pinyin} — {meaning}
            </span>
          </h3>
        </div>

        {/* Character selector for multi-character words */}
        {chars.length > 1 && (
          <div className="flex items-center gap-1.5">
            {chars.map((ch, idx) => {
              const done = Boolean(completedChars[idx]);
              const active = idx === selectedCharIdx;
              return (
                <button
                  key={`${ch}-${idx}`}
                  type="button"
                  onClick={() => setSelectedCharIdx(idx)}
                  className={`font-hanzi relative flex h-11 w-11 items-center justify-center rounded-xl border text-xl transition ${
                    active
                      ? "border-[var(--vermilion)] bg-[var(--vermilion-soft)] text-[var(--vermilion)] font-semibold"
                      : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--fg-muted)]"
                  }`}
                >
                  {ch}
                  {done && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[10px] text-white">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[280px_1fr] md:items-center">
        {/* Mi Zi Ge Canvas Box */}
        <div className="mx-auto flex flex-col items-center">
          <div className="relative h-[264px] w-[264px] rounded-2xl border-2 border-[var(--vermilion)]/45 bg-[var(--bg)] shadow-inner overflow-hidden">
            {/* Traditional Mi Zi Ge guide lines */}
            <svg
              viewBox="0 0 260 260"
              className="pointer-events-none absolute inset-0 h-full w-full text-[var(--vermilion)]/20"
              aria-hidden="true"
            >
              <line x1="130" y1="0" x2="130" y2="260" stroke="currentColor" strokeDasharray="5 5" />
              <line x1="0" y1="130" x2="260" y2="130" stroke="currentColor" strokeDasharray="5 5" />
              <line x1="0" y1="0" x2="260" y2="260" stroke="currentColor" strokeDasharray="3 6" />
              <line x1="260" y1="0" x2="0" y2="260" stroke="currentColor" strokeDasharray="3 6" />
              <rect x="8" y="8" width="244" height="244" fill="none" stroke="currentColor" strokeWidth="1" />
            </svg>

            {loadError ? (
              <div className="flex h-full flex-col items-center justify-center p-4 text-center">
                <span className="font-hanzi text-7xl text-[var(--fg)]">{activeChar}</span>
                <p className="mt-2 text-xs text-[var(--fg-muted)]">
                  Đang ngoại tuyến — hiển thị mẫu chữ tĩnh để bạn quan sát cấu trúc nét.
                </p>
              </div>
            ) : (
              <div
                ref={targetRef}
                className="relative z-10 flex h-full w-full cursor-crosshair items-center justify-center touch-none"
              />
            )}
          </div>
        </div>

        {/* Controls & Guidance */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleAnimate}
              className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                mode === "animate"
                  ? "bg-[var(--vermilion)] text-white shadow-sm"
                  : "border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--vermilion)]"
              }`}
            >
              ▶ Xem nét mẫu
            </button>

            <button
              type="button"
              onClick={handleStartQuiz}
              className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                mode === "quiz"
                  ? "bg-[var(--jade)] text-white shadow-sm"
                  : "border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--jade)]"
              }`}
            >
              ✎ Tự viết kiểm tra
            </button>

            <button
              type="button"
              onClick={() => setShowOutline((v) => !v)}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg-muted)] transition hover:text-[var(--fg)]"
            >
              {showOutline ? "Ẩn nét mờ" : "Hiện nét mờ"}
            </button>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
            <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
              <span>Trạng thái bút pháp</span>
              <span>Lỗi lệch nét: <strong className="text-[var(--fg)]">{mistakes}</strong></span>
            </div>
            <p className="mt-1.5 text-sm font-medium text-[var(--fg)]">{strokeProgress}</p>
          </div>

          <div className="rounded-xl border border-[var(--border)]/70 bg-[var(--bg-muted)]/60 p-3.5 text-xs leading-relaxed text-[var(--fg-muted)]">
            <strong className="text-[var(--fg)]">Quy tắc 7 nét vàng:</strong> Ngang trước sổ sau (十) · Phẩy trước mác sau (人) · Trên trước dưới sau (三) · Trái trước phải sau (好) · Ngoài trước trong sau (月) · Vào nhà trước đóng cửa sau (回).
            <span className="mt-1 block text-[var(--vermilion)]">
              Màu đỏ chu sa đánh dấu <strong>Bộ thủ chính</strong> của chữ Hán.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
