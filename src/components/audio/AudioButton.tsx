"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface AudioButtonProps {
  text: string;
  speed?: 1 | 0.7;
  label?: string;
  compact?: boolean;
  className?: string;
  onEnded?: () => void;
}

type PlaybackPhase = "idle" | "loading" | "speaking" | "error";

interface InternalPlaybackHooks {
  onPhaseChange?: (phase: PlaybackPhase) => void;
  onEnded?: () => void;
}

// Shared module-level singleton so only one Mandarin voice plays at a time across the app
let activeAudioElement: HTMLAudioElement | null = null;
let activePlaybackId = 0;
let activeAbortCleanup: (() => void) | null = null;

export function stopChineseTts(): void {
  activePlaybackId += 1;
  if (activeAbortCleanup) {
    const cleanup = activeAbortCleanup;
    activeAbortCleanup = null;
    cleanup();
  }
  if (activeAudioElement) {
    try {
      activeAudioElement.onplaying = null;
      activeAudioElement.onended = null;
      activeAudioElement.onerror = null;
      activeAudioElement.onloadedmetadata = null;
      activeAudioElement.pause();
      activeAudioElement.removeAttribute("src");
    } catch {
      // Ignore cleanup errors
    }
    activeAudioElement = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser speechSynthesis quirks
    }
  }
}

function playSpeechSynthesisFallback(
  text: string,
  speed: 1 | 0.7,
  playbackId: number,
  hooks?: InternalPlaybackHooks,
): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve(false);
      return;
    }

    let settled = false;
    let fallbackTimer: number | null = null;

    const finish = (ok: boolean, completedNaturally: boolean) => {
      if (settled) return;
      settled = true;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
      if (playbackId === activePlaybackId) {
        activeAbortCleanup = null;
        hooks?.onPhaseChange?.(ok ? "idle" : "error");
        if (completedNaturally) {
          hooks?.onEnded?.();
        }
      }
      resolve(ok);
    };

    activeAbortCleanup = () => {
      if (settled) return;
      settled = true;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
      hooks?.onPhaseChange?.("idle");
      resolve(true);
    };

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "zh-CN";
      utterance.rate = speed === 0.7 ? 0.68 : 0.96;

      const voices = window.speechSynthesis.getVoices();
      const zhVoice =
        voices.find(
          (v) =>
            v.lang === "zh-CN" &&
            /Xiaoxiao|Yunxi|Ting|Google|Mandarin|Putonghua|Huihui|Yaoyao/i.test(v.name),
        ) ?? voices.find((v) => v.lang.toLowerCase().startsWith("zh"));

      if (zhVoice) {
        utterance.voice = zhVoice;
      } else if (voices.length > 0) {
        // Browser finished loading voices and has zero Chinese OS voices
        finish(false, false);
        return;
      }

      hooks?.onPhaseChange?.("speaking");
      utterance.onstart = () => {
        if (playbackId === activePlaybackId) {
          hooks?.onPhaseChange?.("speaking");
        }
      };
      utterance.onend = () => finish(true, true);
      utterance.onerror = () => finish(false, false);

      window.speechSynthesis.speak(utterance);
      fallbackTimer = window.setTimeout(
        () => finish(true, true),
        Math.max(1800, Array.from(text).length * (speed === 0.7 ? 520 : 380)),
      );
    } catch {
      finish(false, false);
    }
  });
}

async function runChineseTts(
  text: string,
  speed: 1 | 0.7 = 1,
  hooks?: InternalPlaybackHooks,
): Promise<void> {
  const trimmed = text.trim();
  if (!trimmed || typeof window === "undefined") {
    return;
  }

  stopChineseTts();
  const playbackId = ++activePlaybackId;
  const targetRate = speed === 0.7 ? 0.72 : 1.0;
  const ttsUrl = `/api/tts?text=${encodeURIComponent(trimmed)}&speed=${speed}`;

  hooks?.onPhaseChange?.("loading");

  const playedViaHtmlAudio = await new Promise<boolean>((resolve) => {
    let settled = false;
    const audio = new Audio(ttsUrl);
    audio.preload = "auto";
    audio.defaultPlaybackRate = targetRate;
    audio.playbackRate = targetRate;
    activeAudioElement = audio;

    const finish = (ok: boolean, completedNaturally: boolean) => {
      if (settled) return;
      settled = true;
      if (activeAudioElement === audio) {
        activeAudioElement = null;
      }
      if (playbackId === activePlaybackId) {
        activeAbortCleanup = null;
        if (ok) {
          hooks?.onPhaseChange?.("idle");
          if (completedNaturally) {
            hooks?.onEnded?.();
          }
        }
      }
      resolve(ok);
    };

    activeAbortCleanup = () => {
      if (settled) return;
      settled = true;
      hooks?.onPhaseChange?.("idle");
      resolve(true);
    };

    audio.onloadedmetadata = () => {
      if (playbackId === activePlaybackId) {
        audio.playbackRate = targetRate;
      }
    };

    audio.onplaying = () => {
      if (playbackId === activePlaybackId) {
        audio.playbackRate = targetRate;
        hooks?.onPhaseChange?.("speaking");
      }
    };

    audio.onended = () => {
      finish(true, true);
    };

    audio.onerror = () => {
      finish(false, false);
    };

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          if (playbackId === activePlaybackId) {
            audio.playbackRate = targetRate;
            hooks?.onPhaseChange?.("speaking");
          }
        })
        .catch((err: unknown) => {
          // If interrupted by another click, treat as cleanly superseded
          if (playbackId !== activePlaybackId) {
            finish(true, false);
            return;
          }
          const errName = err instanceof Error ? err.name : "";
          if (errName === "AbortError") {
            finish(true, false);
            return;
          }
          finish(false, false);
        });
    }
  });

  if (playedViaHtmlAudio || playbackId !== activePlaybackId) {
    return;
  }

  // Offline / upstream failure fallback to local OS zh-CN SpeechSynthesis
  const fallbackOk = await playSpeechSynthesisFallback(
    trimmed,
    speed,
    playbackId,
    hooks,
  );

  if (!fallbackOk && playbackId === activePlaybackId) {
    hooks?.onPhaseChange?.("error");
  }
}

