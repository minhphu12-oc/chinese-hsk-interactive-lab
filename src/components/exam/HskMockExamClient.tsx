"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AudioButton,
  playChineseTts,
  stopChineseTts,
} from "@/components/audio/AudioButton";
import { useProgress } from "@/components/providers/ProgressProvider";
import { AiDataNotice } from "@/components/ai/AiDataNotice";
import {
  getLevelMeta,
  type HskLevelNumber,
} from "@/data/hsk";
import {
  HSK_MOCK_EXAMS,
  countChineseChars,
  createRandomizedMockExam,
  getMockExamByLevel,
  getMockQuestionPoolByLevel,
  scoreMockExam,
  type AiWritingGradeResult,
  type ExamSectionKey,
  type HskMockExam,
  type MockExamQuestion,
  type MockExamScoreSummary,
} from "@/data/hsk/mock-exams";
import {
  HSK_PDF_AUDIO_RESOURCES,
  THATS_MANDARIN_ARCHIVE_URL,
} from "@/data/hsk/thatsmandarin-resources";

type ExamPhase = "lobby" | "exam" | "report";
type ReviewFilter = "all" | "wrong" | ExamSectionKey;

const SECTION_META: {
  key: ExamSectionKey;
  labelZh: string;
  labelVi: string;
  maxPoints: number;
  icon: string;
}[] = [
  {
    key: "listening",
    labelZh: "一、听力",
    labelVi: "Nghe hiểu",
    maxPoints: 100,
    icon: "🎧",
  },
  {
    key: "reading",
    labelZh: "二、阅读",
    labelVi: "Đọc hiểu",
    maxPoints: 100,
    icon: "📖",
  },
  {
    key: "writing",
    labelZh: "三、书写",
    labelVi: "Viết & Đặt câu",
    maxPoints: 100,
    icon: "✍️",
  },
];

