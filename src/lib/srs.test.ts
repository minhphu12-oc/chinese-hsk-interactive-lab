import { describe, expect, it } from "vitest";
import {
  ALL_LESSONS,
  ALL_WORDS,
  HSK_LEVELS,
  extractHanziChars,
  getLessonsByLevel,
} from "@/data/hsk";
import {
  buildActivityHeatmap,
  createInitialProgress,
  gradeSrsCard,
  mergeProgressSnapshots,
  normalizeProgressSnapshot,
  recordStudyActivity,
  type ExamAttemptRecord,
  type UserStudyProgress,
} from "@/lib/srs";

describe("HSK 1 -> HSK 6 curriculum integrity", () => {
  it("defines all 6 HSK levels from 1 to 6", () => {
    expect(HSK_LEVELS.map((l) => l.level)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const level of [1, 2, 3, 4, 5, 6] as const) {
      expect(getLessonsByLevel(level).length).toBeGreaterThanOrEqual(2);
    }
  });

  it("contains 150 complete HSK 1 words across 10 themed lessons and unique IDs across all levels", () => {
    const hsk1Words = getLessonsByLevel(1).flatMap((l) => l.words);
    expect(getLessonsByLevel(1)).toHaveLength(10);
    expect(hsk1Words).toHaveLength(150);

    const ids = new Set<string>();
    for (const word of ALL_WORDS) {
      expect(ids.has(word.id)).toBe(false);
      ids.add(word.id);
      expect(word.hanzi.length).toBeGreaterThan(0);
      expect(extractHanziChars(word.hanzi).length).toBeGreaterThan(0);
      expect(word.pinyin.length).toBeGreaterThan(0);
      expect(word.hanViet.length).toBeGreaterThan(0);
      expect(word.meaning.length).toBeGreaterThan(0);
      expect(word.example.zh.length).toBeGreaterThan(0);
      expect(word.example.vi.length).toBeGreaterThan(0);
    }
    expect(ALL_LESSONS.length).toBe(20);
  });
});

