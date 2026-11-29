"use client";

import Link from "next/link";
import { useState } from "react";
import type { HskLesson, HskLevelMeta, VocabWord } from "@/data/hsk";
import { useProgress } from "@/components/providers/ProgressProvider";
import { VocabStudyDeck } from "./VocabStudyDeck";
import { HanziWriterPad } from "@/components/writing/HanziWriterPad";
import { PronunciationGrader } from "@/components/ai/PronunciationGrader";
import { VocabQuizAndBuilder } from "./VocabQuizAndBuilder";
import { AiTutorPanel } from "@/components/ai/AiTutorPanel";
import { AudioButton } from "@/components/audio/AudioButton";

type ClassroomTab = "vocab" | "writing" | "speech" | "quiz" | "tutor";

interface LessonClassroomClientProps {
  lesson: HskLesson;
  levelMeta: HskLevelMeta;
  prevLesson?: HskLesson;
  nextLesson?: HskLesson;
}

export function LessonClassroomClient({
  lesson,
  levelMeta,
  prevLesson,
  nextLesson,
}: LessonClassroomClientProps) {
  const { progress, markWritingMastered } = useProgress();
  const [activeTab, setActiveTab] = useState<ClassroomTab>("vocab");
  const [selectedWord, setSelectedWord] = useState<VocabWord>(lesson.words[0]);

  const learnedInLesson = lesson.words.filter((w) =>
    Boolean(progress.srsCards[w.id]),
  ).length;

  const tabs: { id: ClassroomTab; label: string; icon: string }[] = [
    { id: "vocab", label: "Từ vựng & Audio", icon: "📖" },
    { id: "writing", label: "Luyện chữ Hán", icon: "✍️" },
    { id: "speech", label: "Chấm phát âm AI", icon: "🎙" },
    { id: "quiz", label: "Kiểm tra & Đặt câu", icon: "🎯" },
    { id: "tutor", label: "Hỏi đáp AI", icon: "✦" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* Breadcrumb & Lesson Header */}
      <div className="surface-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
          <div className="flex items-center gap-2">
            <Link href="/#lo-trinh" className="hover:text-[var(--vermilion)]">
              ← Lộ trình HSK 1–6
            </Link>
            <span>/</span>
            <span
              className={`rounded-full border px-2.5 py-0.5 font-semibold ${levelMeta.badgeClass}`}
            >
              {levelMeta.code}
            </span>
            <span>Bài {lesson.order}</span>
          </div>
          <span>
            Tiến độ bài học:{" "}
            <strong className="text-[var(--jade)]">
              {learnedInLesson}/{lesson.words.length} từ đã ghi nhận
            </strong>
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {lesson.title}
            </h1>
            <p className="mt-1 text-sm text-[var(--fg-muted)]">
              <span className="font-hanzi text-base text-[var(--fg)] mr-2">
                {lesson.titleZh}
              </span>
              ({lesson.titlePinyin}) — {lesson.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/speaking"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--fg)] transition hover:border-[var(--jade)] hover:text-[var(--jade)]"
            >
              <span aria-hidden="true">🎙</span>
              <span>Luyện hội thoại AI {levelMeta.code}</span>
            </Link>
            <Link
              href={`/mock-exam?level=${lesson.hskLevel}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--fg)] transition hover:border-[var(--vermilion)] hover:text-[var(--vermilion)]"
            >
              <span aria-hidden="true">📝</span>
              <span>Thi thử {levelMeta.code}</span>
            </Link>
          </div>
        </div>

        {/* 5 Interactive Mode Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--border)] pt-5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition ${
                  active
                    ? "bg-[var(--vermilion)] text-white shadow-sm"
                    : "border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:border-[var(--vermilion)] hover:text-[var(--fg)]"
                }`}
              >
                <span aria-hidden="true">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Vocabulary Deck + Grammar Notes */}
      {activeTab === "vocab" && (
        <div className="space-y-8 animate-fade-up">
          <VocabStudyDeck
            words={lesson.words}
            onSelectWordForWriting={(word) => {
              setSelectedWord(word);
              setActiveTab("writing");
            }}
            onSelectWordForSpeech={(word) => {
              setSelectedWord(word);
              setActiveTab("speech");
            }}
          />

          {lesson.grammarPoints.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold">
                Trọng tâm Ngữ pháp Bài {lesson.order}
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {lesson.grammarPoints.map((gp, idx) => (
                  <div
                    key={idx}
                    className="surface-card rounded-2xl p-5 space-y-2.5"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--vermilion)]">
                      Điểm ngữ pháp 0{idx + 1}
                    </span>
                    <h3 className="text-base font-semibold">{gp.title}</h3>
                    <div className="rounded-xl bg-[var(--bg-muted)] px-3 py-2 text-xs font-mono text-[var(--fg)]">
                      {gp.pattern}
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--fg-muted)]">
                      {gp.explanation}
                    </p>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-hanzi text-base font-medium text-[var(--fg)]">
                          {gp.exampleZh}
                        </span>
                        <AudioButton text={gp.exampleZh} speed={1} compact />
                      </div>
                      <p className="mt-0.5 text-[var(--vermilion)]">
                        {gp.examplePinyin}
                      </p>
                      <p className="mt-0.5 text-[var(--fg-muted)]">
                        {gp.exampleVi}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Tab 2: Stroke Order & Writing Practice Lab */}
      {activeTab === "writing" && (
        <div className="grid gap-6 lg:grid-cols-[260px_1fr] animate-fade-up">
          <div className="surface-card max-h-[520px] overflow-y-auto rounded-2xl p-3">
            <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
              Chọn từ để luyện nét ({lesson.words.length})
            </div>
            <div className="space-y-1">
              {lesson.words.map((w) => {
                const active = w.id === selectedWord.id;
                const done = progress.writingMasteredIds.includes(w.id);
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setSelectedWord(w)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                      active
                        ? "bg-[var(--vermilion-soft)] text-[var(--vermilion)] font-semibold"
                        : "hover:bg-[var(--bg-muted)]"
                    }`}
                  >
                    <span>
                      <span className="font-hanzi text-lg mr-2">{w.hanzi}</span>
                      <span className="text-xs text-[var(--fg-muted)]">
                        {w.pinyin}
                      </span>
                    </span>
                    {done && (
                      <span className="text-xs font-bold text-emerald-600">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <HanziWriterPad
            key={selectedWord.id}
            wordId={selectedWord.id}
            hanzi={selectedWord.hanzi}
            pinyin={selectedWord.pinyin}
            meaning={`${selectedWord.hanViet.toUpperCase()} — ${selectedWord.meaning}`}
            isMastered={progress.writingMasteredIds.includes(selectedWord.id)}
            onCompleteWord={markWritingMastered}
          />
        </div>
      )}

      {/* Tab 3: AI Speech & Tone Pronunciation Grader */}
      {activeTab === "speech" && (
        <div className="animate-fade-up">
          <PronunciationGrader
            key={selectedWord.id}
            words={lesson.words}
            selectedWord={selectedWord}
            onSelectWord={setSelectedWord}
          />
        </div>
      )}

      {/* Tab 4: Vocabulary Quiz & AI Sentence Builder */}
      {activeTab === "quiz" && (
        <div className="animate-fade-up">
          <VocabQuizAndBuilder words={lesson.words} />
        </div>
      )}

      {/* Tab 5: Contextual AI Tutor Q&A */}
      {activeTab === "tutor" && (
        <div className="animate-fade-up">
          <AiTutorPanel lesson={lesson} />
        </div>
      )}

      {/* Lesson Footer Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-6 text-sm">
        {prevLesson ? (
          <Link
            href={`/hsk/${prevLesson.hskLevel}/${prevLesson.slug}`}
            className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-2.5 text-xs font-medium hover:border-[var(--vermilion)]"
          >
            ← Bài trước: {prevLesson.title}
          </Link>
        ) : (
          <span />
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/speaking"
            className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-medium transition hover:border-[var(--jade)] hover:text-[var(--jade)]"
          >
            🎙 Thực hành giao tiếp AI {levelMeta.code}
          </Link>
          <Link
            href={`/mock-exam?level=${lesson.hskLevel}`}
            className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-medium transition hover:border-[var(--vermilion)] hover:text-[var(--vermilion)]"
          >
            📝 Phòng thi thử {levelMeta.code}
          </Link>
          {nextLesson ? (
            <Link
              href={`/hsk/${nextLesson.hskLevel}/${nextLesson.slug}`}
              className="rounded-full bg-[var(--vermilion)] px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95"
            >
              Bài tiếp theo: {nextLesson.title} →
            </Link>
          ) : (
            <Link
              href="/#lo-trinh"
              className="rounded-full bg-[var(--jade)] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Hoàn thành cấp độ — Xem lộ trình tiếp theo →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