export async function playChineseTts(
  text: string,
  speed: 1 | 0.7 = 1,
): Promise<void> {
  await runChineseTts(text, speed);
}

export function AudioButton({
  text,
  speed = 1,
  label,
  compact = false,
  className = "",
  onEnded,
}: AudioButtonProps) {
  const [phase, setPhase] = useState<PlaybackPhase>("idle");
  const mountedRef = useRef(true);
  const ownsActiveRef = useRef(false);
  const errorResetTimerRef = useRef<number | null>(null);
  const onEndedRef = useRef(onEnded);

  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (errorResetTimerRef.current !== null) {
        window.clearTimeout(errorResetTimerRef.current);
      }
      if (ownsActiveRef.current) {
        ownsActiveRef.current = false;
        stopChineseTts();
      }
    };
  }, []);

  const handlePlay = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();

      if (errorResetTimerRef.current !== null) {
        window.clearTimeout(errorResetTimerRef.current);
        errorResetTimerRef.current = null;
      }

      // Clicking the button while it's actively playing/loading toggles stop cleanly
      if (ownsActiveRef.current && (phase === "speaking" || phase === "loading")) {
        ownsActiveRef.current = false;
        stopChineseTts();
        setPhase("idle");
        return;
      }

      ownsActiveRef.current = true;
      void runChineseTts(text, speed, {
        onPhaseChange: (nextPhase) => {
          if (!mountedRef.current) return;
          if (nextPhase === "idle" || nextPhase === "error") {
            ownsActiveRef.current = false;
          }
          setPhase(nextPhase);
          if (nextPhase === "error") {
            errorResetTimerRef.current = window.setTimeout(() => {
              if (mountedRef.current) {
                setPhase("idle");
              }
            }, 2600);
          }
        },
        onEnded: () => {
          onEndedRef.current?.();
        },
      });
    },
    [phase, speed, text],
  );

  const defaultLabel = speed === 0.7 ? "0.7x Chậm" : "1.0x Chuẩn";
  const isActive = phase === "loading" || phase === "speaking";
  const isError = phase === "error";

  const displayLabel = isError
    ? "Thử lại âm"
    : phase === "loading"
      ? "Đang tải..."
      : (label ?? defaultLabel);

  return (
    <button
      type="button"
      onClick={handlePlay}
      aria-busy={phase === "loading"}
      title={
        isError
          ? "Không phát được âm thanh — bấm để thử lại"
          : `Nghe phát âm "${text}" (${speed === 0.7 ? "tốc độ chậm 0.7x" : "tốc độ chuẩn 1.0x"})`
      }
      className={`inline-flex items-center gap-1.5 rounded-full border transition select-none ${
        isError
          ? "border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300"
          : isActive
            ? "border-[var(--vermilion)] bg-[var(--vermilion-soft)] text-[var(--vermilion)]"
            : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:border-[var(--vermilion)] hover:text-[var(--fg)]"
      } ${compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-xs font-medium"} ${className}`}
    >
      {phase === "speaking" ? (
        <span className="inline-flex h-3.5 items-end gap-0.5 px-0.5" aria-hidden="true">
          <span className="h-3 w-0.5 rounded-full bg-current animate-soundbar-1" />
          <span className="h-3.5 w-0.5 rounded-full bg-current animate-soundbar-2" />
          <span className="h-2.5 w-0.5 rounded-full bg-current animate-soundbar-3" />
        </span>
      ) : phase === "loading" ? (
        <svg
          className="h-3.5 w-3.5 shrink-0 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="2.5"
            className="opacity-25"
          />
          <path
            d="M21 12a9 9 0 0 0-9-9"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg
          className="h-3.5 w-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          {speed === 1 ? (
            <>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </>
          ) : (
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          )}
        </svg>
      )}
      <span>{displayLabel}</span>
    </button>
  );
}