describe("SM-2 Spaced Repetition & Daily Streak engine", () => {
  it("increases intervals on successful recalls and resets on lapse", () => {
    const d0 = new Date("2026-05-01T08:00:00Z");
    const c1 = gradeSrsCard(undefined, "hsk1-001", 4, d0);
    expect(c1.repetitions).toBe(1);
    expect(c1.intervalDays).toBe(1);
    expect(c1.mastered).toBe(false);

    const d1 = new Date("2026-05-02T08:00:00Z");
    const c2 = gradeSrsCard(c1, "hsk1-001", 5, d1);
    expect(c2.repetitions).toBe(2);
    expect(c2.intervalDays).toBe(7);
    expect(c2.mastered).toBe(true);
    expect(c2.easeFactor).toBeGreaterThan(2.5);

    const d2 = new Date("2026-05-09T08:00:00Z");
    const lapsed = gradeSrsCard(c2, "hsk1-001", 1, d2);
    expect(lapsed.repetitions).toBe(0);
    expect(lapsed.intervalDays).toBe(0);
    expect(lapsed.mastered).toBe(false);
  });

  it("tracks consecutive daily streaks, streak freeze protection, and resets after multi-day gap", () => {
    let state = createInitialProgress(new Date(2026, 4, 1, 9, 0));
    state = recordStudyActivity(state, 3, new Date(2026, 4, 1, 9, 0));
    expect(state.streak.current).toBe(1);

    // Same day study increments activity count, streak stays 1
    state = recordStudyActivity(state, 2, new Date(2026, 4, 1, 20, 0));
    expect(state.streak.current).toBe(1);
    expect(state.activityByDate["2026-05-01"]).toBe(5);

    // Next day increments streak to 2
    state = recordStudyActivity(state, 4, new Date(2026, 4, 2, 10, 0));
    expect(state.streak.current).toBe(2);

    // Skip May 3, study May 4 -> uses 1 freeze token and preserves streak -> 3
    expect(state.streak.freezeTokens).toBe(1);
    state = recordStudyActivity(state, 1, new Date(2026, 4, 4, 10, 0));
    expect(state.streak.current).toBe(3);
    expect(state.streak.freezeTokens).toBe(0);

    // Skip 3 days with 0 freeze tokens -> resets current streak to 1, keeps longest = 3
    state = recordStudyActivity(state, 1, new Date(2026, 4, 8, 10, 0));
    expect(state.streak.current).toBe(1);
    expect(state.streak.longest).toBe(3);

    const heatmap = buildActivityHeatmap(
      state.activityByDate,
      14,
      new Date(2026, 4, 8, 10, 0),
    );
    expect(heatmap).toHaveLength(14);
    expect(heatmap[heatmap.length - 1].count).toBe(1);
  });

  it("merges local and server snapshots without losing bookmarks or mastered words", () => {
    const base = createInitialProgress(new Date("2026-05-01T08:00:00Z"));
    const local = {
      ...base,
      updatedAt: "2026-05-02T10:00:00Z",
      bookmarkedWordIds: ["hsk1-001"],
      writingMasteredIds: ["hsk1-002"],
      pronunciationScores: { "hsk1-001": 88 },
    };
    const remote = {
      ...base,
      updatedAt: "2026-05-02T09:00:00Z",
      bookmarkedWordIds: ["hsk1-005"],
      writingMasteredIds: ["hsk1-008"],
      pronunciationScores: { "hsk1-001": 94, "hsk1-003": 81 },
    };

    const merged = mergeProgressSnapshots(local, remote);
    expect(merged.bookmarkedWordIds).toEqual(
      expect.arrayContaining(["hsk1-001", "hsk1-005"]),
    );
    expect(merged.writingMasteredIds).toEqual(
      expect.arrayContaining(["hsk1-002", "hsk1-008"]),
    );
    expect(merged.pronunciationScores["hsk1-001"]).toBe(94);
    expect(merged.pronunciationScores["hsk1-003"]).toBe(81);
  });

  it("normalizes older snapshots missing examHistory/completedScenarios and deduplicates exam attempts & scenarios", () => {
    const legacySnapshot = {
      version: 1,
      updatedAt: "2026-05-01T08:00:00Z",
      dailyGoalWords: 10,
      streak: {
        current: 2,
        longest: 2,
        lastActiveDate: "2026-05-01",
        freezeTokens: 1,
      },
      activityByDate: { "2026-05-01": 4 },
      srsCards: {},
      bookmarkedWordIds: ["hsk1-001"],
      writingMasteredIds: [],
      pronunciationScores: {},
      sentenceNotes: [],
    } as Partial<UserStudyProgress>;

    const normalized = normalizeProgressSnapshot(legacySnapshot);
    expect(normalized.examHistory).toEqual([]);
    expect(normalized.completedScenarios).toEqual([]);

    const attempt1: ExamAttemptRecord = {
      id: "exam-1",
      hskLevel: 1,
      listeningScore: 90,
      readingScore: 85,
      writingScore: 80,
      totalScore: 255,
      passed: true,
      durationSeconds: 920,
      completedAt: "2026-05-02T10:00:00Z",
    };
    const attempt2: ExamAttemptRecord = {
      id: "exam-2",
      hskLevel: 3,
      listeningScore: 70,
      readingScore: 65,
      writingScore: 60,
      totalScore: 195,
      passed: true,
      durationSeconds: 1450,
      completedAt: "2026-05-03T11:30:00Z",
    };

    const newerSnapshot: UserStudyProgress = {
      ...createInitialProgress(new Date("2026-05-03T12:00:00Z")),
      examHistory: [attempt1, attempt2],
      completedScenarios: ["hsk1-friends", "hsk2-restaurant"],
    };

    const mergedWithLegacy = mergeProgressSnapshots(
      legacySnapshot,
      newerSnapshot,
    );
    expect(mergedWithLegacy.examHistory).toHaveLength(2);
    expect(mergedWithLegacy.examHistory[0].id).toBe("exam-2");
    expect(mergedWithLegacy.completedScenarios).toEqual([
      "hsk1-friends",
      "hsk2-restaurant",
    ]);

    // Deduplicate overlapping exam IDs and scenarios
    const duplicateLocal: UserStudyProgress = {
      ...newerSnapshot,
      examHistory: [attempt1],
      completedScenarios: ["hsk2-restaurant", "hsk3-travel"],
    };
    const deduped = mergeProgressSnapshots(duplicateLocal, newerSnapshot);
    expect(deduped.examHistory).toHaveLength(2);
    expect(deduped.completedScenarios).toEqual([
      "hsk1-friends",
      "hsk2-restaurant",
      "hsk3-travel",
    ]);
  });
});
