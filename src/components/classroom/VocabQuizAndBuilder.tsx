"use client";

import { useMemo, useState } from "react";
import type { VocabWord } from "@/data/hsk";
import { useProgress } from "@/components/providers/ProgressProvider";
import { AudioButton } from "@/components/audio/AudioButton";
import { AiDataNotice } from "@/components/ai/AiDataNotice";

interface SentenceGradeResponse {
  score: number;
  isCorrectUsage: boolean;
  correctedSentence: string;
  correctedPinyin: string;
  vietnameseMeaning: string;
  feedback: string;
  grammarTip: string;
  mode: "gemini-ai" | "local-checker";
}

export function VocabQuizAndBuilder({ words }: { words: VocabWord[] }) {
  const { customApiKey, reviewWord, saveSentenceNote } = useProgress();

  // Part 1: Fast Interactive Vocabulary Quiz
  const [qIdx, setQIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  const currentTarget = words[qIdx % words.length];

  const options = useMemo(() => {
    if (!currentTarget) return [];
    const others = words.filter((w) => w.id !== currentTarget.id);
    // Deterministic shuffle based on qIdx + word id so hydration stays pure
    const pool = [...others].sort((a, b) =>
      (a.id + qIdx).localeCompare(b.id + qIdx),
    );
    const picks = [currentTarget, ...pool.slice(0, 3)];
    return picks.sort((a, b) =>
      (a.pinyin + qIdx).localeCompare(b.pinyin + qIdx),
    );
  }, [currentTarget, qIdx, words]);

  const handlePickOption = (choice: VocabWord) => {
    if (selectedChoice) return;
    setSelectedChoice(choice.id);
    setAnsweredCount((c) => c + 1);
    const correct = choice.id === currentTarget.id;
    if (correct) {
      setQuizScore((s) => s + 1);
      reviewWord(currentTarget.id, 4);
    } else {
      reviewWord(currentTarget.id, 1);
    }
  };

  const nextQuestion = () => {
    setSelectedChoice(null);
    setQIdx((i) => (i + 1) % words.length);
  };

  // Part 2: AI Sentence Builder & Vocabulary Usage Grader
  const [targetWordId, setTargetWordId] = useState(words[0]?.id ?? "");
  const [userSentence, setUserSentence] = useState("");
  const [grading, setGrading] = useState(false);
  const [gradeResult, setGradeResult] = useState<SentenceGradeResponse | null>(
    null,
  );

  const sentenceWord =
    words.find((w) => w.id === targetWordId) ?? words[0];

  const handleGradeSentence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sentenceWord || !userSentence.trim() || grading) return;
    setGrading(true);
    setGradeResult(null);

    try {
      const res = await fetch("/api/ai/grade-vocab", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customApiKey ? { "x-gemini-api-key": customApiKey } : {}),
        },
        body: JSON.stringify({
          word: {
            hanzi: sentenceWord.hanzi,
            pinyin: sentenceWord.pinyin,
            meaning: sentenceWord.meaning,
            pos: sentenceWord.pos,
            hskLevel: sentenceWord.hskLevel,
            exampleZh: sentenceWord.example.zh,
          },
          sentence: userSentence.trim(),
        }),
      });

      const data = (await res.json()) as SentenceGradeResponse;
      setGradeResult(data);
      saveSentenceNote({
        wordId: sentenceWord.id,
        hanzi: sentenceWord.hanzi,
        sentence: userSentence.trim(),
        score: data.score,
        correctedSentence: data.correctedSentence,
        feedback: data.feedback,
      });
    } catch {
      // Ignore network failure
    } finally {
      setGrading(false);
    }
  };

  if (!currentTarget || !sentenceWord) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Left: Interactive Audio + Meaning Quiz */}
      <div className="surface-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3.5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--vermilion)]">
              Phản xạ Nghe & Nhận mặt chữ
            </span>
            <h3 className="text-base font-semibold">
              Trắc nghiệm Từ vựng Tức thì
            </h3>
          </div>
          <span className="rounded-full bg-[var(--bg-muted)] px-3 py-1 text-xs font-semibold">
            Đúng {quizScore}/{answeredCount}
          </span>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 text-center">
          <p className="text-xs text-[var(--fg-muted)]">
            Nghe phát âm hoặc đọc chữ Hán sau và chọn nghĩa chính xác:
          </p>
          <div className="mt-2 font-hanzi text-5xl font-medium">
            {currentTarget.hanzi}
          </div>
          <div className="mt-3 flex justify-center gap-2">
            <AudioButton text={currentTarget.hanzi} speed={1} label="Nghe từ" />
            <AudioButton text={currentTarget.hanzi} speed={0.7} label="0.7x" />
          </div>
        </div>

        <div className="space-y-2.5">
          {options.map((opt) => {
            const isPicked = selectedChoice === opt.id;
            const isAnswer = opt.id === currentTarget.id;
            let stateClass =
              "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--vermilion)]";
            if (selectedChoice) {
              if (isAnswer) {
                stateClass =
                  "border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200";
              } else if (isPicked) {
                stateClass =
                  "border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200";
              } else {
                stateClass = "border-[var(--border)] opacity-55";
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePickOption(opt)}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition ${stateClass}`}
              >
                <span>
                  <strong className="font-medium">{opt.meaning}</strong>
                  <span className="ml-2 text-xs opacity-75">
                    ({opt.hanViet})
                  </span>
                </span>
                {selectedChoice && (
                  <span className="text-xs font-medium">{opt.pinyin}</span>
                )}
              </button>
            );
          })}
        </div>

        {selectedChoice && (
          <div className="flex items-center justify-between pt-1">
            <p className="text-xs text-[var(--fg-muted)]">
              {selectedChoice === currentTarget.id
                ? "🎉 Chính xác! Đã cộng điểm vào lịch trình ôn SRS."
                : `Đáp án đúng: ${currentTarget.hanzi} (${currentTarget.pinyin}) — ${currentTarget.meaning}`}
            </p>
            <button
              type="button"
              onClick={nextQuestion}
              className="rounded-xl bg-[var(--vermilion)] px-4 py-2 text-xs font-semibold text-white"
            >
              Câu tiếp theo →
            </button>
          </div>
        )}
      </div>

      {/* Right: AI Vocabulary Sentence Grader */}
      <div className="surface-card rounded-2xl p-6 space-y-5">
        <div className="border-b border-[var(--border)] pb-3.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--jade)]">
            Thực hành Đặt câu & Chấm điểm Từ vựng AI
          </span>
          <h3 className="text-base font-semibold">
            Tự đặt câu tiếng Trung — AI sửa ngữ pháp & tự động lưu sổ tay
          </h3>
        </div>

        <AiDataNotice />

        <form onSubmit={handleGradeSentence} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--fg-muted)]">
              1. Chọn từ mục tiêu muốn luyện đặt câu:
            </label>
            <select
              value={sentenceWord.id}
              onChange={(e) => {
                setTargetWordId(e.target.value);
                setGradeResult(null);
              }}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--vermilion)]"
            >
              {words.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.hanzi} ({w.pinyin}) — {w.meaning} [{w.pos}]
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--fg-muted)]">
            Câu mẫu gợi ý:{" "}
            <strong className="font-hanzi text-sm text-[var(--fg)]">
              {sentenceWord.example.zh}
            </strong>{" "}
            — {sentenceWord.example.vi}
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--fg-muted)]">
              2. Nhập câu tiếng Trung của bạn (có chứa chữ{" "}
              <strong className="font-hanzi text-[var(--fg)]">
                {sentenceWord.hanzi}
              </strong>
              ):
            </label>
            <textarea
              rows={3}
              value={userSentence}
              onChange={(e) => setUserSentence(e.target.value)}
              placeholder={`Ví dụ: ${sentenceWord.example.zh}`}
              className="font-hanzi mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-base outline-none focus:border-[var(--vermilion)]"
            />
          </div>

          <button
            type="submit"
            disabled={grading || !userSentence.trim()}
            className="w-full rounded-xl bg-[var(--jade)] py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-45"
          >
            {grading ? "AI đang chấm điểm câu của bạn..." : "✦ Chấm điểm Đặt câu với AI"}
          </button>
        </form>

        {gradeResult && (
          <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 animate-fade-up">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--jade)]">
                Điểm vận dụng từ vựng ({gradeResult.mode === "gemini-ai" ? "Gemini AI" : "Bộ kiểm tra Ngữ pháp"})
              </span>
              <span className="text-2xl font-bold text-[var(--vermilion)]">
                {gradeResult.score}/100
              </span>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3">
              <span className="text-[11px] text-[var(--fg-muted)]">
                Câu chuẩn tự nhiên bản xứ:
              </span>
              <p className="font-hanzi mt-0.5 text-lg font-medium">
                {gradeResult.correctedSentence}
              </p>
              {gradeResult.correctedPinyin && (
                <p className="text-xs text-[var(--vermilion)]">
                  {gradeResult.correctedPinyin}
                </p>
              )}
              {gradeResult.vietnameseMeaning && (
                <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                  Nghĩa: {gradeResult.vietnameseMeaning}
                </p>
              )}
            </div>

            <p className="text-xs leading-relaxed text-[var(--fg)]">
              {gradeResult.feedback}
            </p>
            {gradeResult.grammarTip && (
              <p className="text-xs text-[var(--fg-muted)]">
                📌 <strong>Lưu ý ngữ pháp:</strong> {gradeResult.grammarTip}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
