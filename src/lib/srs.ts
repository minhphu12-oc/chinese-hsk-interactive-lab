export type SrsQuality = 0 | 1 | 2 | 3 | 4 | 5;

export interface WordSrsRecord {
  wordId: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: string; // ISO string
  lastReviewedAt: string; // ISO string
  lastQuality: SrsQuality;
  mastered: boolean;
}

export interface SavedSentenceNote {
  id: string;
  wordId: string;
  hanzi: string;
  sentence: string;
  score: number;
  correctedSentence?: string;
  feedback: string;
  createdAt: string;
}

export interface ExamAttemptRecord {
  id: string;
  hskLevel: 1 | 2 | 3 | 4 | 5 | 6;
  listeningScore: number;
  readingScore: number;
  writingScore: number;
  totalScore: number;
  passed: boolean;
  durationSeconds: number;
  completedAt: string;
}

export interface UserStudyProgress {
  version: number;
  updatedAt: string; // ISO string
  dailyGoalWords: number;
  streak: {
    current: number;
    longest: number;
    lastActiveDate: string | null; // YYYY-MM-DD in local time
    freezeTokens: number;
  };
  /** Maps YYYY-MM-DD -> number of study interactions / XP actions on that date */
  activityByDate: Record<string, number>;
  /** Maps wordId -> SM-2 spaced repetition state */
  srsCards: Record<string, WordSrsRecord>;
  /** Saved vocabulary IDs in personal notebook */
  bookmarkedWordIds: string[];
  /** Word IDs where user completed stroke writing practice */
  writingMasteredIds: string[];
  /** Maps wordId -> best AI pronunciation score (0..100) */
  pronunciationScores: Record<string, number>;
  /** Saved user-crafted sentences graded by AI */
  sentenceNotes: SavedSentenceNote[];
  /** Persistent history of HSK 1-6 mock exam attempts */
  examHistory: ExamAttemptRecord[];
  /** IDs of completed AI speaking roleplay scenarios */
  completedScenarios: string[];
}

export function formatLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function diffCalendarDays(earlierKey: string, laterKey: string): number {
  const [y1, m1, d1] = earlierKey.split("-").map(Number);
  const [y2, m2, d2] = laterKey.split("-").map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / 86_400_000);
}

export function createInitialProgress(now: Date = new Date()): UserStudyProgress {
  return {
    version: 1,
    updatedAt: now.toISOString(),
    dailyGoalWords: 10,
    streak: {
      current: 0,
      longest: 0,
      lastActiveDate: null,
      freezeTokens: 1,
    },
    activityByDate: {},
    srsCards: {},
    bookmarkedWordIds: [],
    writingMasteredIds: [],
    pronunciationScores: {},
    sentenceNotes: [],
    examHistory: [],
    completedScenarios: [],
  };
}

/**
 * Ensures older localStorage / server disk snapshots missing newer fields
 * (e.g. examHistory or completedScenarios) always conform to UserStudyProgress.
 */
export function normalizeProgressSnapshot(
  raw: Partial<UserStudyProgress> | UserStudyProgress,
): UserStudyProgress {
  const fallback = createInitialProgress(new Date(0));
  return {
    version: raw.version ?? 1,
    updatedAt: raw.updatedAt ?? fallback.updatedAt,
    dailyGoalWords: raw.dailyGoalWords || 10,
    streak: {
      current: raw.streak?.current ?? 0,
      longest: raw.streak?.longest ?? 0,
      lastActiveDate: raw.streak?.lastActiveDate ?? null,
      freezeTokens: raw.streak?.freezeTokens ?? 1,
    },
    activityByDate: raw.activityByDate ?? {},
    srsCards: raw.srsCards ?? {},
    bookmarkedWordIds: Array.isArray(raw.bookmarkedWordIds)
      ? raw.bookmarkedWordIds
      : [],
    writingMasteredIds: Array.isArray(raw.writingMasteredIds)
      ? raw.writingMasteredIds
      : [],
    pronunciationScores: raw.pronunciationScores ?? {},
    sentenceNotes: Array.isArray(raw.sentenceNotes) ? raw.sentenceNotes : [],
    examHistory: Array.isArray(raw.examHistory) ? raw.examHistory : [],
    completedScenarios: Array.isArray(raw.completedScenarios)
      ? raw.completedScenarios
      : [],
  };
}

