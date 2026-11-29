"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ALL_WORDS,
  HSK_LEVELS,
  getLessonsByLevel,
  type HskLevelNumber,
} from "@/data/hsk";
import { buildActivityHeatmap } from "@/lib/srs";
import { useProgress } from "@/components/providers/ProgressProvider";
import { AudioButton } from "@/components/audio/AudioButton";

export default function HomePage() {
  const { progress, hydrated, dueWordIds, todayCount, reviewWord } =
    useProgress();
  const [selectedLevel, setSelectedLevel] = useState<HskLevelNumber>(1);
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  const spotlightWords = useMemo(
    () => [ALL_WORDS[0], ALL_WORDS[48], ALL_WORDS[76], ALL_WORDS[190], ALL_WORDS[228]].filter(Boolean),
    [],
  );
  const spotlight = spotlightWords[spotlightIdx % spotlightWords.length];

  const activeLevelMeta =
    HSK_LEVELS.find((l) => l.level === selectedLevel) ?? HSK_LEVELS[0];
  const levelLessons = useMemo(
    () => getLessonsByLevel(selectedLevel),
    [selectedLevel],
  );

  const heatmap = useMemo(
    () =>
      buildActivityHeatmap(
        progress.activityByDate,
        84,
        hydrated ? new Date() : new Date(2026, 0, 1),
      ),
    [progress.activityByDate, hydrated],
  );

  const totalLearnedWords = Object.keys(progress.srsCards).length;
  const totalMasteredWords = Object.values(progress.srsCards).filter(
    (c) => c.mastered,
  ).length;
  const examHistory = progress.examHistory ?? [];
  const completedScenarios = progress.completedScenarios ?? [];
  const bestExamScore =
    examHistory.length > 0
      ? Math.max(...examHistory.map((a) => a.totalScore))
      : null;
  const dailyGoalPct = Math.min(
    100,
    Math.round((todayCount / Math.max(1, progress.dailyGoalWords)) * 100),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 space-y-14">
      {/* Minimalist Hero + Interactive Word of the Moment */}
      <section className="grid gap-8 lg:grid-cols-[1.18fr_0.82fr] lg:items-center">
        <div className="space-y-6 animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1 text-xs text-[var(--fg-muted)]">
            <span className="h-2 w-2 rounded-full bg-[var(--vermilion)]" />
            <span>Không gian tự học Hán ngữ tối giản · Tập trung sâu</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl sm:leading-[1.12]">
            Chinh phục tiếng Trung từ{" "}
            <span className="text-[var(--vermilion)]">HSK 1 đến HSK 6</span>{" "}
            qua từng nét bút & thanh điệu.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[var(--fg-muted)]">
            Kết hợp bảng từ vựng Hán Việt hệ thống, giọng đọc Neural TTS tự nhiên 2 tốc độ, luyện viết trên ô chữ Mễ (米字格), phòng giao tiếp nhập vai AI, thi thử HSK 3 kỹ năng và thuật toán lặp lại ngắt quãng SM-2. Tạo tài khoản bằng tên đăng nhập để đồng bộ tiến độ giữa các thiết bị.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/hsk/1/chao-hoi-va-dai-tu"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--vermilion)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
            >
              <span>Bắt đầu Phòng học HSK 1</span>
              <span>→</span>
            </Link>
            <Link
              href="/speaking"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-3 text-sm font-medium transition hover:border-[var(--jade)] hover:text-[var(--jade)]"
            >
              <span>🎙 Luyện nói AI</span>
            </Link>
            <Link
              href="/mock-exam"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-3 text-sm font-medium transition hover:border-[var(--vermilion)]"
            >
              <span>📝 Thi thử HSK</span>
            </Link>
            <Link
              href="/review"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-3 text-sm font-medium transition hover:border-[var(--vermilion)]"
            >
              <span>Ôn tập SRS</span>
              {dueWordIds.length > 0 && (
                <span className="rounded-full bg-[var(--vermilion)] px-2 py-0.5 text-xs font-semibold text-white">
                  {dueWordIds.length}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Interactive Mini Focus Card */}
        {spotlight && (
          <div className="surface-card rounded-3xl p-6 sm:p-7 shadow-sm animate-fade-up">
            <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
              <span className="font-semibold uppercase tracking-wider text-[var(--vermilion)]">
                Thử tương tác nhanh · HSK {spotlight.hskLevel}
              </span>
              <button
                type="button"
                onClick={() => setSpotlightIdx((i) => i + 1)}
                className="rounded-full border border-[var(--border)] px-3 py-1 text-xs transition hover:border-[var(--vermilion)] hover:text-[var(--fg)]"
              >
                Đổi từ khác ↻
              </button>
            </div>

            <div className="my-6 text-center">
              <div className="font-hanzi text-6xl font-medium text-[var(--fg)]">
                {spotlight.hanzi}
              </div>
              <div className="mt-2 text-lg font-semibold text-[var(--vermilion)]">
                {spotlight.pinyin}
              </div>
              <p className="mt-1 text-sm text-[var(--fg-muted)]">
                <strong className="uppercase text-[var(--fg)]">
                  {spotlight.hanViet}
                </strong>{" "}
                — {spotlight.meaning}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs">
              <p className="font-hanzi text-base text-[var(--fg)]">
                {spotlight.example.zh}
              </p>
              <p className="mt-0.5 text-[var(--vermilion)]">
                {spotlight.example.pinyin}
              </p>
              <p className="mt-0.5 text-[var(--fg-muted)]">
                {spotlight.example.vi}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AudioButton text={spotlight.hanzi} speed={1} compact />
                <AudioButton text={spotlight.hanzi} speed={0.7} compact />
              </div>
              <button
                type="button"
                onClick={() => {
                  reviewWord(spotlight.id, 4);
                  setSpotlightIdx((i) => i + 1);
                }}
                className="rounded-full bg-[var(--jade)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-95"
              >
                ✓ Đánh dấu đã học (+1 Streak)
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Streak, Daily Goal & 84-Day Activity Heatmap Dashboard */}
      <section className="grid gap-5 md:grid-cols-3">
        <div className="surface-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                Chuỗi giữ lửa (Daily Streak)
              </span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-4xl font-bold text-[var(--vermilion)]">
                  {progress.streak.current}
                </span>
                <span className="text-sm text-[var(--fg-muted)]">ngày liên tiếp</span>
              </div>
            </div>
            <span className="text-2xl" aria-hidden="true">
              🔥
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--fg-muted)]">
            <span>Kỷ lục: <strong className="text-[var(--fg)]">{progress.streak.longest} ngày</strong></span>
            <span>Khiên bảo vệ chuỗi: <strong className="text-[var(--fg)]">🧊 {progress.streak.freezeTokens}</strong></span>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                Mục tiêu hôm nay
              </span>
              <span className="font-semibold text-[var(--jade)]">
                {todayCount} / {progress.dailyGoalWords} lượt tương tác
              </span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
              <div
                className="h-full rounded-full bg-[var(--jade)] transition-all duration-500"
                style={{ width: `${dailyGoalPct}%` }}
              />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[var(--border)] pt-3 text-center text-xs">
            <div>
              <span className="block font-bold text-base text-[var(--fg)]">
                {totalLearnedWords}
              </span>
              <span className="text-[var(--fg-muted)]">Đã học</span>
            </div>
            <div>
              <span className="block font-bold text-base text-[var(--fg)]">
                {totalMasteredWords}
              </span>
              <span className="text-[var(--fg-muted)]">Thuộc vững</span>
            </div>
            <div>
              <span className="block font-bold text-base text-[var(--fg)]">
                {progress.writingMasteredIds.length}
              </span>
              <span className="text-[var(--fg-muted)]">Viết nét</span>
            </div>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
              Nhịp độ 12 tuần gần nhất
            </span>
            <Link href="/notebook" className="text-[var(--vermilion)] hover:underline">
              Sổ tay & Sao lưu →
            </Link>
          </div>

          <div
            className="mt-3 grid grid-flow-col grid-rows-7 gap-1"
            aria-label="Biểu đồ nhiệt hoạt động học tập 84 ngày"
          >
            {heatmap.map((cell) => {
              const bgByLevel = [
                "bg-[var(--bg-muted)]",
                "bg-emerald-500/30",
                "bg-emerald-500/55",
                "bg-emerald-600/80",
                "bg-emerald-600",
              ][cell.level];
              return (
                <span
                  key={cell.dateKey}
                  title={`${cell.dateKey}: ${cell.count} hoạt động`}
                  className={`h-2.5 w-2.5 rounded-[3px] ${bgByLevel}`}
                />
              );
            })}
          </div>

          <p className="mt-3 text-[11px] text-[var(--fg-muted)]">
            Tiến độ tự động lưu trên thiết bị. Đăng nhập bằng tên tài khoản để tiếp tục học và đồng bộ tiến độ ở thiết bị khác.
          </p>
        </div>
      </section>

      {/* Quick-Entry Feature Cards: AI Speaking Studio & Official HSK Mock Exam */}
      <section className="grid gap-6 md:grid-cols-2">
        <Link
          href="/speaking"
          className="surface-card surface-card-hover group relative overflow-hidden rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <span>🎙 AI Tích hợp sẵn · Mở web dùng ngay</span>
              </span>
              <span className="text-xs font-medium text-[var(--fg-muted)]">
                Đã hoàn thành{" "}
                <strong className="text-[var(--jade)]">
                  {completedScenarios.length}/6
                </strong>{" "}
                bối cảnh
              </span>
            </div>

            <h2 className="text-xl font-bold tracking-tight sm:text-2xl group-hover:text-[var(--jade)] transition">
              Phòng Luyện Giao Tiếp & Phản Xạ Nói AI
            </h2>

            <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
              Nhập vai hội thoại thực tế từ HSK 1 → HSK 6 (làm quen tại Bắc Kinh, gọi món Trung Hoa, mua vé tàu cao tốc, phỏng vấn công nghệ, tranh biện văn hóa). Tự động phát giọng đọc bản xứ, thu âm trực tiếp chấm điểm thanh điệu & sửa ngữ pháp từng lượt nói.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4 text-xs">
            <div className="flex flex-wrap gap-1.5 text-[var(--fg-muted)]">
              <span className="rounded-md bg-[var(--bg-muted)] px-2 py-0.5 font-hanzi text-[var(--fg)]">
                认识新朋友
              </span>
              <span className="rounded-md bg-[var(--bg-muted)] px-2 py-0.5 font-hanzi text-[var(--fg)]">
                在餐厅点菜
              </span>
              <span className="rounded-md bg-[var(--bg-muted)] px-2 py-0.5 font-hanzi text-[var(--fg)]">
                职场面试
              </span>
            </div>
            <span className="font-semibold text-[var(--jade)] group-hover:translate-x-0.5 transition">
              Vào phòng hội thoại AI →
            </span>
          </div>
        </Link>

        <Link
          href="/mock-exam"
          className="surface-card surface-card-hover group relative overflow-hidden rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 border border-red-500/25 px-3 py-1 text-xs font-semibold text-red-700 dark:text-red-300">
                <span>📝 Chuẩn Hanban · Thang 300 điểm</span>
              </span>
              <span className="text-xs font-medium text-[var(--fg-muted)]">
                {bestExamScore !== null ? (
                  <>
                    Điểm cao nhất:{" "}
                    <strong className="text-[var(--vermilion)]">
                      {bestExamScore}/300
                    </strong>{" "}
                    ({examHistory.length} lượt thi)
                  </>
                ) : (
                  "Đủ 6 đề HSK 1 → HSK 6"
                )}
              </span>
            </div>

            <h2 className="text-xl font-bold tracking-tight sm:text-2xl group-hover:text-[var(--vermilion)] transition">
              Phòng Thi Thử HSK Chuẩn Quốc Tế 3 Kỹ Năng
            </h2>

            <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
              Trải nghiệm phòng thi HSK thực tế bấm giờ cho cả 6 cấp độ gồm <strong>一、听力 (Nghe hiểu)</strong>, <strong>二、阅读 (Đọc hiểu)</strong> và <strong>三、书写 (Sắp xếp câu & Viết đoạn chấm điểm AI)</strong>, xuất phiếu báo điểm <span className="font-hanzi">HSK 成绩报告单</span> kèm giải thích chi tiết.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4 text-xs">
            <div className="flex flex-wrap gap-1.5 text-[var(--fg-muted)]">
              <span className="rounded-md bg-[var(--bg-muted)] px-2 py-0.5 font-hanzi text-[var(--fg)]">
                听力 100
              </span>
              <span className="rounded-md bg-[var(--bg-muted)] px-2 py-0.5 font-hanzi text-[var(--fg)]">
                阅读 100
              </span>
              <span className="rounded-md bg-[var(--bg-muted)] px-2 py-0.5 font-hanzi text-[var(--fg)]">
                书写 100
              </span>
            </div>
            <span className="font-semibold text-[var(--vermilion)] group-hover:translate-x-0.5 transition">
              Bắt đầu làm bài thi thử →
            </span>
          </div>
        </Link>
      </section>

      {/* Full HSK 1 -> HSK 6 Roadmap Selector */}
      <section id="lo-trinh" className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--vermilion)]">
              Lộ trình Toàn diện 6 Cấp độ
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Hệ thống Bài học HSK 1 → HSK 6
            </h2>
          </div>
          <p className="text-xs text-[var(--fg-muted)]">
            Chọn cấp độ để xem danh sách bài học chủ đề, ngữ pháp & vào phòng học
          </p>
        </div>

        {/* 6 Level Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {HSK_LEVELS.map((meta) => {
            const lessons = getLessonsByLevel(meta.level);
            const levelWords = lessons.flatMap((l) => l.words);
            const learnedInLevel = levelWords.filter(
              (w) => Boolean(progress.srsCards[w.id]),
            ).length;
            const pct =
              levelWords.length > 0
                ? Math.round((learnedInLevel / levelWords.length) * 100)
                : 0;
            const isSelected = selectedLevel === meta.level;

            return (
              <button
                key={meta.level}
                type="button"
                onClick={() => setSelectedLevel(meta.level)}
                className={`surface-card rounded-2xl p-4 text-left transition ${
                  isSelected
                    ? "ring-2 ring-[var(--vermilion)] border-[var(--vermilion)]"
                    : "hover:border-[var(--fg-muted)]/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                  >
                    {meta.code}
                  </span>
                  <span className="text-[11px] font-mono text-[var(--fg-muted)]">
                    {meta.cefr}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-semibold line-clamp-1">
                  {meta.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--fg-muted)]">
                  Mục tiêu chuẩn: {meta.targetWords.toLocaleString("vi-VN")} từ
                </p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                  <div
                    className="h-full rounded-full bg-[var(--vermilion)] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-[var(--fg-muted)]">
                  Đã học {learnedInLevel}/{levelWords.length} từ bài giảng
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Level Banner + Lessons Grid */}
        <div className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col gap-3 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <span
                  className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${activeLevelMeta.badgeClass}`}
                >
                  {activeLevelMeta.code} · Chuẩn {activeLevelMeta.cefr}
                </span>
                <span className="text-xs text-[var(--fg-muted)]">
                  {levelLessons.length} bài học chuyên đề
                </span>
              </div>
              <h3 className="mt-2 text-xl font-bold">
                {activeLevelMeta.title} — {activeLevelMeta.subtitle}
              </h3>
              <p className="mt-1 text-sm text-[var(--fg-muted)]">
                {activeLevelMeta.skillsSummary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/speaking"
                className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-medium transition hover:border-[var(--jade)] hover:text-[var(--jade)]"
              >
                🎙 Luyện nói {activeLevelMeta.code}
              </Link>
              <Link
                href={`/mock-exam?level=${selectedLevel}`}
                className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-medium transition hover:border-[var(--vermilion)] hover:text-[var(--vermilion)]"
              >
                📝 Đề thi {activeLevelMeta.code}
              </Link>
              {levelLessons[0] && (
                <Link
                  href={`/hsk/${selectedLevel}/${levelLessons[0].slug}`}
                  className="rounded-full bg-[var(--vermilion)] px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-95"
                >
                  Vào học ngay {activeLevelMeta.code} →
                </Link>
              )}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {levelLessons.map((lesson) => {
              const learnedCount = lesson.words.filter(
                (w) => Boolean(progress.srsCards[w.id]),
              ).length;
              const pct = Math.round(
                (learnedCount / Math.max(1, lesson.words.length)) * 100,
              );

              return (
                <Link
                  key={lesson.id}
                  href={`/hsk/${lesson.hskLevel}/${lesson.slug}`}
                  className="surface-card surface-card-hover group flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
                      <span className="font-semibold text-[var(--vermilion)]">
                        Bài {String(lesson.order).padStart(2, "0")} ·{" "}
                        {lesson.words.length} từ vựng
                      </span>
                      <span>⏱ {lesson.estimatedMinutes} phút</span>
                    </div>

                    <h4 className="mt-2 text-base font-semibold group-hover:text-[var(--vermilion)] transition">
                      {lesson.title}
                    </h4>
                    <p className="font-hanzi mt-0.5 text-sm text-[var(--fg-muted)]">
                      {lesson.titleZh} · {lesson.titlePinyin}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)] line-clamp-2">
                      {lesson.summary}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[var(--border)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap gap-1">
                        {lesson.words.slice(0, 5).map((w) => (
                          <span
                            key={w.id}
                            className="font-hanzi rounded-md bg-[var(--bg-muted)] px-2 py-0.5 text-xs text-[var(--fg)]"
                          >
                            {w.hanzi}
                          </span>
                        ))}
                        {lesson.words.length > 5 && (
                          <span className="px-1 py-0.5 text-[11px] text-[var(--fg-muted)]">
                            +{lesson.words.length - 5}
                          </span>
                        )}
                      </div>
                      <span className="font-medium text-[var(--jade)]">
                        {learnedCount}/{lesson.words.length} ({pct}%)
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
