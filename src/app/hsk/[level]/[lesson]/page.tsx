import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  ALL_LESSONS,
  getLesson,
  getLessonsByLevel,
  getLevelMeta,
  type HskLevelNumber,
} from "@/data/hsk";
import { LessonClassroomClient } from "@/components/classroom/LessonClassroomClient";

export function generateStaticParams() {
  return ALL_LESSONS.map((lesson) => ({
    level: String(lesson.hskLevel),
    lesson: lesson.slug,
  }));
}

async function ClassroomLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ level: string; lesson: string }>;
}) {
  const { level, lesson: lessonSlug } = await paramsPromise;
  const levelNum = Number(level) as HskLevelNumber;
  if (![1, 2, 3, 4, 5, 6].includes(levelNum)) {
    notFound();
  }

  const foundLesson = getLesson(levelNum, lessonSlug);
  if (!foundLesson) {
    notFound();
  }

  const levelLessons = getLessonsByLevel(levelNum);
  const idx = levelLessons.findIndex((l) => l.id === foundLesson.id);
  const prevLesson = idx > 0 ? levelLessons[idx - 1] : undefined;
  const nextLesson =
    idx >= 0 && idx < levelLessons.length - 1 ? levelLessons[idx + 1] : undefined;

  return (
    <LessonClassroomClient
      lesson={foundLesson}
      levelMeta={getLevelMeta(levelNum)}
      prevLesson={prevLesson}
      nextLesson={nextLesson}
    />
  );
}

export default function LessonClassroomPage({
  params,
}: {
  params: Promise<{ level: string; lesson: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-[var(--fg-muted)]">
          Đang mở phòng học Hán Ngữ...
        </div>
      }
    >
      <ClassroomLoader paramsPromise={params} />
    </Suspense>
  );
}