/**
 * Classic SM-2 Spaced Repetition algorithm:
 * quality:
 *  - 1: Quên (Again)
 *  - 3: Khó (Hard)
 *  - 4: Nhớ tốt (Good)
 *  - 5: Rất dễ (Easy)
 */
export function gradeSrsCard(
  existing: WordSrsRecord | undefined,
  wordId: string,
  quality: SrsQuality,
  now: Date = new Date(),
): WordSrsRecord {
  const prevEase = existing?.easeFactor ?? 2.5;
  const prevReps = existing?.repetitions ?? 0;
  const prevInterval = existing?.intervalDays ?? 0;

  let repetitions: number;
  let intervalDays: number;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 0; // Review again today / immediately due
  } else {
    repetitions = prevReps + 1;
    if (repetitions === 1) {
      intervalDays = quality === 5 ? 3 : 1;
    } else if (repetitions === 2) {
      intervalDays = quality === 5 ? 7 : 4;
    } else {
      const multiplier = quality === 3 ? Math.max(1.2, prevEase * 0.85) : prevEase;
      intervalDays = Math.max(1, Math.round(prevInterval * multiplier));
    }
  }

  const rawEase =
    prevEase + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  const easeFactor = Math.round(Math.max(1.3, rawEase) * 100) / 100;

  const nextDate = new Date(now.getTime());
  if (intervalDays === 0) {
    // Review again after 10 minutes
    nextDate.setMinutes(nextDate.getMinutes() + 10);
  } else {
    nextDate.setDate(nextDate.getDate() + intervalDays);
  }

  const mastered = repetitions >= 2 && quality >= 4;

  return {
    wordId,
    repetitions,
    intervalDays,
    easeFactor,
    nextReviewAt: nextDate.toISOString(),
    lastReviewedAt: now.toISOString(),
    lastQuality: quality,
    mastered,
  };
}

/**
 * Updates Daily Streak & Heatmap when user performs a learning action.
 * Supports 1-day gap protection if a freezeToken is available.
 */
export function recordStudyActivity(
  state: UserStudyProgress,
  points: number = 1,
  now: Date = new Date(),
): UserStudyProgress {
  const todayKey = formatLocalDateKey(now);
  const currentTodayCount = state.activityByDate[todayKey] ?? 0;
  const nextActivityByDate = {
    ...state.activityByDate,
    [todayKey]: currentTodayCount + Math.max(1, points),
  };

  let { current, longest, lastActiveDate, freezeTokens } = state.streak;

  if (!lastActiveDate) {
    current = 1;
    longest = Math.max(longest, 1);
    lastActiveDate = todayKey;
  } else if (lastActiveDate === todayKey) {
    // Already active today; keep streak intact
    current = Math.max(1, current);
    longest = Math.max(longest, current);
  } else {
    const gap = diffCalendarDays(lastActiveDate, todayKey);
    if (gap === 1) {
      current += 1;
      // Award a bonus freeze token every 7 consecutive days (capped at 3)
      if (current % 7 === 0 && freezeTokens < 3) {
        freezeTokens += 1;
      }
      lastActiveDate = todayKey;
    } else if (gap === 2 && freezeTokens > 0) {
      // Streak Freeze protects 1 missed day!
      freezeTokens -= 1;
      current += 1;
      lastActiveDate = todayKey;
    } else if (gap > 1) {
      current = 1;
      lastActiveDate = todayKey;
    }
    longest = Math.max(longest, current);
  }

  return {
    ...state,
    updatedAt: now.toISOString(),
    streak: {
      current,
      longest,
      lastActiveDate,
      freezeTokens,
    },
    activityByDate: nextActivityByDate,
  };
}

export function getDueWordIds(
  state: UserStudyProgress,
  now: Date = new Date(),
): string[] {
  const nowMs = now.getTime();
  return Object.values(state.srsCards)
    .filter((card) => new Date(card.nextReviewAt).getTime() <= nowMs)
    .sort(
      (a, b) =>
        new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime(),
    )
    .map((card) => card.wordId);
}

