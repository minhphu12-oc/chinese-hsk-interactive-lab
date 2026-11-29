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
const ACCOUNT_CACHE_KEY = "hsk_lab_progress_owner_v1";
const API_KEY_STORAGE = "hsk_lab_gemini_key_v1";

type AccountSummary = { username: string };
type AccountActionResult = { ok: boolean; message: string };

interface ProgressContextValue {
  progress: UserStudyProgress;
  hydrated: boolean;
  account: AccountSummary | null;
  accountReady: boolean;
  accountEnabled: boolean;
  loginWithUsername: (username: string) => Promise<AccountActionResult>;
  registerWithUsername: (username: string) => Promise<AccountActionResult>;
  logoutAccount: () => Promise<void>;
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
  const [account, setAccount] = useState<AccountSummary | null>(null);
  const [accountReady, setAccountReady] = useState(false);
  const [accountEnabled, setAccountEnabled] = useState(true);

  const latestProgressRef = useRef<UserStudyProgress>(progress);
  const accountRef = useRef<AccountSummary | null>(null);

  useEffect(() => {
    latestProgressRef.current = progress;
  }, [progress]);

  // Load either this browser's anonymous progress or the signed-in account copy.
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

      const cachedOwner = window.localStorage.getItem(ACCOUNT_CACHE_KEY);
      try {
        const response = await fetch("/api/account", { cache: "no-store" });
        const data = (await response.json()) as {
          ok?: boolean;
          enabled?: boolean;
          user?: AccountSummary | null;
        };
        if (cancelled) return;
        setAccountEnabled(Boolean(data.enabled));

        if (data.ok && data.user?.username) {
          const progressResponse = await fetch("/api/account/progress", {
            cache: "no-store",
          });
          const progressData = (await progressResponse.json()) as {
            ok?: boolean;
            progress?: Partial<UserStudyProgress>;
          };
          if (!progressResponse.ok || !progressData.progress || cancelled) {
            throw new Error("Không tải được tiến độ tài khoản.");
          }

          const remote = normalizeProgressSnapshot(progressData.progress);
          const merged = cachedOwner === data.user.username
            ? mergeProgressSnapshots(localSnapshot, remote)
            : remote;
          accountRef.current = data.user;
          setAccount(data.user);
          setProgress(merged);
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          window.localStorage.setItem(ACCOUNT_CACHE_KEY, data.user.username);
          setSyncStatus("saved");
          setLastSyncedAt(new Date().toISOString());
        } else {
          accountRef.current = null;
          setAccount(null);
          if (cachedOwner) {
            // Do not leave the previous account's cached progress visible when signed out.
            const fresh = createInitialProgress();
            setProgress(fresh);
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
            window.localStorage.removeItem(ACCOUNT_CACHE_KEY);
          } else if (localSnapshot) {
            setProgress(localSnapshot);
          }
          setSyncStatus(data.enabled === false ? "local-only" : "saved");
          setLastSyncedAt(new Date().toISOString());
        }
      } catch {
        if (cancelled) return;
        setAccountEnabled(false);
        accountRef.current = cachedOwner ? { username: cachedOwner } : null;
        setAccount(accountRef.current);
        if (localSnapshot) setProgress(localSnapshot);
        setSyncStatus("local-only");
      } finally {
        if (!cancelled) {
          setHydrated(true);
          setAccountReady(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Cache locally and sync signed-in progress to the user's account.
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage quota full fallback
    }

    if (!account) {
      setSyncStatus("saved");
      setLastSyncedAt(new Date().toISOString());
      return;
    }

    setSyncStatus("saving");
    const timer = window.setTimeout(() => {
      void fetch("/api/account/progress", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress }),
      })
        .then((response) => {
          if (!response.ok) throw new Error("Account sync failed");
          setSyncStatus("saved");
          setLastSyncedAt(new Date().toISOString());
        })
        .catch(() => setSyncStatus("local-only"));
    }, 650);

    return () => window.clearTimeout(timer);
  }, [progress, hydrated, account]);

  // Flush the local cache and any pending account save when the tab closes.
  useEffect(() => {
    const flushOnLeave = () => {
      if (!hydrated) return;
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(latestProgressRef.current),
        );
        if (accountRef.current && navigator.sendBeacon) {
          const payload = new Blob(
            [JSON.stringify({ progress: latestProgressRef.current })],
            { type: "application/json" },
          );
          navigator.sendBeacon("/api/account/progress", payload);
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

  const loginWithUsername = useCallback(async (username: string): Promise<AccountActionResult> => {
    try {
      const response = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", username }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        user?: AccountSummary;
        progress?: Partial<UserStudyProgress>;
        message?: string;
      };
      if (!response.ok || !data.ok || !data.user || !data.progress) {
        return { ok: false, message: data.message ?? "Không đăng nhập được." };
      }

      const remote = normalizeProgressSnapshot(data.progress);
      accountRef.current = data.user;
      setAccount(data.user);
      setAccountEnabled(true);
      setProgress(remote);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
      window.localStorage.setItem(ACCOUNT_CACHE_KEY, data.user.username);
      setSyncStatus("saved");
      setLastSyncedAt(new Date().toISOString());
      return { ok: true, message: `Đã vào tài khoản ${data.user.username}.` };
    } catch {
      return { ok: false, message: "Không kết nối được máy chủ. Tiến độ cục bộ vẫn được giữ." };
    }
  }, []);

  const registerWithUsername = useCallback(async (username: string): Promise<AccountActionResult> => {
    try {
      const response = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          username,
          progress: latestProgressRef.current,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        user?: AccountSummary;
        progress?: Partial<UserStudyProgress>;
        message?: string;
      };
      if (!response.ok || !data.ok || !data.user || !data.progress) {
        return { ok: false, message: data.message ?? "Không tạo được tài khoản." };
      }

      const remote = normalizeProgressSnapshot(data.progress);
      accountRef.current = data.user;
      setAccount(data.user);
      setAccountEnabled(true);
      setProgress(remote);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
      window.localStorage.setItem(ACCOUNT_CACHE_KEY, data.user.username);
      setSyncStatus("saved");
      setLastSyncedAt(new Date().toISOString());
      return { ok: true, message: `Đã tạo tài khoản ${data.user.username}.` };
    } catch {
      return { ok: false, message: "Không kết nối được máy chủ. Tiến độ cục bộ vẫn được giữ." };
    }
  }, []);

  const logoutAccount = useCallback(async () => {
    try {
      await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
    } finally {
      accountRef.current = null;
      setAccount(null);
      const fresh = createInitialProgress();
      setProgress(fresh);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      window.localStorage.removeItem(ACCOUNT_CACHE_KEY);
      setSyncStatus("saved");
      setLastSyncedAt(new Date().toISOString());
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
        return {
          ok: true,
          message: "Đã khôi phục dữ liệu học tập trên trình duyệt này.",
        };
      } catch {
        return {
          ok: false,
          message: "Không đọc được nội dung JSON. Vui lòng kiểm tra lại tệp.",
        };
      }
    },
    [],
  );

  const resetAllProgress = useCallback(() => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  }, []);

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
      account,
      accountReady,
      accountEnabled,
      loginWithUsername,
      registerWithUsername,
      logoutAccount,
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
      account,
      accountReady,
      accountEnabled,
      loginWithUsername,
      registerWithUsername,
      logoutAccount,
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
