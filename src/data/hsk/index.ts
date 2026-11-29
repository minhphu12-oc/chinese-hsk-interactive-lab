import { HSK1_LESSONS } from "./hsk1";
import { HSK1_EXTRA_LESSONS } from "./hsk1_extra";
import { HSK2_TO_6_LESSONS } from "./hsk2to6";
import type { HskLesson, HskLevelMeta, HskLevelNumber, VocabWord } from "./types";

export * from "./types";
export * from "./mock-exams";

export const HSK_LEVELS: HskLevelMeta[] = [
  {
    level: 1,
    code: "HSK 1",
    cefr: "A1",
    title: "Nhập môn Hán ngữ",
    subtitle: "Giao tiếp sinh hoạt nền tảng, thanh điệu & 150 từ cốt lõi",
    targetWords: 150,
    accentHex: "#c84b31",
    badgeClass: "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20",
    skillsSummary:
      "Hiểu và sử dụng các cụm từ chào hỏi, giới thiệu bản thân, gia đình, giờ giấc, ăn uống và đi lại hàng ngày.",
  },
  {
    level: 2,
    code: "HSK 2",
    cefr: "A2",
    title: "Sơ cấp Vững vàng",
    subtitle: "Đặt câu so sánh, kể trải nghiệm & giao tiếp thường nhật",
    targetWords: 300,
    accentHex: "#d97706",
    badgeClass: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
    skillsSummary:
      "Trao đổi trực tiếp về sức khỏe, du lịch, sở thích, công việc cơ bản và nối câu bằng cặp liên từ nhân quả.",
  },
  {
    level: 3,
    code: "HSK 3",
    cefr: "B1",
    title: "Trung cấp Độc lập",
    subtitle: "Câu chữ 把, bổ ngữ xu hướng & xử lý tình huống thực tế",
    targetWords: 600,
    accentHex: "#2d6a4f",
    badgeClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    skillsSummary:
      "Giao tiếp độc lập khi du lịch, học tập và làm việc trong môi trường tiếng Trung; bắt đầu viết đoạn văn hoàn chỉnh.",
  },
  {
    level: 4,
    code: "HSK 4",
    cefr: "B2",
    title: "Trung - Cao cấp Thảo luận",
    subtitle: "Lập luận chặt chẽ, giao tiếp công sở & điều kiện tuyển sinh ĐH",
    targetWords: 1200,
    accentHex: "#0f766e",
    badgeClass: "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/20",
    skillsSummary:
      "Thảo luận lưu loát nhiều chủ đề xã hội, nghề nghiệp, khoa học đời sống và giao tiếp tự nhiên với người bản xứ.",
  },
  {
    level: 5,
    code: "HSK 5",
    cefr: "C1",
    title: "Cao cấp Báo chí & Học thuật",
    subtitle: "Đọc báo, xem phim không phụ đề & diễn thuyết mạch lạc",
    targetWords: 2500,
    accentHex: "#1d4ed8",
    badgeClass: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
    skillsSummary:
      "Đọc hiểu báo chí, tạp chí chuyên ngành, thưởng thức điện ảnh Trung Hoa và viết bài nghị luận sâu sắc.",
  },
  {
    level: 6,
    code: "HSK 6",
    cefr: "C2",
    title: "Tinh thông Thành ngữ & Văn chương",
    subtitle: "Thành ngữ bốn chữ (成语), văn phong học thuật & diễn đạt tinh tế",
    targetWords: 5000,
    accentHex: "#6d28d9",
    badgeClass: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/20",
    skillsSummary:
      "Làm chủ tiếng Trung ở mức gần bản ngữ: thấu hiểu sắc thái tu từ, thành ngữ cổ kim và lập luận học thuật.",
  },
];

export const ALL_LESSONS: HskLesson[] = [
  ...HSK1_LESSONS,
  ...HSK1_EXTRA_LESSONS,
  ...HSK2_TO_6_LESSONS,
];

export const ALL_WORDS: VocabWord[] = ALL_LESSONS.flatMap((lesson) => lesson.words);

const WORD_MAP = new Map<string, VocabWord>(ALL_WORDS.map((w) => [w.id, w]));

export function getLevelMeta(level: HskLevelNumber): HskLevelMeta {
  const found = HSK_LEVELS.find((l) => l.level === level);
  if (!found) {
    return HSK_LEVELS[0];
  }
  return found;
}

export function getLessonsByLevel(level: HskLevelNumber): HskLesson[] {
  return ALL_LESSONS.filter((lesson) => lesson.hskLevel === level).sort(
    (a, b) => a.order - b.order,
  );
}

export function getLesson(
  level: number,
  lessonSlug: string,
): HskLesson | undefined {
  return ALL_LESSONS.find(
    (lesson) => lesson.hskLevel === level && lesson.slug === lessonSlug,
  );
}

export function getWordById(id: string): VocabWord | undefined {
  return WORD_MAP.get(id);
}

export function extractHanziChars(text: string): string[] {
  return Array.from(text).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
}