export interface HeatmapCell {
  dateKey: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export function buildActivityHeatmap(
  activityByDate: Record<string, number>,
  days: number = 84,
  now: Date = new Date(),
): HeatmapCell[] {
  const cells: HeatmapCell[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const dateKey = formatLocalDateKey(d);
    const count = activityByDate[dateKey] ?? 0;
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (count >= 20) level = 4;
    else if (count >= 10) level = 3;
    else if (count >= 4) level = 2;
    else if (count >= 1) level = 1;
    cells.push({ dateKey, count, level });
  }
  return cells;
}

/**
 * Merges two UserStudyProgress snapshots (e.g. localStorage + server disk file)
 * so user progress is NEVER lost across browser restarts, cache clears, or tabs.
 */
export function mergeProgressSnapshots(
  local: Partial<UserStudyProgress> | UserStudyProgress | null | undefined,
  remote: Partial<UserStudyProgress> | UserStudyProgress | null | undefined,
): UserStudyProgress {
  if (!local && !remote) return createInitialProgress();
  if (!local) return normalizeProgressSnapshot(remote!);
  if (!remote) return normalizeProgressSnapshot(local);

  const normLocal = normalizeProgressSnapshot(local);
  const normRemote = normalizeProgressSnapshot(remote);

  const mergedActivity: Record<string, number> = { ...normRemote.activityByDate };
  for (const [dateKey, count] of Object.entries(normLocal.activityByDate)) {
    mergedActivity[dateKey] = Math.max(mergedActivity[dateKey] ?? 0, count);
  }

  const mergedSrs: Record<string, WordSrsRecord> = { ...normRemote.srsCards };
  for (const [wordId, card] of Object.entries(normLocal.srsCards)) {
    const existing = mergedSrs[wordId];
    if (
      !existing ||
      new Date(card.lastReviewedAt).getTime() >=
        new Date(existing.lastReviewedAt).getTime()
    ) {
      mergedSrs[wordId] = card;
    }
  }

  const mergedScores: Record<string, number> = {
    ...normRemote.pronunciationScores,
  };
  for (const [wordId, score] of Object.entries(normLocal.pronunciationScores)) {
    mergedScores[wordId] = Math.max(mergedScores[wordId] ?? 0, score);
  }

  const bookmarkedWordIds = Array.from(
    new Set([...normRemote.bookmarkedWordIds, ...normLocal.bookmarkedWordIds]),
  );
  const writingMasteredIds = Array.from(
    new Set([
      ...normRemote.writingMasteredIds,
      ...normLocal.writingMasteredIds,
    ]),
  );
  const completedScenarios = Array.from(
    new Set([
      ...normRemote.completedScenarios,
      ...normLocal.completedScenarios,
    ]),
  );

  const noteMap = new Map<string, SavedSentenceNote>();
  for (const note of [...normRemote.sentenceNotes, ...normLocal.sentenceNotes]) {
    noteMap.set(note.id, note);
  }
  const sentenceNotes = Array.from(noteMap.values())
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 100);

  const examMap = new Map<string, ExamAttemptRecord>();
  for (const attempt of [...normRemote.examHistory, ...normLocal.examHistory]) {
    examMap.set(attempt.id, attempt);
  }
  const examHistory = Array.from(examMap.values())
    .sort(
      (a, b) =>
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
    )
    .slice(0, 100);

  const localNewer =
    new Date(normLocal.updatedAt).getTime() >=
    new Date(normRemote.updatedAt).getTime();
  const primary = localNewer ? normLocal : normRemote;
  const secondary = localNewer ? normRemote : normLocal;

  return {
    version: 1,
    updatedAt: primary.updatedAt,
    dailyGoalWords: primary.dailyGoalWords || secondary.dailyGoalWords || 10,
    streak: {
      current: Math.max(normLocal.streak.current, normRemote.streak.current),
      longest: Math.max(normLocal.streak.longest, normRemote.streak.longest),
      lastActiveDate:
        primary.streak.lastActiveDate ?? secondary.streak.lastActiveDate,
      freezeTokens: primary.streak.freezeTokens,
    },
    activityByDate: mergedActivity,
    srsCards: mergedSrs,
    bookmarkedWordIds,
    writingMasteredIds,
    pronunciationScores: mergedScores,
    sentenceNotes,
    examHistory,
    completedScenarios,
  };
}