const MAX_LISTENING_PLAYS = 2;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function HskMockExamClient() {
  const {
    progress,
    hydrated,
    customApiKey,
    reviewWord,
    saveExamAttempt,
    saveSentenceNote,
  } = useProgress();

  const [selectedLevel, setSelectedLevel] = useState<HskLevelNumber>(1);
  const [phase, setPhase] = useState<ExamPhase>("lobby");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [scrambleOrders, setScrambleOrders] = useState<Record<string, string[]>>(
    {},
  );
  const [clauseDrafts, setClauseDrafts] = useState<Record<string, string[]>>({});
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({});
  const [playingQuestionId, setPlayingQuestionId] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(20 * 60);

  // AI Writing state
  const [aiGrades, setAiGrades] = useState<Record<string, AiWritingGradeResult>>(
    {},
  );
  const [gradedDraftTexts, setGradedDraftTexts] = useState<
    Record<string, string>
  >({});
  const [gradingQuestionId, setGradingQuestionId] = useState<string | null>(null);
  const [submittingExam, setSubmittingExam] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  // Score report state
  const [scoreReport, setScoreReport] = useState<MockExamScoreSummary | null>(
    null,
  );
  const [animatedTotal, setAnimatedTotal] = useState(0);
  const [takenSeconds, setTakenSeconds] = useState(0);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");
  const [savedNoteIds, setSavedNoteIds] = useState<Record<string, boolean>>({});

  const [activeExam, setActiveExam] = useState<HskMockExam>(() =>
    getMockExamByLevel(1),
  );
  const previewExam = useMemo(
    () => getMockExamByLevel(selectedLevel),
    [selectedLevel],
  );
  const poolCount = useMemo(
    () => getMockQuestionPoolByLevel(selectedLevel).length,
    [selectedLevel],
  );
  const exam = phase === "lobby" ? previewExam : activeExam;
  const pdfArchive = HSK_PDF_AUDIO_RESOURCES[selectedLevel];
  const [pickedArchiveSet, setPickedArchiveSet] = useState<number>(1);
  const activeArchiveItem =
    pdfArchive.tests.find((t) => t.setNumber === pickedArchiveSet) ??
    pdfArchive.tests[0];

  const handlePickRandomArchiveSet = () => {
    const candidates = pdfArchive.tests.filter(
      (t) => t.setNumber !== pickedArchiveSet,
    );
    const pool = candidates.length > 0 ? candidates : pdfArchive.tests;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    if (chosen) setPickedArchiveSet(chosen.setNumber);
  };
  const levelMeta = useMemo(
    () => getLevelMeta(selectedLevel),
    [selectedLevel],
  );
  const currentQuestion: MockExamQuestion | undefined =
    exam.questions[currentIndex];

  const submitLockRef = useRef(false);

  // Read optional ?level=1..6 query param on client mount without dynamic bailout
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const rawLevel = Number(params.get("level"));
    if (rawLevel >= 1 && rawLevel <= 6) {
      const validLevel = rawLevel as HskLevelNumber;
      window.setTimeout(() => {
        setSelectedLevel(validLevel);
      }, 0);
    }
  }, []);

  // Stop any playing audio on unmount
  useEffect(() => {
    return () => {
      stopChineseTts();
    };
  }, []);

  const examHistory = useMemo(
    () => (hydrated ? (progress.examHistory ?? []) : []),
    [hydrated, progress.examHistory],
  );

  const bestScoreByLevel = useMemo(() => {
    const map = new Map<
      HskLevelNumber,
      { bestTotal: number; passed: boolean; attempts: number }
    >();
    for (const item of examHistory) {
      const prev = map.get(item.hskLevel);
      if (!prev) {
        map.set(item.hskLevel, {
          bestTotal: item.totalScore,
          passed: item.passed,
          attempts: 1,
        });
      } else {
        map.set(item.hskLevel, {
          bestTotal: Math.max(prev.bestTotal, item.totalScore),
          passed: prev.passed || item.passed,
          attempts: prev.attempts + 1,
        });
      }
    }
    return map;
  }, [examHistory]);

  const gradeSingleWriting = useCallback(
    async (
      question: MockExamQuestion,
      sentence: string,
    ): Promise<AiWritingGradeResult | null> => {
      const trimmed = sentence.trim();
      if (!question.targetWord || !trimmed) return null;

      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (customApiKey.trim()) {
          headers["x-gemini-api-key"] = customApiKey.trim();
        }
        const res = await fetch("/api/ai/grade-vocab", {
          method: "POST",
          headers,
          body: JSON.stringify({
            word: {
              hanzi: question.targetWord.hanzi,
              pinyin: question.targetWord.pinyin,
              meaning: question.targetWord.meaning,
              pos: question.targetWord.pos,
              hskLevel: question.targetWord.hskLevel,
              exampleZh: question.targetWord.exampleZh,
            },
            sentence: trimmed,
          }),
        });
        if (!res.ok) return null;
        const data = (await res.json()) as AiWritingGradeResult;
        if (typeof data.score === "number") {
          return data;
        }
        return null;
      } catch {
        return null;
      }
    },
    [customApiKey],
  );

  const finalizeExamSubmission = useCallback(
    async (currentRemaining: number) => {
      if (submitLockRef.current) return;
      submitLockRef.current = true;
      setSubmittingExam(true);
      setConfirmSubmitOpen(false);
      stopChineseTts();
      setPlayingQuestionId(null);

      const nextAiGrades: Record<string, AiWritingGradeResult> = {
        ...aiGrades,
      };

      // Grade any answered composition prompts via /api/ai/grade-vocab if ungraded or edited
      const pendingCompositions = exam.questions.filter((q) => {
        if (q.kind !== "writing-composition") return false;
        const text = (answers[q.id] ?? "").trim();
        if (!text) return false;
        return gradedDraftTexts[q.id] !== text || !nextAiGrades[q.id];
      });

      if (pendingCompositions.length > 0) {
        const gradedPairs = await Promise.all(
          pendingCompositions.map(async (q) => {
            const text = (answers[q.id] ?? "").trim();
            const result = await gradeSingleWriting(q, text);
            return { qId: q.id, text, result };
          }),
        );
        for (const item of gradedPairs) {
          if (item.result) {
            nextAiGrades[item.qId] = item.result;
          }
        }
        setAiGrades(nextAiGrades);
      }

      const summary = scoreMockExam(exam, answers, nextAiGrades);
      const elapsed = Math.max(
        1,
        exam.durationMinutes * 60 - Math.max(0, currentRemaining),
      );

      // Update SRS cards for tested curriculum vocabulary
      for (const q of exam.questions) {
        const detail = summary.details[q.id];
        const quality = detail?.isCorrect ? 5 : 2;
        for (const wordId of q.testedWordIds) {
          reviewWord(wordId, quality);
        }
      }

      // Persist the official exam attempt through ProgressProvider.
      saveExamAttempt?.({
        hskLevel: exam.level,
        listeningScore: summary.listeningScore,
        readingScore: summary.readingScore,
        writingScore: summary.writingScore,
        totalScore: summary.totalScore,
        passed: summary.passed,
        durationSeconds: elapsed,
      });

      setTakenSeconds(elapsed);
      setScoreReport(summary);
      setAnimatedTotal(0);
      setReviewFilter("all");
      setSubmittingExam(false);
      setPhase("report");
      submitLockRef.current = false;

      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [
      aiGrades,
      answers,
      exam,
      gradeSingleWriting,
      gradedDraftTexts,
      reviewWord,
      saveExamAttempt,
    ],
  );

  // Live countdown timer during exam phase
  useEffect(() => {
    if (phase !== "exam" || submittingExam) return;

    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void finalizeExamSubmission(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, submittingExam, finalizeExamSubmission]);

  // Animated score counter in report phase
  useEffect(() => {
    if (phase !== "report" || !scoreReport) return;
    const target = scoreReport.totalScore;
    if (target <= 0) {
      return;
    }

    let frame = 0;
    const totalFrames = 28;
    const interval = window.setInterval(() => {
      frame += 1;
      if (frame >= totalFrames) {
        setAnimatedTotal(target);
        window.clearInterval(interval);
      } else {
        const eased = 1 - Math.pow(1 - frame / totalFrames, 3);
        setAnimatedTotal(Math.round(target * eased));
      }
    }, 22);

    return () => window.clearInterval(interval);
  }, [phase, scoreReport]);

  const startExam = (level: HskLevelNumber) => {
    const storageKey = `hsk_last_exam_qids_${level}`;
    let prevIds: string[] =
      activeExam.level === level ? activeExam.questions.map((q) => q.id) : [];

    if (prevIds.length === 0 && typeof window !== "undefined") {
      try {
        const stored = window.sessionStorage.getItem(storageKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            prevIds = parsed.filter((x): x is string => typeof x === "string");
          }
        }
      } catch {
        // ignore storage errors
      }
    }

    const targetExam = createRandomizedMockExam(level, prevIds);

    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(
          storageKey,
          JSON.stringify(targetExam.questions.map((q) => q.id)),
        );
      } catch {
        // ignore storage errors
      }
    }

    stopChineseTts();
    submitLockRef.current = false;
    setSelectedLevel(level);
    setActiveExam(targetExam);
    setAnswers({});
    setScrambleOrders({});
    setClauseDrafts({});
    setPlayCounts({});
    setPlayingQuestionId(null);
    setAiGrades({});
    setGradedDraftTexts({});
    setGradingQuestionId(null);
    setConfirmSubmitOpen(false);
    setScoreReport(null);
    setSavedNoteIds({});
    setCurrentIndex(0);
    setRemainingSeconds(targetExam.durationMinutes * 60);
    setPhase("exam");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goToQuestion = (idx: number) => {
    const clamped = Math.max(0, Math.min(exam.questions.length - 1, idx));
    if (clamped !== currentIndex) {
      stopChineseTts();
      setPlayingQuestionId(null);
      setCurrentIndex(clamped);
    }
  };

  const goToSection = (section: ExamSectionKey) => {
    const firstIdx = exam.questions.findIndex((q) => q.section === section);
    if (firstIdx >= 0) {
      goToQuestion(firstIdx);
    }
  };

  const handlePlayListeningAudio = async (question: MockExamQuestion) => {
    if (!question.audioScriptZh) return;
    const usedPlays = playCounts[question.id] ?? 0;

    if (playingQuestionId === question.id) {
      stopChineseTts();
      setPlayingQuestionId(null);
      return;
    }

    if (usedPlays >= MAX_LISTENING_PLAYS) {
      return;
    }

    setPlayCounts((prev) => ({
      ...prev,
      [question.id]: (prev[question.id] ?? 0) + 1,
    }));
    setPlayingQuestionId(question.id);
    try {
      await playChineseTts(question.audioScriptZh, 1);
    } finally {
      setPlayingQuestionId((curr) => (curr === question.id ? null : curr));
    }
  };

  const handleSelectOption = (questionId: string, optionKey: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
  };

  const handleToggleClauseDraft = (
    question: MockExamQuestion,
    clauseKey: "A" | "B" | "C",
  ) => {
    const current = clauseDrafts[question.id] ?? [];
    const next = current.includes(clauseKey)
      ? current.filter((k) => k !== clauseKey)
      : [...current, clauseKey];

    setClauseDrafts((prev) => ({
      ...prev,
      [question.id]: next,
    }));

    if (next.length === 3) {
      const sequenceLabel = `${next[0]} → ${next[1]} → ${next[2]}`;
      const matchedOpt = question.options.find(
        (opt) => opt.textZh === sequenceLabel,
      );
      if (matchedOpt) {
        handleSelectOption(question.id, matchedOpt.key);
      }
    }
  };

  const handleAddScrambleTile = (
    question: MockExamQuestion,
    tileId: string,
  ) => {
    const tiles = question.tiles ?? [];
    const currentIds = scrambleOrders[question.id] ?? [];
    if (currentIds.includes(tileId)) return;

    const nextIds = [...currentIds, tileId];
    const sentenceBody = nextIds
      .map((id) => tiles.find((t) => t.id === id)?.textZh ?? "")
      .join("");
    const punct = question.endingPunctuation ?? "。";

    setScrambleOrders((prev) => ({
      ...prev,
      [question.id]: nextIds,
    }));
    setAnswers((prev) => ({
      ...prev,
      [question.id]: sentenceBody ? `${sentenceBody}${punct}` : "",
    }));
  };

  const handleRemoveScrambleTile = (
    question: MockExamQuestion,
    tileId: string,
  ) => {
    const tiles = question.tiles ?? [];
    const currentIds = scrambleOrders[question.id] ?? [];
    const nextIds = currentIds.filter((id) => id !== tileId);
    const sentenceBody = nextIds
      .map((id) => tiles.find((t) => t.id === id)?.textZh ?? "")
      .join("");
    const punct = question.endingPunctuation ?? "。";

    setScrambleOrders((prev) => ({
      ...prev,
      [question.id]: nextIds,
    }));
    setAnswers((prev) => ({
      ...prev,
      [question.id]: sentenceBody ? `${sentenceBody}${punct}` : "",
    }));
  };

  const handleResetScramble = (questionId: string) => {
    setScrambleOrders((prev) => ({
      ...prev,
      [questionId]: [],
    }));
    setAnswers((prev) => ({
      ...prev,
      [questionId]: "",
    }));
  };

  const handleLiveAiCheck = async (question: MockExamQuestion) => {
    const text = (answers[question.id] ?? "").trim();
    if (!text || !question.targetWord) return;

    setGradingQuestionId(question.id);
    const grade = await gradeSingleWriting(question, text);
    if (grade) {
      setAiGrades((prev) => ({
        ...prev,
        [question.id]: grade,
      }));
      setGradedDraftTexts((prev) => ({
        ...prev,
        [question.id]: text,
      }));
    }
    setGradingQuestionId(null);
  };

  const answeredCount = useMemo(
    () =>
      exam.questions.filter((q) => (answers[q.id] ?? "").trim().length > 0)
        .length,
    [exam.questions, answers],
  );

  // ==========================================================================
  // RENDER PHASE 1: EXAM LOBBY
  // ==========================================================================
  if (phase === "lobby") {
    const selectedBest = bestScoreByLevel.get(selectedLevel);

    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
        {/* Hero Banner */}
        <section className="surface-card rounded-3xl p-6 sm:p-10 relative overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--vermilion)]/30 bg-[var(--vermilion-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--vermilion)]">
                <span>🏛️</span>
                <span>HSK 全真模拟考场 · Chuẩn Hanban Quốc Tế</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
                Phòng Thi Thử HSK 1–6 Chuẩn Quốc Tế
              </h1>
              <p className="text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
                Trải nghiệm đầy đủ 3 phần thi chuẩn quốc tế{" "}
                <strong>Nghe hiểu (听力) · Đọc hiểu (阅读) · Viết câu (书写)</strong>{" "}
                trên thang điểm <strong>300</strong> (Đạt chuẩn từ{" "}
                <strong>180 điểm</strong>), tích hợp băng nghe tiếng Trung thực tế
                và giám khảo AI chấm câu trực tiếp.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 text-center">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-3">
                <div className="text-lg font-bold text-[var(--vermilion)] sm:text-xl">
                  1–6
                </div>
                <div className="text-[11px] text-[var(--fg-muted)]">
                  Đủ 6 cấp HSK
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-3">
                <div className="text-lg font-bold text-[var(--jade)] sm:text-xl">
                  300
                </div>
                <div className="text-[11px] text-[var(--fg-muted)]">
                  Thang điểm chuẩn
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-3">
                <div className="text-lg font-bold text-[var(--gold)] sm:text-xl">
                  ≥ 180
                </div>
                <div className="text-[11px] text-[var(--fg-muted)]">
                  Điểm đỗ (合格)
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HSK 1 -> HSK 6 Level Selector Grid */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold sm:text-xl">
              1. Chọn cấp độ đề thi HSK (HSK 1 → HSK 6)
            </h2>
            <span className="text-xs text-[var(--fg-muted)]">
              HSK 1–2 hiển thị Pinyin chuẩn đề thật · HSK 3–6 thuần chữ Hán
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {HSK_MOCK_EXAMS.map((item) => {
              const meta = getLevelMeta(item.level);
              const isSelected = item.level === selectedLevel;
              const stats = bestScoreByLevel.get(item.level);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedLevel(item.level)}
                  className={`surface-card surface-card-hover rounded-3xl p-5 text-left transition flex flex-col justify-between gap-4 ${
                    isSelected
                      ? "ring-2 ring-[var(--vermilion)] border-[var(--vermilion)]"
                      : ""
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                      >
                        <span>{item.code}</span>
                        <span>· {item.cefr}</span>
                      </span>

                      {stats ? (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            stats.passed
                              ? "bg-[var(--jade-soft)] text-[var(--jade)]"
                              : "bg-[var(--vermilion-soft)] text-[var(--vermilion)]"
                          }`}
                        >
                          Kỷ lục: {stats.bestTotal}/300{" "}
                          {stats.passed ? "· ĐẠT" : ""}
                        </span>
                      ) : (
                        <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-[11px] text-[var(--fg-muted)]">
                          Chưa thi
                        </span>
                      )}
                    </div>

                    <div>
                      <p className="font-hanzi text-base font-semibold text-[var(--fg)]">
                        {item.titleZh}
                      </p>
                      <p className="text-xs font-medium text-[var(--fg-muted)] mt-0.5">
                        {meta.title} ({meta.targetWords} từ vựng chuẩn)
                      </p>
                    </div>

                    <p className="text-xs leading-relaxed text-[var(--fg-muted)] line-clamp-3">
                      {item.descriptionVi}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--fg-muted)]">
                    <span>⏱ {item.durationMinutes} phút · {item.questions.length} câu</span>
                    <span className="font-semibold text-[var(--vermilion)]">
                      {isSelected ? "Đang chọn ✓" : "Chọn đề →"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Exam Room Briefing & Start CTA */}
        <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${levelMeta.badgeClass}`}
                >
                  {exam.code} · {exam.cefr}
                </span>
                <span className="rounded-full border border-[var(--jade)]/30 bg-[var(--jade)]/10 px-2.5 py-0.5 text-[11px] font-medium text-[var(--jade)]">
                  🎲 Ngân hàng {poolCount} câu · Trộn đề ngẫu nhiên mỗi lượt
                </span>
                <span className="text-xs text-[var(--fg-muted)]">
                  {exam.showPinyinInExam
                    ? "Có Pinyin trên đề (chuẩn HSK 1–2)"
                    : "Đề thuần Chữ Hán — mở Pinyin khi xem giải chi tiết (chuẩn HSK 3–6)"}
                </span>
              </div>
              <h3 className="mt-2 text-xl font-bold sm:text-2xl">
                {exam.titleVi}
              </h3>
              <p className="font-hanzi text-sm text-[var(--fg-muted)]">
                {exam.titleZh}
              </p>
            </div>

            <button
              type="button"
              onClick={() => startExam(selectedLevel)}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--vermilion)] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 cursor-pointer"
            >
              <span>Bắt đầu làm bài {exam.code} (Đề ngẫu nhiên)</span>
              <span>→</span>
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {SECTION_META.map((sec) => {
              const secQuestions = exam.questions.filter(
                (q) => q.section === sec.key,
              );
              return (
                <div
                  key={sec.key}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-hanzi font-bold text-base">
                      {sec.icon} {sec.labelZh}
                    </span>
                    <span className="rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] px-2.5 py-0.5 text-xs font-semibold">
                      {sec.maxPoints} điểm
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[var(--fg)]">
                    {sec.labelVi} · {secQuestions.length} câu hỏi
                  </p>
                  <p className="text-xs text-[var(--fg-muted)]">
                    {sec.key === "listening" &&
                      "Phán đoán Đúng/Sai & Nghe hội thoại 2 người (tối đa 2 lần nghe/câu trong giờ thi)."}
                    {sec.key === "reading" &&
                      "Điền từ vào ngữ cảnh, sắp xếp mệnh đề A-B-C & Đọc hiểu đoạn văn."}
                    {sec.key === "writing" &&
                      "Sắp xếp thẻ từ thành câu (连词成句) & Viết câu với từ mục tiêu chấm bằng AI."}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--bg-muted)] px-4 py-3 text-xs text-[var(--fg-muted)]">
            <span>
              ⏱ Thời gian phòng thi mô phỏng:{" "}
              <strong className="text-[var(--fg)]">
                {exam.durationMinutes} phút
              </strong>{" "}
              (Bài thi giấy đầy đủ {exam.officialFullDurationMinutes} phút) · Điều
              kiện đỗ:{" "}
              <strong className="text-[var(--jade)]">≥ 180 / 300 điểm</strong>
            </span>
            {selectedBest && (
              <span>
                Đã thi <strong>{selectedBest.attempts}</strong> lần · Điểm cao
                nhất:{" "}
                <strong className="text-[var(--fg)]">
                  {selectedBest.bestTotal}/300
                </strong>
              </span>
            )}
          </div>

          <details className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-xs" open>
            <summary className="cursor-pointer font-semibold text-[var(--fg)] flex flex-wrap items-center justify-between gap-2">
              <span>
                📚 Kho đề thi thử PDF + Audio {exam.code} (That&apos;s Mandarin — Tải trực tiếp không cần đăng nhập)
              </span>
              <span className="text-[11px] font-normal text-[var(--fg-muted)]">
                {pdfArchive.tests.length} bộ đề PDF & MP3
              </span>
            </summary>
            <div className="mt-3 space-y-3 border-t border-[var(--border)] pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--jade)]/30 bg-[var(--jade)]/5 px-3 py-2.5">
                <div className="space-y-0.5">
                  <div className="font-semibold text-[var(--fg)]">
                    🎲 Đề ngẫu nhiên đang chọn: {activeArchiveItem.label}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={activeArchiveItem.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg bg-[var(--vermilion)] px-3 py-1 font-semibold text-white hover:opacity-95"
                    >
                      📄 Mở / Tải PDF
                    </a>
                    <a
                      href={activeArchiveItem.audioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-[var(--jade)] bg-[var(--bg-elevated)] px-3 py-1 font-semibold text-[var(--jade)] hover:bg-[var(--jade)]/10"
                    >
                      🎧 Mở / Tải Audio MP3
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handlePickRandomArchiveSet}
                  className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1.5 font-semibold text-[var(--fg)] transition hover:border-[var(--vermilion)] cursor-pointer"
                >
                  🎲 Đổi đề PDF + Audio ngẫu nhiên
                </button>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                {pdfArchive.tests.map((item) => {
                  const isPicked = item.setNumber === activeArchiveItem.setNumber;
                  return (
                    <div
                      key={item.setNumber}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                        isPicked
                          ? "border-[var(--jade)] bg-[var(--jade)]/5"
                          : "border-[var(--border)] bg-[var(--bg-elevated)]"
                      }`}
                    >
                      <span className="font-medium text-[var(--fg)]">
                        {item.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <a
                          href={item.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-md bg-[var(--vermilion)]/10 px-2 py-0.5 font-medium text-[var(--vermilion)] hover:underline"
                        >
                          PDF
                        </a>
                        <a
                          href={item.audioUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-md bg-[var(--jade)]/10 px-2 py-0.5 font-medium text-[var(--jade)] hover:underline"
                        >
                          MP3
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-muted)]">
                <a
                  href={pdfArchive.pageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[var(--vermilion)] hover:underline"
                >
                  Trang bộ đề {exam.code} trên That&apos;s Mandarin →
                </a>
                <a
                  href={THATS_MANDARIN_ARCHIVE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                >
                  Kho tổng hợp HSK 1–6 (That&apos;s Mandarin)
                </a>
              </div>
            </div>
          </details>
        </section>

        {/* Recent Exam Attempts Summary */}
        {examHistory.length > 0 && (
          <section className="surface-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">
                📜 Lịch sử thi thử gần đây của bạn
              </h3>
              <Link
                href="/notebook"
                className="text-xs font-semibold text-[var(--vermilion)] hover:underline"
              >
                Xem toàn bộ trong Sổ tay →
              </Link>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {examHistory.slice(0, 6).map((rec) => (
                <div
                  key={rec.id}
                  className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-xs"
                >
                  <div>
                    <span className="font-bold">HSK {rec.hskLevel}</span>
                    <span className="ml-2 text-[var(--fg-muted)]">
                      Nghe {rec.listeningScore} · Đọc {rec.readingScore} · Viết{" "}
                      {rec.writingScore}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-bold ${
                      rec.passed
                        ? "bg-[var(--jade-soft)] text-[var(--jade)]"
                        : "bg-[var(--vermilion-soft)] text-[var(--vermilion)]"
                    }`}
                  >
                    {rec.totalScore}/300
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  // ==========================================================================
  // RENDER PHASE 2: LIVE EXAM MODE
  // ==========================================================================
  if (phase === "exam" && currentQuestion) {
    const q = currentQuestion;
    const isUrgent = remainingSeconds <= 60;
    const isWarning = remainingSeconds > 60 && remainingSeconds <= 180;
    const usedPlays = playCounts[q.id] ?? 0;
    const remainingPlays = Math.max(0, MAX_LISTENING_PLAYS - usedPlays);
    const isPlayingThis = playingQuestionId === q.id;
    const userAns = answers[q.id] ?? "";
    const placedTileIds = scrambleOrders[q.id] ?? [];
    const currentClauseDraft = clauseDrafts[q.id] ?? [];
    const currentAiDraft = aiGrades[q.id];
    const unansweredCount = exam.questions.length - answeredCount;

    return (
      <div className="min-h-screen pb-16">
        {/* Sticky Exam Top Bar */}
        <div className="sticky top-16 z-30 border-b border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  stopChineseTts();
                  setPlayingQuestionId(null);
                  setPhase("lobby");
                }}
                className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                ← Đổi cấp
              </button>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-sm">{exam.code}</span>
                  {exam.variantCode && (
                    <span className="rounded-full border border-[var(--jade)]/35 bg-[var(--jade)]/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--jade)]">
                      🎲 {exam.variantCode}
                    </span>
                  )}
                  <span className="hidden sm:inline text-xs text-[var(--fg-muted)] font-hanzi">
                    {exam.titleZh}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--fg-muted)]">
                  Đã trả lời <strong>{answeredCount}</strong> /{" "}
                  {exam.questions.length} câu
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                disabled={submittingExam}
                onClick={() => startExam(selectedLevel)}
                title="Sinh bộ 12 câu hỏi hoàn toàn mới từ ngân hàng đề"
                className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--fg)] transition hover:border-[var(--vermilion)] disabled:opacity-60 cursor-pointer"
              >
                🎲 Đổi đề mới
              </button>
              <div
                aria-live="polite"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-mono font-bold ${
                  isUrgent
                    ? "border-[var(--vermilion)] bg-[var(--vermilion-soft)] text-[var(--vermilion)] animate-pulse"
                    : isWarning
                      ? "border-amber-500/40 bg-amber-500/10 text-[var(--gold)]"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                }`}
              >
                <span>⏱</span>
                <span>{formatClock(remainingSeconds)}</span>
              </div>

              <button
                type="button"
                disabled={submittingExam}
                onClick={() => {
                  if (unansweredCount > 0) {
                    setConfirmSubmitOpen(true);
                  } else {
                    void finalizeExamSubmission(remainingSeconds);
                  }
                }}
                className="rounded-full bg-[var(--vermilion)] px-4 py-1.5 text-xs font-semibold text-white transition hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {submittingExam ? "Đang chấm bài..." : "Nộp bài chấm điểm"}
              </button>
            </div>
          </div>

          {/* Section Tabs */}
          <div className="mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-4 pb-2.5 sm:px-6">
            {SECTION_META.map((sec) => {
              const secQs = exam.questions.filter((item) => item.section === sec.key);
              const secDone = secQs.filter(
                (item) => (answers[item.id] ?? "").trim().length > 0,
              ).length;
              const isActive = q.section === sec.key;

              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => goToSection(sec.key)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold transition shrink-0 cursor-pointer ${
                    isActive
                      ? "border-[var(--vermilion)] bg-[var(--vermilion-soft)] text-[var(--vermilion)]"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                >
                  <span className="font-hanzi">{sec.labelZh}</span>
                  <span className="text-[11px] opacity-80">
                    ({secDone}/{secQs.length})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Submit Confirmation Bar */}
        {confirmSubmitOpen && (
          <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs">
              <div>
                <strong className="text-[var(--gold)]">
                  ⚠️ Bạn còn {unansweredCount} câu chưa hoàn thành.
                </strong>{" "}
                <span className="text-[var(--fg-muted)]">
                  Bạn muốn tiếp tục kiểm tra lại hay nộp bài ngay để xem phiếu điểm
                  300?
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmSubmitOpen(false)}
                  className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1.5 font-semibold"
                >
                  Làm tiếp
                </button>
                <button
                  type="button"
                  disabled={submittingExam}
                  onClick={() => void finalizeExamSubmission(remainingSeconds)}
                  className="rounded-full bg-[var(--vermilion)] px-4 py-1.5 font-semibold text-white"
                >
                  Xác nhận nộp bài ngay
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Exam Grid: Question Workspace + Navigator Sidebar */}
        <div className="mx-auto grid max-w-6xl gap-6 px-4 pt-6 sm:px-6 lg:grid-cols-[1fr_290px]">
          {/* Active Question Card */}
          <div className="surface-card rounded-3xl p-5 sm:p-8 space-y-6 animate-fade-up">
            {/* Part Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
              <div>
                <span className="font-hanzi text-sm font-bold text-[var(--vermilion)]">
                  {q.partTitleZh}
                </span>
                <p className="text-xs text-[var(--fg-muted)]">{q.partTitleVi}</p>
              </div>
              <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-semibold">
                Câu {q.number} / {exam.questions.length} · {q.points} điểm
              </span>
            </div>

            {/* LISTENING AUDIO CONSOLE */}
            {q.section === "listening" && q.audioScriptZh && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--vermilion)]">
                      🎧 Băng ghi âm chuẩn phòng thi HSK
                    </p>
                    <p className="text-xs text-[var(--fg-muted)]">
                      Mỗi câu nghe được phát tối đa{" "}
                      <strong>{MAX_LISTENING_PLAYS} lần</strong> trong giờ thi.
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      remainingPlays > 0
                        ? "bg-[var(--jade-soft)] text-[var(--jade)]"
                        : "bg-[var(--bg-muted)] text-[var(--fg-muted)]"
                    }`}
                  >
                    Đã nghe {usedPlays}/{MAX_LISTENING_PLAYS} lần
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={!isPlayingThis && remainingPlays === 0}
                    onClick={() => void handlePlayListeningAudio(q)}
                    className={`inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                      isPlayingThis
                        ? "bg-[var(--vermilion)] text-white"
                        : remainingPlays > 0
                          ? "bg-[var(--vermilion)] text-white hover:opacity-95"
                          : "border border-[var(--border)] bg-[var(--bg-muted)] text-[var(--fg-muted)] cursor-not-allowed"
                    }`}
                  >
                    {isPlayingThis ? (
                      <>
                        <span
                          className="inline-flex h-3.5 items-end gap-0.5"
                          aria-hidden="true"
                        >
                          <span className="h-3 w-0.5 rounded-full bg-current animate-soundbar-1" />
                          <span className="h-3.5 w-0.5 rounded-full bg-current animate-soundbar-2" />
                          <span className="h-2.5 w-0.5 rounded-full bg-current animate-soundbar-3" />
                        </span>
                        <span>Đang phát băng... (Bấm để dừng)</span>
                      </>
                    ) : remainingPlays > 0 ? (
                      <>
                        <span>🔊</span>
                        <span>
                          Phát băng ghi âm Câu {q.number} (còn {remainingPlays}{" "}
                          lượt)
                        </span>
                      </>
                    ) : (
                      <span>🔒 Đã dùng hết 2 lượt nghe chuẩn phòng thi</span>
                    )}
                  </button>
                </div>

                <p className="text-[11px] text-[var(--fg-muted)]">
                  💡 Lời thoại chữ Hán và Pinyin được ẩn trong lúc thi và sẽ hiển
                  thị đầy đủ kèm nút nghe lại không giới hạn ở Bảng điểm.
                </p>
              </div>
            )}

            {/* READING PASSAGE BOX */}
            {q.kind === "reading-passage" && q.passageZh && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                  Đoạn văn đọc hiểu (阅读材料)
                </span>
                <p className="font-hanzi text-lg leading-loose text-[var(--fg)]">
                  {q.passageZh}
                </p>
                {exam.showPinyinInExam && q.passagePinyin && (
                  <p className="text-xs leading-relaxed text-[var(--fg-muted)]">
                    {q.passagePinyin}
                  </p>
                )}
              </div>
            )}

            {/* QUESTION PROMPT */}
            <div className="space-y-1.5">
              {q.kind === "listening-tf" && (
                <span className="text-xs font-medium text-[var(--fg-muted)]">
                  Nhận định cần kiểm tra (判断句子):
                </span>
              )}
              <p className="font-hanzi text-xl sm:text-2xl font-medium whitespace-pre-line leading-relaxed">
                {q.promptZh}
              </p>
              {exam.showPinyinInExam && (
                <p className="text-xs sm:text-sm text-[var(--fg-muted)] whitespace-pre-line">
                  {q.pinyin}
                </p>
              )}
              {q.promptVi && (
                <p className="text-xs sm:text-sm text-[var(--fg-muted)] pt-1">
                  🇻🇳 {q.promptVi}
                </p>
              )}
            </div>

            {/* READING ORDER CLAUSES */}
            {q.kind === "reading-order" && q.clauses && (
              <div className="space-y-3">
                <div className="grid gap-2.5">
                  {q.clauses.map((cl) => {
                    const draftIndex = currentClauseDraft.indexOf(cl.key);
                    return (
                      <button
                        key={cl.key}
                        type="button"
                        onClick={() => handleToggleClauseDraft(q, cl.key)}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                          draftIndex >= 0
                            ? "border-[var(--vermilion)] bg-[var(--vermilion-soft)]/50"
                            : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--vermilion)]/50"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <p className="font-hanzi text-base sm:text-lg">
                            <strong className="mr-2 text-[var(--vermilion)]">
                              {cl.key}.
                            </strong>
                            {cl.textZh}
                          </p>
                          {exam.showPinyinInExam && (
                            <p className="text-xs text-[var(--fg-muted)]">
                              {cl.pinyin}
                            </p>
                          )}
                        </div>
                        {draftIndex >= 0 && (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--vermilion)] text-xs font-bold text-white">
                            {draftIndex + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[var(--fg-muted)]">
                  Mẹo: Bạn có thể bấm lần lượt vào 3 mệnh đề ở trên hoặc chọn trực
                  tiếp phương án thứ tự A / B / C / D bên dưới.
                </p>
              </div>
            )}

            {/* MCQ / TRUE-FALSE OPTIONS */}
            {(q.kind === "listening-tf" ||
              q.kind === "listening-mcq" ||
              q.kind === "reading-fill" ||
              q.kind === "reading-order" ||
              q.kind === "reading-passage") && (
              <div
                className={`grid gap-3 ${
                  q.kind === "listening-tf" ? "sm:grid-cols-2" : "sm:grid-cols-2"
                }`}
              >
                {q.options.map((opt) => {
                  const selected = userAns === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleSelectOption(q.id, opt.key)}
                      className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition cursor-pointer ${
                        selected
                          ? "border-[var(--vermilion)] bg-[var(--vermilion-soft)] text-[var(--fg)] ring-1 ring-[var(--vermilion)]"
                          : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--vermilion)]/60"
                      }`}
                    >
                      {q.kind !== "listening-tf" && (
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                            selected
                              ? "border-[var(--vermilion)] bg-[var(--vermilion)] text-white"
                              : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]"
                          }`}
                        >
                          {opt.key}
                        </span>
                      )}
                      <div>
                        <p className="font-hanzi text-lg font-medium">
                          {opt.textZh}
                        </p>
                        {exam.showPinyinInExam && opt.pinyin && (
                          <p className="text-xs text-[var(--fg-muted)]">
                            {opt.pinyin}
                          </p>
                        )}
                        {opt.meaningVi && (
                          <p className="text-xs text-[var(--fg-muted)]">
                            {opt.meaningVi}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* WRITING PART A: WORD SCRAMBLE (连词成句) */}
            {q.kind === "writing-scramble" && q.tiles && (
              <div className="space-y-4">
                {/* Answer Tray */}
                <div className="min-h-20 rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--bg)] p-4 flex flex-wrap items-center gap-2">
                  {placedTileIds.length === 0 ? (
                    <span className="text-xs text-[var(--fg-muted)]">
                      Bấm vào các thẻ từ bên dưới theo đúng thứ tự ngữ pháp để ghép
                      thành câu...
                    </span>
                  ) : (
                    <>
                      {placedTileIds.map((id) => {
                        const tile = q.tiles!.find((t) => t.id === id);
                        if (!tile) return null;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => handleRemoveScrambleTile(q, id)}
                            title="Bấm để gỡ thẻ từ này"
                            className="rounded-xl border border-[var(--vermilion)] bg-[var(--vermilion-soft)] px-3.5 py-2 text-left transition hover:opacity-80 cursor-pointer"
                          >
                            <span className="block font-hanzi text-lg font-medium text-[var(--fg)]">
                              {tile.textZh}
                            </span>
                            {exam.showPinyinInExam && (
                              <span className="block text-[11px] text-[var(--fg-muted)]">
                                {tile.pinyin}
                              </span>
                            )}
                          </button>
                        );
                      })}
                      <span className="font-hanzi text-2xl font-bold text-[var(--vermilion)] px-1">
                        {q.endingPunctuation ?? "。"}
                      </span>
                    </>
                  )}
                </div>

                {/* Available Tile Pool */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2.5">
                    {q.tiles.map((tile) => {
                      const used = placedTileIds.includes(tile.id);
                      return (
                        <button
                          key={tile.id}
                          type="button"
                          disabled={used}
                          onClick={() => handleAddScrambleTile(q, tile.id)}
                          className={`rounded-xl border px-4 py-2.5 text-left transition ${
                            used
                              ? "border-[var(--border)] bg-[var(--bg-muted)] opacity-35 cursor-not-allowed"
                              : "border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--vermilion)] cursor-pointer shadow-2xs"
                          }`}
                        >
                          <span className="block font-hanzi text-lg font-medium">
                            {tile.textZh}
                          </span>
                          {exam.showPinyinInExam && (
                            <span className="block text-[11px] text-[var(--fg-muted)]">
                              {tile.pinyin}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {placedTileIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleResetScramble(q.id)}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
                    >
                      ↺ Xếp lại
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* WRITING PART B: TARGET-WORD COMPOSITION (造句与写作) */}
            {q.kind === "writing-composition" && q.targetWord && (
              <div className="space-y-4">
                <AiDataNotice />
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[var(--vermilion-soft)] px-3.5 py-2 font-hanzi text-2xl font-bold text-[var(--vermilion)]">
                      {q.targetWord.hanzi}
                    </div>
                    <div>
                      <p className="text-xs font-semibold">
                        Từ bắt buộc sử dụng · {q.targetWord.pos}
                      </p>
                      <p className="text-xs text-[var(--fg-muted)]">
                        {exam.showPinyinInExam
                          ? `${q.targetWord.pinyin} — ${q.targetWord.meaning}`
                          : `Nghĩa gợi ý: ${q.targetWord.meaning}`}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      countChineseChars(userAns) >= (q.minChars ?? 6) &&
                      userAns.includes(q.targetWord.hanzi)
                        ? "bg-[var(--jade-soft)] text-[var(--jade)]"
                        : "bg-[var(--bg-muted)] text-[var(--fg-muted)]"
                    }`}
                  >
                    {countChineseChars(userAns)} / {q.minChars ?? 6}+ chữ Hán
                  </span>
                </div>

                <textarea
                  rows={3}
                  value={userAns}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [q.id]: e.target.value,
                    }))
                  }
                  placeholder={`Nhập câu tiếng Trung có chứa «${q.targetWord.hanzi}»...`}
                  className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 font-hanzi text-lg focus:border-[var(--vermilion)] focus:outline-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [q.id]: `${prev[q.id] ?? ""}${q.targetWord!.hanzi}`,
                        }))
                      }
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-hanzi hover:border-[var(--vermilion)] cursor-pointer"
                    >
                      + {q.targetWord.hanzi}
                    </button>
                    {["，", "。", "？", "！"].map((punct) => (
                      <button
                        key={punct}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: `${prev[q.id] ?? ""}${punct}`,
                          }))
                        }
                        className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-hanzi hover:border-[var(--vermilion)] cursor-pointer"
                      >
                        {punct}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={!userAns.trim() || gradingQuestionId === q.id}
                    onClick={() => void handleLiveAiCheck(q)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--vermilion)] bg-[var(--vermilion-soft)] px-4 py-1.5 text-xs font-semibold text-[var(--vermilion)] transition hover:opacity-90 disabled:opacity-45 cursor-pointer"
                  >
                    <span>✨</span>
                    <span>
                      {gradingQuestionId === q.id
                        ? "Giám khảo AI đang chấm..."
                        : "Chấm thử ngữ pháp bằng AI"}
                    </span>
                  </button>
                </div>

                {currentAiDraft && (
                  <div className="rounded-2xl border border-[var(--jade)]/35 bg-[var(--jade-soft)]/50 p-4 space-y-1.5 text-xs animate-fade-up">
                    <div className="flex items-center justify-between">
                      <strong className="text-[var(--jade)]">
                        Nhận xét sơ bộ của Giám khảo AI: {currentAiDraft.score}/100
                      </strong>
                      <span>
                        {currentAiDraft.isCorrectUsage
                          ? "✓ Dùng từ chuẩn"
                          : "⚠️ Cần chỉnh lại"}
                      </span>
                    </div>
                    <p className="text-[var(--fg)]">{currentAiDraft.feedback}</p>
                    <p className="text-[var(--fg-muted)]">
                      💡 {currentAiDraft.grammarTip}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Prev / Next Question Navigation Footer */}
            <div className="flex items-center justify-between border-t border-[var(--border)] pt-5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => goToQuestion(currentIndex - 1)}
                className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                ← Câu trước
              </button>

              {currentIndex < exam.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToQuestion(currentIndex + 1)}
                  className="rounded-full bg-[var(--fg)] px-5 py-2 text-xs font-semibold text-[var(--bg)] cursor-pointer"
                >
                  Câu tiếp theo →
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submittingExam}
                  onClick={() => {
                    if (unansweredCount > 0) {
                      setConfirmSubmitOpen(true);
                    } else {
                      void finalizeExamSubmission(remainingSeconds);
                    }
                  }}
                  className="rounded-full bg-[var(--vermilion)] px-6 py-2.5 text-xs font-semibold text-white cursor-pointer"
                >
                  {submittingExam ? "Đang chấm điểm..." : "Hoàn thành & Nộp bài ✓"}
                </button>
              )}
            </div>
          </div>

          {/* Right Question Navigator Panel */}
          <aside className="surface-card rounded-3xl p-5 h-fit space-y-5 lg:sticky lg:top-36">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Phiếu trả lời (答题卡)</h3>
              <span className="text-xs text-[var(--fg-muted)]">
                {answeredCount}/{exam.questions.length}
              </span>
            </div>

            {SECTION_META.map((sec) => {
              const secItems = exam.questions.filter(
                (item) => item.section === sec.key,
              );
              return (
                <div key={sec.key} className="space-y-2">
                  <p className="text-xs font-semibold text-[var(--fg-muted)] font-hanzi">
                    {sec.labelZh} ({sec.labelVi})
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {secItems.map((item) => {
                      const idx = exam.questions.findIndex(
                        (x) => x.id === item.id,
                      );
                      const isCurrent = idx === currentIndex;
                      const isDone = (answers[item.id] ?? "").trim().length > 0;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => goToQuestion(idx)}
                          className={`h-9 rounded-xl border text-xs font-bold transition cursor-pointer ${
                            isCurrent
                              ? "border-[var(--vermilion)] bg-[var(--vermilion)] text-white"
                              : isDone
                                ? "border-[var(--jade)]/40 bg-[var(--jade-soft)] text-[var(--jade)]"
                                : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:border-[var(--vermilion)]/50"
                          }`}
                        >
                          {item.number}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <div className="border-t border-[var(--border)] pt-4 space-y-2 text-[11px] text-[var(--fg-muted)]">
              <div className="flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded-sm bg-[var(--vermilion)]" />
                <span>Đang mở</span>
                <span className="ml-2 inline-block h-3 w-3 rounded-sm bg-[var(--jade-soft)] border border-[var(--jade)]/40" />
                <span>Đã làm</span>
                <span className="ml-2 inline-block h-3 w-3 rounded-sm bg-[var(--bg)] border border-[var(--border)]" />
                <span>Chưa làm</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER PHASE 3: OFFICIAL SCORE REPORT (HSK 成绩报告单)
  // ==========================================================================
  if (phase === "report" && scoreReport) {
    const filteredQuestions = exam.questions.filter((q) => {
      if (reviewFilter === "all") return true;
      if (reviewFilter === "wrong") {
        return !scoreReport.details[q.id]?.isCorrect;
      }
      return q.section === reviewFilter;
    });

    const wrongCount = exam.questions.filter(
      (q) => !scoreReport.details[q.id]?.isCorrect,
    ).length;

    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
        {/* Official HSK Score Certificate Card */}
        <section className="surface-card rounded-3xl p-6 sm:p-10 space-y-8 animate-fade-up relative overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--vermilion)]">
                Chinese Proficiency Test · Official Score Report
              </p>
              <h1 className="mt-1 font-hanzi text-2xl font-bold sm:text-3xl">
                HSK 成绩报告单 · Phiếu Điểm {exam.code}
              </h1>
              <p className="mt-1 text-xs text-[var(--fg-muted)]">
                {exam.titleVi} · Thời gian hoàn thành:{" "}
                <strong>{formatClock(takenSeconds)}</strong> · Đúng{" "}
                <strong>
                  {scoreReport.correctCount}/{scoreReport.totalQuestions}
                </strong>{" "}
                câu
              </p>
            </div>

            <div
              className={`rounded-2xl border-2 px-5 py-3 text-center ${
                scoreReport.passed
                  ? "border-[var(--jade)] bg-[var(--jade-soft)] text-[var(--jade)]"
                  : "border-[var(--vermilion)] bg-[var(--vermilion-soft)] text-[var(--vermilion)]"
              }`}
            >
              <div className="font-hanzi text-lg font-bold">
                {scoreReport.passed ? "合格 · ĐẠT CHUẨN" : "未合格 · CHƯA ĐẠT"}
              </div>
              <div className="text-[11px] font-medium">
                Chuẩn đỗ quốc tế: ≥ {scoreReport.passingScore} / 300
              </div>
            </div>
          </div>

          {/* 300-Point Breakdown */}
          <div className="grid gap-4 sm:grid-cols-4">
            {[
              {
                titleZh: "听力",
                titleVi: "Nghe hiểu",
                score: scoreReport.listeningScore,
                max: 100,
              },
              {
                titleZh: "阅读",
                titleVi: "Đọc hiểu",
                score: scoreReport.readingScore,
                max: 100,
              },
              {
                titleZh: "书写",
                titleVi: "Viết & Đặt câu",
                score: scoreReport.writingScore,
                max: 100,
              },
            ].map((sec) => (
              <div
                key={sec.titleZh}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-hanzi font-bold text-sm">
                    {sec.titleZh} · {sec.titleVi}
                  </span>
                  <span className="text-[var(--fg-muted)]">/ {sec.max}</span>
                </div>
                <div className="text-3xl font-bold">{sec.score}</div>
                <div className="h-2 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--jade)] transition-all duration-500"
                    style={{ width: `${sec.score}%` }}
                  />
                </div>
              </div>
            ))}

            <div className="rounded-2xl border-2 border-[var(--vermilion)]/40 bg-[var(--vermilion-soft)]/50 p-4 flex flex-col justify-between">
              <span className="font-hanzi text-sm font-bold text-[var(--vermilion)]">
                总分 · Tổng điểm
              </span>
              <div className="my-1 flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-[var(--vermilion)]">
                  {animatedTotal}
                </span>
                <span className="text-sm font-semibold text-[var(--fg-muted)]">
                  / 300
                </span>
              </div>
              <span className="text-[11px] text-[var(--fg-muted)]">
                ✓ Đã lưu vào Sổ tay & cập nhật SRS
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => startExam(selectedLevel)}
                className="rounded-full bg-[var(--vermilion)] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
              >
                ↺ Thi lại với đề {exam.code} ngẫu nhiên mới
              </button>
              {selectedLevel < 6 && (
                <button
                  type="button"
                  onClick={() =>
                    startExam((selectedLevel + 1) as HskLevelNumber)
                  }
                  className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-2.5 text-xs font-semibold hover:border-[var(--vermilion)] cursor-pointer"
                >
                  Thử sức HSK {selectedLevel + 1} →
                </button>
              )}
              <button
                type="button"
                onClick={() => setPhase("lobby")}
                className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-2.5 text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
              >
                Về Phòng chờ HSK 1–6
              </button>
            </div>

            <Link
              href="/notebook"
              className="text-xs font-semibold text-[var(--vermilion)] hover:underline"
            >
              Xem lịch sử điểm trong Sổ tay →
            </Link>
          </div>
        </section>

        {/* Detailed Question-by-Question Review */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">
              Chữa bài chi tiết, Băng ghi âm & Giải thích ngữ pháp
            </h2>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { key: "all", label: `Tất cả (${exam.questions.length})` },
                  { key: "wrong", label: `Cần xem lại (${wrongCount})` },
                  { key: "listening", label: "听力 Nghe" },
                  { key: "reading", label: "阅读 Đọc" },
                  { key: "writing", label: "书写 Viết" },
                ] as { key: ReviewFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setReviewFilter(tab.key)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    reviewFilter === tab.key
                      ? "border-[var(--vermilion)] bg-[var(--vermilion-soft)] text-[var(--vermilion)]"
                      : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="surface-card rounded-3xl p-8 text-center text-sm text-[var(--fg-muted)]">
              🎉 Xuất sắc! Bạn không có câu sai nào trong bộ lọc này.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((q) => {
                const detail = scoreReport.details[q.id];
                const aiInfo = aiGrades[q.id];
                const audioTarget =
                  q.audioScriptZh ?? q.passageZh ?? q.answer ?? q.promptZh;

                return (
                  <article
                    key={q.id}
                    className="surface-card rounded-3xl p-5 sm:p-7 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                            detail?.isCorrect
                              ? "bg-[var(--jade-soft)] text-[var(--jade)]"
                              : "bg-[var(--vermilion-soft)] text-[var(--vermilion)]"
                          }`}
                        >
                          Câu {q.number} · {detail?.earnedPoints ?? 0}/
                          {q.points} điểm
                        </span>
                        <span className="font-hanzi text-xs font-semibold text-[var(--fg-muted)]">
                          {q.partTitleZh}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <AudioButton
                          text={audioTarget}
                          speed={1}
                          compact
                          label="1.0x Nghe chuẩn"
                        />
                        <AudioButton
                          text={audioTarget}
                          speed={0.7}
                          compact
                          label="0.7x Nghe chậm"
                        />
                      </div>
                    </div>

                    {q.audioScriptZh && (
                      <div className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-4 space-y-1">
                        <span className="text-[11px] font-semibold uppercase text-[var(--vermilion)]">
                          🎧 Nguyên văn băng ghi âm (录音文本)
                        </span>
                        <p className="font-hanzi text-lg font-medium">
                          {q.audioScriptZh}
                        </p>
                        {q.audioPinyin && (
                          <p className="text-xs text-[var(--fg-muted)]">
                            {q.audioPinyin}
                          </p>
                        )}
                      </div>
                    )}

                    {q.passageZh && (
                      <div className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-4 space-y-1">
                        <span className="text-[11px] font-semibold uppercase text-[var(--fg-muted)]">
                          📖 Đoạn văn
                        </span>
                        <p className="font-hanzi text-base leading-relaxed">
                          {q.passageZh}
                        </p>
                        {q.passagePinyin && (
                          <p className="text-xs text-[var(--fg-muted)]">
                            {q.passagePinyin}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="space-y-1">
                      <p className="font-hanzi text-lg font-semibold whitespace-pre-line">
                        {q.promptZh}
                      </p>
                      <p className="text-xs text-[var(--fg-muted)] whitespace-pre-line">
                        {q.pinyin}
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 text-xs">
                      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                        <span className="block text-[11px] text-[var(--fg-muted)]">
                          Bài làm của bạn:
                        </span>
                        <p className="mt-1 font-hanzi text-base font-semibold">
                          {detail?.userAnswer
                            ? detail.userAnswer
                            : "(Bỏ trống)"}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-[var(--jade)]/35 bg-[var(--jade-soft)]/40 p-3.5">
                        <span className="block text-[11px] text-[var(--jade)] font-semibold">
                          Đáp án chuẩn / Câu mẫu:
                        </span>
                        <p className="mt-1 font-hanzi text-base font-bold text-[var(--jade)]">
                          {q.answer}
                        </p>
                        {q.answerPinyin && (
                          <p className="text-[11px] text-[var(--fg-muted)]">
                            {q.answerPinyin}
                          </p>
                        )}
                      </div>
                    </div>

                    {aiInfo && q.targetWord && (
                      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong>
                            ✨ Chấm bài viết AI ({aiInfo.score}/100):
                          </strong>
                          <button
                            type="button"
                            disabled={Boolean(savedNoteIds[q.id])}
                            onClick={() => {
                              saveSentenceNote({
                                wordId: q.targetWord!.wordId,
                                hanzi: q.targetWord!.hanzi,
                                sentence:
                                  detail?.userAnswer || aiInfo.correctedSentence,
                                score: aiInfo.score,
                                correctedSentence: aiInfo.correctedSentence,
                                feedback: aiInfo.feedback,
                              });
                              setSavedNoteIds((prev) => ({
                                ...prev,
                                [q.id]: true,
                              }));
                            }}
                            className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1 font-semibold hover:border-[var(--vermilion)] disabled:opacity-60 cursor-pointer"
                          >
                            {savedNoteIds[q.id]
                              ? "✓ Đã lưu vào Sổ tay"
                              : "📒 Lưu câu sửa vào Sổ tay"}
                          </button>
                        </div>
                        <p className="font-hanzi text-base text-[var(--vermilion)]">
                          Câu gợi ý tự nhiên: {aiInfo.correctedSentence}
                        </p>
                        <p className="text-[var(--fg)]">{aiInfo.feedback}</p>
                      </div>
                    )}

                    <div className="rounded-2xl bg-[var(--bg-muted)] p-4 text-xs leading-relaxed space-y-1">
                      <p className="font-semibold text-[var(--fg)]">
                        🇻🇳 Nghĩa chuẩn: {q.answerVi}
                      </p>
                      <p className="text-[var(--fg-muted)]">
                        💡 <strong>Giải thích ngữ pháp:</strong> {q.explanation}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  return null;
}
