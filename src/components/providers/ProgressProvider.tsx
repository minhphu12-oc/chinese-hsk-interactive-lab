"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  createInitialProgress,
  formatLocalDateKey,
  getDueWordIds,
  gradeSrsCard,
  mergeProgressSnapshots,
  normalizeProgressSnapshot,
  recordStudyActivity,
  type ExamAttemptRecord,
  type SavedSentenceNote,
  type SrsQuality,
  type UserStudyProgress,
} from "@/lib/srs";

const STORAGE_KEY = "hsk_lab_progress_v1";
const API_KEY_STORAGE = "hsk_lab_gemini_key_v1";

interface ProgressContextValue {
  progress: UserStudyProgress;
  hydrated: boolean;
  syncStatus: "idle" | "saving" | "saved" | "local-only";
  lastSyncedAt: string | null;
  dueWordIds: string[];
  todayCount: number;
  customApiKey: string;
  setCustomApiKey: (key: string) => void;
  reviewWord: (wordId: string, quality: SrsQuality) => void;
  toggleBookmark: (wordId: string) => void;
  markWritingMastered: (wordId: string) => void;
  savePronunciationScore: (wordId: string, score: number) => void;
  saveSentenceNote: (note: Omit<SavedSentenceNote, "id" | "createdAt">) => void;
  saveExamAttempt: (
    attempt: Omit<ExamAttemptRecord, "id" | "completedAt">,
  ) => void;
  markScenarioCompleted: (scenarioId: string) => void;
  setDailyGoal: (goal: number) => void;
  exportBackupJson: () => string;
  importBackupJson: (rawJson: string) => { ok: boolean; message: string };
  resetAllProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserStudyProgress>(() =>
    createInitialProgress(new Date(0)),
  );
  const [hydrated, setHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<
    "idle" | "saving" | "saved" | "local-only"
  >("idle");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [customApiKey, setCustomApiKeyState] = useState<string>("");

  const latestProgressRef = useRef<UserStudyProgress>(progress);

  useEffect(() => {
    latestProgressRef.current = progress;
  }, [progress]);

  const pushToServer = useCallback(
    async (snapshot: UserStudyProgress, replace: boolean = false) => {
      setSyncStatus("saving");
      try {
        const res = await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ progress: snapshot, replace }),
        });
        if (!res.ok) {
          setSyncStatus("local-only");
          return;
        }
        const data = (await res.json()) as {
          ok: boolean;
          savedAt?: string;
        };
        if (data.ok) {
          setSyncStatus("saved");
          setLastSyncedAt(data.savedAt ?? new Date().toISOString());
        } else {
          setSyncStatus("local-only");
        }
      } catch {
        setSyncStatus("local-only");
      }
    },
    [],
  );

  // Initial load from localStorage + Server Disk API and reconcile
  useEffect(() => {
    let cancelled = false;

    (async () => {
      await Promise.resolve();
      if (cancelled) return;

      const storedKey = window.localStorage.getItem(API_KEY_STORAGE) ?? "";
      setCustomApiKeyState(storedKey);

      let localSnapshot: UserStudyProgress | null = null;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<UserStudyProgress>;
          if (parsed && parsed.srsCards) {
            localSnapshot = normalizeProgressSnapshot(parsed);
            setProgress(localSnapshot);
          }
        }
      } catch {
        // Ignore malformed storage
      }

      try {
        const res = await fetch("/api/progress", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as {
            ok: boolean;
            progress?: Partial<UserStudyProgress>;
            hasDiskSnapshot?: boolean;
          };
          if (!cancelled && data.ok && data.progress) {
            const remoteNorm = normalizeProgressSnapshot(data.progress);
            const merged = data.hasDiskSnapshot
              ? mergeProgressSnapshots(localSnapshot, remoteNorm)
              : (localSnapshot ?? remoteNorm);
            setProgress(merged);
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            setSyncStatus("saved");
            setLastSyncedAt(new Date().toISOString());
            if (localSnapshot) {
              void pushToServer(merged, false);
            }
          }
        } else if (!cancelled) {
          setSyncStatus("local-only");
        }
      } catch {
        if (!cancelled) {
          setSyncStatus("local-only");
        }
      } finally {
        if (!cancelled) {
          setHydrated(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pushToServer]);

  // Persist to localStorage immediately & debounce sync to server disk
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage quota full fallback
    }

    const timer = window.setTimeout(() => {
      void pushToServer(progress, false);
    }, 650);

    return () => window.clearTimeout(timer);
  }, [progress, hydrated, pushToServer]);

  // Flush snapshot with sendBeacon when tab closes or hides so zero data is lost
  useEffect(() => {
    const flushOnLeave = () => {
      if (!hydrated) return;
      const payload = JSON.stringify({
        progress: latestProgressRef.current,
        replace: false,
      });
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(latestProgressRef.current),
        );
        if (navigator.sendBeacon) {
          const blob = new Blob([payload], { type: "application/json" });
          navigator.sendBeacon("/api/progress", blob);
        }
      } catch {
        // Ignore beacon errors
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        flushOnLeave();
      }
    };

    window.addEventListener("pagehide", flushOnLeave);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("pagehide", flushOnLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [hydrated]);

  const setCustomApiKey = useCallback((key: string) => {
    const trimmed = key.trim();
    setCustomApiKeyState(trimmed);
    try {
      if (trimmed) {
        window.localStorage.setItem(API_KEY_STORAGE, trimmed);
      } else {
        window.localStorage.removeItem(API_KEY_STORAGE);
      }
    } catch {
      // Ignore
    }
  }, []);

  const reviewWord = useCallback((wordId: string, quality: SrsQuality) => {
    setProgress((prev) => {
      const now = new Date();
      const updatedCard = gradeSrsCard(
        prev.srsCards[wordId],
        wordId,
        quality,
        now,
      );
      const withStreak = recordStudyActivity(prev, 1, now);
      return {
        ...withStreak,
        srsCards: {
          ...withStreak.srsCards,
          [wordId]: updatedCard,
        },
      };
    });
  }, []);

  const toggleBookmark = useCallback((wordId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedWordIds.includes(wordId);
      const bookmarkedWordIds = exists
        ? prev.bookmarkedWordIds.filter((id) => id !== wordId)
        : [wordId, ...prev.bookmarkedWordIds];
      return {
        ...prev,
        updatedAt: new Date().toISOString(),
        bookmarkedWordIds,
      };
    });
  }, []);

  const markWritingMastered = useCallback((wordId: string) => {
    setProgress((prev) => {
      const now = new Date();
      const withStreak = recordStudyActivity(prev, 2, now);
      const writingMasteredIds = withStreak.writingMasteredIds.includes(wordId)
        ? withStreak.writingMasteredIds
        : [...withStreak.writingMasteredIds, wordId];
      return {
        ...withStreak,
        writingMasteredIds,
      };
    });
  }, []);

  const savePronunciationScore = useCallback(
    (wordId: string, score: number) => {
      setProgress((prev) => {
        const now = new Date();
        const withStreak = recordStudyActivity(prev, 2, now);
        const best = Math.max(
          withStreak.pronunciationScores[wordId] ?? 0,
          Math.round(score),
        );
        return {
          ...withStreak,
          pronunciationScores: {
            ...withStreak.pronunciationScores,
            [wordId]: best,
          },
        };
      });
    },
    [],
  );

  const saveSentenceNote = useCallback(
    (note: Omit<SavedSentenceNote, "id" | "createdAt">) => {
      setProgress((prev) => {
        const now = new Date();
        const withStreak = recordStudyActivity(prev, 2, now);
        const entry: SavedSentenceNote = {
          ...note,
          id: `note-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
          createdAt: now.toISOString(),
        };
        return {
          ...withStreak,
          sentenceNotes: [entry, ...withStreak.sentenceNotes].slice(0, 100),
        };
      });
    },
    [],
  );

  const saveExamAttempt = useCallback(
    (attempt: Omit<ExamAttemptRecord, "id" | "completedAt">) => {
      setProgress((prev) => {
        const now = new Date();
        const withStreak = recordStudyActivity(prev, 3, now);
        const entry: ExamAttemptRecord = {
          ...attempt,
          id: `exam-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
          completedAt: now.toISOString(),
        };
        return {
          ...withStreak,
          examHistory: [entry, ...(withStreak.examHistory ?? [])].slice(0, 100),
        };
      });
    },
    [],
  );

  const markScenarioCompleted = useCallback((scenarioId: string) => {
    setProgress((prev) => {
      const now = new Date();
      const withStreak = recordStudyActivity(prev, 2, now);
      const existing = withStreak.completedScenarios ?? [];
      const completedScenarios = existing.includes(scenarioId)
        ? existing
        : [...existing, scenarioId];
      return {
        ...withStreak,
        completedScenarios,
      };
    });
  }, []);

  const setDailyGoal = useCallback((goal: number) => {
    const safeGoal = Math.min(100, Math.max(5, Math.round(goal)));
    setProgress((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      dailyGoalWords: safeGoal,
    }));
  }, []);

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(latestProgressRef.current, null, 2);
  }, []);

  const importBackupJson = useCallback(
    (rawJson: string): { ok: boolean; message: string } => {
      try {
        const parsed = JSON.parse(rawJson) as UserStudyProgress;
        if (
          !parsed ||
          typeof parsed !== "object" ||
          typeof parsed.srsCards !== "object" ||
          !parsed.streak
        ) {
          return {
            ok: false,
            message: "Tệp JSON không đúng cấu trúc sao lưu của Hán Ngữ Lab.",
          };
        }
        const merged = mergeProgressSnapshots(parsed, latestProgressRef.current);
        setProgress(merged);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        void pushToServer(merged, true);
        return {
          ok: true,
          message: "Đã khôi phục và đồng bộ dữ liệu học tập thành công!",
        };
      } catch {
        return {
          ok: false,
          message: "Không đọc được nội dung JSON. Vui lòng kiểm tra lại tệp.",
        };
      }
    },
    [pushToServer],
  );

  const resetAllProgress = useCallback(() => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    void pushToServer(fresh, true);
  }, [pushToServer]);

  const dueWordIds = useMemo(
    () => (hydrated ? getDueWordIds(progress) : []),
    [progress, hydrated],
  );
  const todayCount = hydrated
    ? (progress.activityByDate[formatLocalDateKey()] ?? 0)
    : 0;

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      hydrated,
      syncStatus,
      lastSyncedAt,
      dueWordIds,
      todayCount,
      customApiKey,
      setCustomApiKey,
      reviewWord,
      toggleBookmark,
      markWritingMastered,
      savePronunciationScore,
      saveSentenceNote,
      saveExamAttempt,
      markScenarioCompleted,
      setDailyGoal,
      exportBackupJson,
      importBackupJson,
      resetAllProgress,
    }),
    [
      progress,
      hydrated,
      syncStatus,
      lastSyncedAt,
      dueWordIds,
      todayCount,
      customApiKey,
      setCustomApiKey,
      reviewWord,
      toggleBookmark,
      markWritingMastered,
      savePronunciationScore,
      saveSentenceNote,
      saveExamAttempt,
      markScenarioCompleted,
      setDailyGoal,
      exportBackupJson,
      importBackupJson,
      resetAllProgress,
    ],
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used within ProgressProvider");
  }
  return ctx;
}
