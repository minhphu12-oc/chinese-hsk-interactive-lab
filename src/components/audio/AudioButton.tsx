"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface AudioButtonProps {
  text: string;
  speed?: 1 | 0.7;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function AudioButton({
  text,
  speed = 1,
  label,
  compact = false,
  className = "",
}: AudioButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    return () => {
      if (utteranceRef.current && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handlePlay = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "zh-CN";
      utterance.rate = speed === 0.7 ? 0.65 : 0.96;

      const voices = window.speechSynthesis.getVoices();
      const zhVoice =
        voices.find((v) => v.lang === "zh-CN" && /Xiaoxiao|Yunxi|Ting|Google|Mandarin/i.test(v.name)) ??
        voices.find((v) => v.lang.toLowerCase().startsWith("zh"));
      if (zhVoice) {
        utterance.voice = zhVoice;
      }

      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      // Fallback timer in case a headless browser doesn't fire onend
      window.setTimeout(() => setSpeaking(false), Math.max(1600, text.length * 420));
    },
    [text, speed],
  );

  const defaultLabel = speed === 0.7 ? "0.7x Chậm" : "1.0x Chuẩn";

  return (
    <button
      type="button"
      onClick={handlePlay}
      title={`Nghe phát âm "${text}" (${speed === 0.7 ? "tốc độ chậm 0.7x" : "tốc độ chuẩn 1.0x"})`}
      className={`inline-flex items-center gap-1.5 rounded-full border transition select-none ${
        speaking
          ? "border-[var(--vermilion)] bg-[var(--vermilion-soft)] text-[var(--vermilion)]"
          : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:border-[var(--vermilion)] hover:text-[var(--fg)]"
      } ${compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-xs font-medium"} ${className}`}
    >
      {speaking ? (
        <span className="inline-flex h-3.5 items-end gap-0.5 px-0.5" aria-hidden="true">
          <span className="h-3 w-0.5 rounded-full bg-current animate-soundbar-1" />
          <span className="h-3.5 w-0.5 rounded-full bg-current animate-soundbar-2" />
          <span className="h-2.5 w-0.5 rounded-full bg-current animate-soundbar-3" />
        </span>
      ) : (
        <svg
          className="h-3.5 w-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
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
      <span>{label ?? defaultLabel}</span>
    </button>
  );
}
