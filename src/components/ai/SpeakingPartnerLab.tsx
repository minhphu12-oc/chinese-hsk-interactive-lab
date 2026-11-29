"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HSK_LEVELS, getLevelMeta, type HskLevelNumber } from "@/data/hsk";
import {
  SPEAKING_SCENARIOS,
  type DialogueLine,
  type SpeakingScenario,
} from "@/data/speaking-scenarios";
import { useProgress } from "@/components/providers/ProgressProvider";
import { AudioButton } from "@/components/audio/AudioButton";
import { AiDataNotice } from "@/components/ai/AiDataNotice";

interface TurnCoaching {
  pronunciationScore: number;
  grammarScore: number;
  correctedUserZh: string;
  feedbackVi: string;
  savedToNotebook?: boolean;
}

interface ConversationMessage {
  id: string;
  role: "ai" | "user";
  zh: string;
  pinyin?: string;
  vi?: string;
  audioUrl?: string;
  coaching?: TurnCoaching;
}

interface SpeakingPartnerApiResponse {
  replyZh: string;
  replyPinyin: string;
  replyVi: string;
  pronunciationScore: number;
  grammarScore: number;
  correctedUserZh: string;
  feedbackVi: string;
  suggestedResponses: DialogueLine[];
  mode?: string;
  error?: string;
}

interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: {
    0: SpeechRecognitionResultItem;
  };
}

interface SpeechRecognitionEventLike {
  results: SpeechRecognitionResultListLike;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  continuous?: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror?: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

const IDLE_WAVE_BARS = [16, 22, 18, 28, 24, 32, 20, 26, 20, 32, 24, 28, 18, 22, 16, 20];

function createOpeningMessage(scenario: SpeakingScenario): ConversationMessage {
  return {
    id: `${scenario.id}-opening`,
    role: "ai",
    zh: scenario.openingLine.zh,
    pinyin: scenario.openingLine.pinyin,
    vi: scenario.openingLine.vi,
  };
}

export function SpeakingPartnerLab({
  initialLevel,
}: {
  initialLevel?: HskLevelNumber;
}) {
  const progressCtx = useProgress() as ReturnType<typeof useProgress> & {
    markScenarioCompleted?: (scenarioId: string) => void;
    progress: ReturnType<typeof useProgress>["progress"] & {
      completedScenarios?: string[];
    };
  };
  const { customApiKey, saveSentenceNote } = progressCtx;

  const defaultScenario = useMemo(() => {
    if (initialLevel) {
      const match = SPEAKING_SCENARIOS.find((s) => s.hskLevel === initialLevel);
      if (match) return match;
    }
    return SPEAKING_SCENARIOS[0];
  }, [initialLevel]);

  const [levelFilter, setLevelFilter] = useState<HskLevelNumber | "all">(
    initialLevel ?? "all",
  );
  const [activeScenarioId, setActiveScenarioId] = useState<string>(
    defaultScenario.id,
  );
  const [messages, setMessages] = useState<ConversationMessage[]>(() => [
    createOpeningMessage(defaultScenario),
  ]);
  const [suggestedResponses, setSuggestedResponses] = useState<DialogueLine[]>(
    () => defaultScenario.starterPrompts,
  );
  const [draftText, setDraftText] = useState("");
  const [showPinyin, setShowPinyin] = useState(true);
  const [showVietnamese, setShowVietnamese] = useState(true);
  const [autoVoice, setAutoVoice] = useState(true);
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [waveBars, setWaveBars] = useState<number[]>(IDLE_WAVE_BARS);
  const [liveVolumePct, setLiveVolumePct] = useState(0);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [justCompletedBanner, setJustCompletedBanner] = useState(false);

  const msgCounterRef = useRef(1);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const autoAudioRef = useRef<HTMLAudioElement | null>(null);
  const recordedUrlsRef = useRef<string[]>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<BrowserSpeechRecognition | null>(null);
  const liveTranscriptRef = useRef<string>("");
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioElapsedSecRef = useRef<number>(0);
  const peakRmsRef = useRef<number>(0);
  const voicedFramesRef = useRef<number>(0);
  const totalFramesRef = useRef<number>(0);

  const activeScenario = useMemo(
    () =>
      SPEAKING_SCENARIOS.find((s) => s.id === activeScenarioId) ??
      SPEAKING_SCENARIOS[0],
    [activeScenarioId],
  );

  const filteredScenarios = useMemo(
    () =>
      levelFilter === "all"
        ? SPEAKING_SCENARIOS
        : SPEAKING_SCENARIOS.filter((s) => s.hskLevel === levelFilter),
    [levelFilter],
  );

  const completedScenarioIds = progressCtx.progress.completedScenarios ?? [];
  const isScenarioCompleted = completedScenarioIds.includes(activeScenario.id);
  const userTurnCount = useMemo(
    () => messages.filter((m) => m.role === "user").length,
    [messages],
  );

  const stopAutoVoicePlayback = useCallback(() => {
    if (autoAudioRef.current) {
      autoAudioRef.current.pause();
      autoAudioRef.current = null;
    }
  }, []);

  const playAiVoice = useCallback(
    (zhText: string) => {
      if (!autoVoice || typeof window === "undefined" || !zhText.trim()) return;
      stopAutoVoicePlayback();
      try {
        const audio = new Audio(
          `/api/tts?text=${encodeURIComponent(zhText)}&speed=1`,
        );
        autoAudioRef.current = audio;
        void audio.play().catch(() => {
          // Browser autoplay may block before user gesture; user can click AudioButton
        });
      } catch {
        // Ignore audio init errors
      }
    },
    [autoVoice, stopAutoVoicePlayback],
  );

  const cleanupAnalyser = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setWaveBars(IDLE_WAVE_BARS);
    setLiveVolumePct(0);
  }, []);

  // Support optional ?level=1..6 query parameter on client mount without blocking static prerender
  useEffect(() => {
    if (initialLevel) return;
    const params = new URLSearchParams(window.location.search);
    const rawLvl = Number(params.get("level") ?? params.get("hsk") ?? "");
    if (rawLvl >= 1 && rawLvl <= 6) {
      const lvl = rawLvl as HskLevelNumber;
      const target = SPEAKING_SCENARIOS.find((s) => s.hskLevel === lvl);
      if (target) {
        queueMicrotask(() => {
          setLevelFilter(lvl);
          setActiveScenarioId(target.id);
          setMessages([createOpeningMessage(target)]);
          setSuggestedResponses(target.starterPrompts);
        });
      }
    }
  }, [initialLevel]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, sending]);

  useEffect(() => {
    const urls = recordedUrlsRef.current;
    return () => {
      stopAutoVoicePlayback();
      cleanupAnalyser();
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [cleanupAnalyser, stopAutoVoicePlayback]);

  const selectScenario = (scenario: SpeakingScenario, speakOpening = true) => {
    if (recording) {
      try {
        speechRecRef.current?.stop();
        if (
          mediaRecorderRef.current &&
          mediaRecorderRef.current.state !== "inactive"
        ) {
          mediaRecorderRef.current.stop();
        }
      } catch {
        // Ignore
      }
      setRecording(false);
      cleanupAnalyser();
    }

    setActiveScenarioId(scenario.id);
    setMessages([createOpeningMessage(scenario)]);
    setSuggestedResponses(scenario.starterPrompts);
    setDraftText("");
    setStatusNotice(null);
    setJustCompletedBanner(false);

    if (speakOpening) {
      playAiVoice(scenario.openingLine.zh);
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const str = String(reader.result ?? "");
        const commaIdx = str.indexOf(",");
        resolve(commaIdx >= 0 ? str.slice(commaIdx + 1) : str);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

  const sendTurn = async (options: {
    text: string;
    pinyinHint?: string;
    viHint?: string;
    audioBlob?: Blob | null;
    userAudioUrl?: string;
  }) => {
    const cleanText = options.text.trim();
    if (!cleanText && !options.audioBlob) return;
    if (sending) return;

    setStatusNotice(null);
    setSending(true);
    stopAutoVoicePlayback();

    const userMsgId = `turn-u-${++msgCounterRef.current}`;
    const displayZh = cleanText || "🎤 (Đang nhận diện giọng nói tiếng Trung...)";

    const optimisticUserMsg: ConversationMessage = {
      id: userMsgId,
      role: "user",
      zh: displayZh,
      pinyin: options.pinyinHint,
      vi: options.viHint,
      audioUrl: options.userAudioUrl,
    };

    const historyPayload = messages.map((m) => ({
      role: m.role,
      zh: m.zh,
      pinyin: m.pinyin,
      vi: m.vi,
    }));

    setMessages((prev) => [...prev, optimisticUserMsg]);
    setDraftText("");

    try {
      const audioBase64 = options.audioBlob
        ? await blobToBase64(options.audioBlob)
        : undefined;

      const systemContext = [
        `Tình huống: ${activeScenario.situationVi}`,
        `Vai của AI: ${activeScenario.aiRole}`,
        `Vai của người học: ${activeScenario.userRole}`,
        `Từ vựng trọng tâm HSK ${activeScenario.hskLevel}: ${activeScenario.keyVocab
          .map((v) => `${v.hanzi} (${v.pinyin})`)
          .join(", ")}`,
      ].join(" | ");

      const res = await fetch("/api/ai/speaking-partner", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customApiKey ? { "x-gemini-api-key": customApiKey } : {}),
        },
        body: JSON.stringify({
          scenarioId: activeScenario.id,
          scenarioTitle: `${activeScenario.titleZh} — ${activeScenario.title}`,
          hskLevel: activeScenario.hskLevel,
          systemContext,
          history: historyPayload,
          userText: cleanText,
          audioBase64,
          mimeType: options.audioBlob?.type || undefined,
        }),
      });

      const data = (await res.json()) as SpeakingPartnerApiResponse;
      if (!res.ok || data.error) {
        setStatusNotice(
          data.error ?? "Chưa nhận được phản hồi hội thoại, vui lòng thử lại.",
        );
        return;
      }

      const aiMsgId = `turn-ai-${++msgCounterRef.current}`;
      const coaching: TurnCoaching = {
        pronunciationScore: data.pronunciationScore ?? 88,
        grammarScore: data.grammarScore ?? 90,
        correctedUserZh: data.correctedUserZh ?? cleanText,
        feedbackVi:
          data.feedbackVi ??
          "Câu phản hồi tự nhiên, đúng ngữ cảnh giao tiếp!",
      };

      setMessages((prev) => [
        ...prev.map((m) =>
          m.id === userMsgId
            ? {
                ...m,
                zh: cleanText || data.correctedUserZh || "你好！",
                coaching,
              }
            : m,
        ),
        {
          id: aiMsgId,
          role: "ai",
          zh: data.replyZh,
          pinyin: data.replyPinyin,
          vi: data.replyVi,
        },
      ]);

      if (
        Array.isArray(data.suggestedResponses) &&
        data.suggestedResponses.length > 0
      ) {
        setSuggestedResponses(data.suggestedResponses);
      }

      playAiVoice(data.replyZh);

      const nextUserTurnTotal = userTurnCount + 1;
      if (nextUserTurnTotal >= 3) {
        if (!isScenarioCompleted) {
          setJustCompletedBanner(true);
        }
        progressCtx.markScenarioCompleted?.(activeScenario.id);
      }
    } catch {
      setStatusNotice(
        "Không kết nối được tới phòng hội thoại AI. Vui lòng kiểm tra kết nối và thử lại.",
      );
    } finally {
      setSending(false);
    }
  };

  const startVoiceCapture = async () => {
    if (sending || recording) return;
    setStatusNotice(null);
    liveTranscriptRef.current = draftText.trim();
    peakRmsRef.current = 0;
    voicedFramesRef.current = 0;
    totalFramesRef.current = 0;
    audioElapsedSecRef.current = 0;
    stopAutoVoicePlayback();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];

      const AudioCtxCtor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;

      if (AudioCtxCtor) {
        const ctx = new AudioCtxCtor();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.76;
        source.connect(analyser);

        const freqData = new Uint8Array(analyser.frequencyBinCount);
        const timeData = new Uint8Array(analyser.fftSize);

        const tick = () => {
          analyser.getByteFrequencyData(freqData);
          analyser.getByteTimeDomainData(timeData);
          audioElapsedSecRef.current = ctx.currentTime;

          let sumSq = 0;
          for (let i = 0; i < timeData.length; i++) {
            const norm = (timeData[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / timeData.length);
          totalFramesRef.current += 1;
          if (rms > peakRmsRef.current) peakRmsRef.current = rms;
          if (rms > 0.018) voicedFramesRef.current += 1;

          const nextBars: number[] = [];
          for (let b = 0; b < 16; b++) {
            const v = freqData[b % freqData.length] ?? 0;
            nextBars.push(Math.max(12, Math.min(100, Math.round((v / 255) * 100))));
          }
          setWaveBars(nextBars);
          setLiveVolumePct(Math.min(100, Math.round(rms * 320)));

          rafRef.current = window.requestAnimationFrame(tick);
        };

        rafRef.current = window.requestAnimationFrame(tick);
      }

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const durationMs = Math.max(
          Math.round(audioElapsedSecRef.current * 1000),
          totalFramesRef.current * 17,
        );
        const peakRms = peakRmsRef.current;
        const voicedRatio =
          voicedFramesRef.current / Math.max(1, totalFramesRef.current);

        cleanupAnalyser();
        stream.getTracks().forEach((t) => t.stop());

        const spokenText = liveTranscriptRef.current.trim();
        const hasVoiceActivity =
          peakRms >= 0.014 || voicedRatio >= 0.06 || spokenText.length > 0;

        if (durationMs < 320 || !hasVoiceActivity) {
          setStatusNotice(
            "Micro chưa thu được tiếng nói rõ ràng. Bạn hãy đọc to hơn một chút, bấm chọn Câu gợi ý hoặc nhập trực tiếp bên dưới nhé!",
          );
          return;
        }

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        const localUrl = URL.createObjectURL(blob);
        recordedUrlsRef.current.push(localUrl);

        void sendTurn({
          text: spokenText,
          audioBlob: blob,
          userAudioUrl: localUrl,
        });
      };

      const winRecord = window as unknown as Record<string, unknown>;
      const SpeechRecCtor = (winRecord.SpeechRecognition ??
        winRecord.webkitSpeechRecognition) as
        | SpeechRecognitionConstructor
        | undefined;

      if (typeof SpeechRecCtor === "function") {
        try {
          const rec = new SpeechRecCtor();
          rec.lang = "zh-CN";
          rec.interimResults = true;
          rec.continuous = true;
          rec.onresult = (event: SpeechRecognitionEventLike) => {
            let transcript = "";
            for (let i = 0; i < event.results.length; i++) {
              transcript += event.results[i][0].transcript;
            }
            liveTranscriptRef.current = transcript;
            setDraftText(transcript);
          };
          rec.start();
          speechRecRef.current = rec;
        } catch {
          // Ignore browser speech recognition restrictions
        }
      }

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      cleanupAnalyser();
      setStatusNotice(
        "Thiết bị hiện không bật Microphone — bạn có thể bấm chọn ngay các mẫu câu gợi ý tiếng Trung hoặc gõ câu trả lời bên dưới để đối thoại cùng AI!",
      );
    }
  };

  const stopVoiceCapture = () => {
    setRecording(false);
    try {
      speechRecRef.current?.stop();
    } catch {
      // Ignore
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
  };

  const handleSaveCorrectionNote = (msg: ConversationMessage) => {
    if (!msg.coaching || msg.coaching.savedToNotebook) return;
    saveSentenceNote({
      wordId: activeScenario.id,
      hanzi: activeScenario.titleZh,
      sentence: msg.zh,
      correctedSentence: msg.coaching.correctedUserZh || msg.zh,
      feedback: msg.coaching.feedbackVi,
      score: Math.round(
        (msg.coaching.pronunciationScore + msg.coaching.grammarScore) / 2,
      ),
    });
    setMessages((prev) =>
      prev.map((item) =>
        item.id === msg.id && item.coaching
          ? {
              ...item,
              coaching: { ...item.coaching, savedToNotebook: true },
            }
          : item,
      ),
    );
  };

  const levelMeta = getLevelMeta(activeScenario.hskLevel);

  return (
    <div className="space-y-6">
      {/* HSK 1-6 Filter Bar & Quick Stats */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLevelFilter("all")}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              levelFilter === "all"
                ? "border-[var(--vermilion)] bg-[var(--vermilion)] text-white"
                : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:border-[var(--vermilion)]"
            }`}
          >
            Tất cả HSK 1–6
          </button>
          {HSK_LEVELS.map((lvl) => (
            <button
              key={lvl.level}
              type="button"
              onClick={() => {
                setLevelFilter(lvl.level);
                const matching = SPEAKING_SCENARIOS.find(
                  (s) => s.hskLevel === lvl.level,
                );
                if (matching && matching.id !== activeScenario.id) {
                  selectScenario(matching, false);
                }
              }}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                levelFilter === lvl.level
                  ? "border-[var(--vermilion)] bg-[var(--vermilion-soft)] text-[var(--vermilion)]"
                  : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:border-[var(--vermilion)]"
              }`}
            >
              {lvl.code}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--fg-muted)]">
          <span className="rounded-full border border-[var(--jade)]/30 bg-[var(--jade-soft)] px-3 py-1 font-semibold text-[var(--jade)]">
            ✓ Đã hoàn thành {completedScenarioIds.length}/{SPEAKING_SCENARIOS.length} bối cảnh
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[310px_1fr]">
        {/* Left Sidebar: Scenario Selector + Key Vocab */}
        <aside className="space-y-4">
          <div className="surface-card rounded-2xl p-3.5 space-y-2">
            <div className="px-1.5 pb-1 text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
              Bối cảnh nhập vai thực tế
            </div>
            <div className="space-y-2">
              {filteredScenarios.map((scenario) => {
                const isSelected = scenario.id === activeScenario.id;
                const done = completedScenarioIds.includes(scenario.id);
                const meta = getLevelMeta(scenario.hskLevel);
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => selectScenario(scenario, true)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? "border-[var(--vermilion)] bg-[var(--vermilion-soft)]"
                        : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--vermilion)]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                      >
                        HSK {scenario.hskLevel}
                      </span>
                      {done && (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                          ✓ Hoàn thành
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 font-hanzi text-base font-semibold text-[var(--fg)]">
                      {scenario.titleZh}
                    </div>
                    <div className="text-[11px] text-[var(--vermilion)]">
                      {scenario.titlePinyin}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--fg-muted)] line-clamp-2">
                      {scenario.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scenario Key Vocabulary */}
          <div className="surface-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                Từ vựng gợi ý trong bài
              </span>
              <span className="text-[11px] text-[var(--fg-muted)]">
                Bấm để chèn
              </span>
            </div>
            <div className="space-y-2">
              {activeScenario.keyVocab.map((vocab) => (
                <div
                  key={vocab.hanzi}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setDraftText((prev) => `${prev}${vocab.hanzi}`)
                    }
                    className="text-left group"
                    title="Chèn từ này vào khung trả lời"
                  >
                    <div className="font-hanzi text-sm font-semibold text-[var(--fg)] group-hover:text-[var(--vermilion)]">
                      {vocab.hanzi}{" "}
                      <span className="font-sans text-xs font-normal text-[var(--vermilion)]">
                        {vocab.pinyin}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--fg-muted)]">
                      {vocab.meaning}
                    </div>
                  </button>
                  <AudioButton text={vocab.hanzi} speed={1} compact label="Nghe" />
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Conversation Room */}
        <section className="surface-card flex flex-col rounded-3xl overflow-hidden">
          {/* Room Header */}
          <div className="border-b border-[var(--border)] bg-[var(--bg)] px-5 py-4 space-y-3">
            <AiDataNotice />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${levelMeta.badgeClass}`}
                  >
                    {levelMeta.code} · {levelMeta.cefr}
                  </span>
                  <h2 className="font-hanzi text-xl font-bold text-[var(--fg)]">
                    {activeScenario.titleZh}
                  </h2>
                  <span className="text-xs text-[var(--fg-muted)]">
                    ({activeScenario.title})
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                  {activeScenario.situationVi}
                </p>
              </div>

              <button
                type="button"
                onClick={() => selectScenario(activeScenario, true)}
                className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--fg-muted)] transition hover:border-[var(--vermilion)] hover:text-[var(--fg)]"
              >
                ↺ Hội thoại lại
              </button>
            </div>

            {/* Roles + Display & Auto-Voice Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--fg-muted)]">
                <span className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1">
                  🤖 <strong>AI:</strong> {activeScenario.aiRole}
                </span>
                <span className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1">
                  🧑‍🎓 <strong>Bạn:</strong> {activeScenario.userRole}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutoVoice((v) => !v)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    autoVoice
                      ? "border-[var(--jade)] bg-[var(--jade-soft)] text-[var(--jade)]"
                      : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]"
                  }`}
                >
                  {autoVoice ? "🔊 Tự phát giọng AI: Bật" : "🔇 Tự phát giọng AI: Tắt"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPinyin((v) => !v)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    showPinyin
                      ? "border-[var(--vermilion)] bg-[var(--vermilion-soft)] text-[var(--vermilion)]"
                      : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]"
                  }`}
                >
                  Pinyin
                </button>
                <button
                  type="button"
                  onClick={() => setShowVietnamese((v) => !v)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    showVietnamese
                      ? "border-[var(--vermilion)] bg-[var(--vermilion-soft)] text-[var(--vermilion)]"
                      : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]"
                  }`}
                >
                  Dịch Việt
                </button>
              </div>
            </div>

            {/* Mission Progress Bar */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                <div
                  style={{
                    width: `${Math.min(100, Math.round((userTurnCount / 3) * 100))}%`,
                  }}
                  className="h-full rounded-full bg-[var(--jade)] transition-all duration-300"
                />
              </div>
              <span className="text-[11px] font-medium text-[var(--fg-muted)] shrink-0">
                {isScenarioCompleted || userTurnCount >= 3
                  ? "✓ Đã đạt mục tiêu thực hành (≥ 3 lượt)"
                  : `Tiến độ nhiệm vụ: ${userTurnCount}/3 lượt phản xạ`}
              </span>
            </div>
          </div>

          {justCompletedBanner && (
            <div className="border-b border-emerald-500/30 bg-emerald-500/10 px-5 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
              <span>
                🎉 Tuyệt vời! Bạn đã hoàn thành tối thiểu 3 lượt đối thoại tiếng Trung trong bối cảnh này (+2 điểm chuỗi Streak)!
              </span>
              <button
                type="button"
                onClick={() => setJustCompletedBanner(false)}
                className="text-[11px] underline opacity-80 hover:opacity-100"
              >
                Ẩn
              </button>
            </div>
          )}

          {/* Dialogue Stream */}
          <div className="max-h-[460px] min-h-[300px] overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => {
              const isAi = msg.role === "ai";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isAi ? "items-start" : "items-end"
                  } animate-fade-up`}
                >
                  <div
                    className={`max-w-[90%] sm:max-w-[82%] rounded-2xl border p-4 space-y-2 ${
                      isAi
                        ? "border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                        : "border-[var(--vermilion)]/30 bg-[var(--vermilion-soft)] text-[var(--fg)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-[11px] text-[var(--fg-muted)]">
                      <span className="font-semibold">
                        {isAi ? `🤖 ${activeScenario.aiRole}` : "🧑‍🎓 Bạn"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <AudioButton
                          text={msg.zh}
                          speed={1}
                          compact
                          label="1.0x"
                        />
                        <AudioButton
                          text={msg.zh}
                          speed={0.7}
                          compact
                          label="0.7x"
                        />
                      </div>
                    </div>

                    <p className="font-hanzi text-lg sm:text-xl leading-relaxed font-medium">
                      {msg.zh}
                    </p>

                    {showPinyin && msg.pinyin && (
                      <p className="text-xs font-medium text-[var(--vermilion)]">
                        {msg.pinyin}
                      </p>
                    )}

                    {showVietnamese && msg.vi && (
                      <p className="text-xs text-[var(--fg-muted)] border-t border-[var(--border)]/60 pt-1.5">
                        {msg.vi}
                      </p>
                    )}

                    {msg.audioUrl && (
                      <div className="pt-1">
                        <audio
                          controls
                          src={msg.audioUrl}
                          className="h-8 max-w-[230px]"
                        />
                      </div>
                    )}
                  </div>

                  {/* Turn-by-turn AI Pronunciation & Grammar Coaching Card */}
                  {!isAi && msg.coaching && (
                    <div className="mt-2 max-w-[90%] sm:max-w-[82%] rounded-2xl border border-[var(--jade)]/30 bg-[var(--jade-soft)] p-3.5 text-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-white/80 dark:bg-black/30 px-2.5 py-0.5 font-semibold text-[var(--jade)]">
                            Phát âm: {msg.coaching.pronunciationScore}/100
                          </span>
                          <span className="rounded-full bg-white/80 dark:bg-black/30 px-2.5 py-0.5 font-semibold text-[var(--vermilion)]">
                            Ngữ pháp: {msg.coaching.grammarScore}/100
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={msg.coaching.savedToNotebook}
                          onClick={() => handleSaveCorrectionNote(msg)}
                          className="text-[11px] font-semibold text-[var(--jade)] underline disabled:no-underline disabled:opacity-60"
                        >
                          {msg.coaching.savedToNotebook
                            ? "✓ Đã lưu Sổ tay"
                            : "+ Lưu vào Sổ tay"}
                        </button>
                      </div>

                      {msg.coaching.correctedUserZh && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--bg-elevated)] px-3 py-2 border border-[var(--border)]">
                          <div>
                            <span className="text-[11px] text-[var(--fg-muted)] block">
                              Cách diễn đạt tự nhiên chuẩn bản xứ:
                            </span>
                            <span className="font-hanzi text-sm font-semibold text-[var(--fg)]">
                              {msg.coaching.correctedUserZh}
                            </span>
                          </div>
                          <AudioButton
                            text={msg.coaching.correctedUserZh}
                            speed={1}
                            compact
                            label="Nghe câu chuẩn"
                          />
                        </div>
                      )}

                      <p className="text-[11px] leading-relaxed text-[var(--fg)]">
                        <strong>💡 Góp ý từ AI:</strong> {msg.coaching.feedbackVi}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}

            {sending && (
              <div className="flex items-start animate-fade-up">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-xs text-[var(--fg-muted)]">
                  🤖 Đối tác AI đang lắng nghe, chấm ngữ pháp và phản hồi bằng tiếng Trung...
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Suggested Chinese Responses (One-Click Practice / Send) */}
          <div className="border-t border-[var(--border)] bg-[var(--bg)] px-5 py-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[var(--fg-muted)]">
              <span className="font-semibold uppercase tracking-wider">
                Gợi ý câu trả lời tự nhiên (Bấm để gửi ngay hoặc nghe mẫu)
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {suggestedResponses.slice(0, 3).map((sug, idx) => (
                <div
                  key={`${sug.zh}-${idx}`}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 text-left transition hover:border-[var(--vermilion)]"
                >
                  <div className="space-y-1">
                    <p className="font-hanzi text-sm font-medium text-[var(--fg)]">
                      {sug.zh}
                    </p>
                    {showPinyin && (
                      <p className="text-[11px] text-[var(--vermilion)]">
                        {sug.pinyin}
                      </p>
                    )}
                    {showVietnamese && (
                      <p className="text-[11px] text-[var(--fg-muted)] line-clamp-2">
                        {sug.vi}
                      </p>
                    )}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-1.5 pt-1 border-t border-[var(--border)]/60">
                    <AudioButton text={sug.zh} speed={1} compact label="Nghe" />
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={sending}
                        onClick={() => setDraftText(sug.zh)}
                        className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)] hover:border-[var(--vermilion)] hover:text-[var(--fg)]"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        disabled={sending}
                        onClick={() =>
                          void sendTurn({
                            text: sug.zh,
                            pinyinHint: sug.pinyin,
                            viHint: sug.vi,
                          })
                        }
                        className="rounded-full bg-[var(--vermilion)] px-2.5 py-0.5 text-[11px] font-semibold text-white hover:opacity-90 disabled:opacity-40"
                      >
                        Nói câu này →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Microphone Waveform + Hybrid Input Composer */}
          <div className="border-t border-[var(--border)] bg-[var(--bg-elevated)] p-4 space-y-3">
            {statusNotice && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-200">
                {statusNotice}
              </div>
            )}

            {recording && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/5 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-rose-600 animate-ping" />
                  <div className="flex h-8 items-end gap-1">
                    {waveBars.map((h, i) => (
                      <span
                        key={i}
                        style={{ height: `${h}%` }}
                        className="w-1.5 rounded-full bg-[var(--vermilion)] transition-all duration-75"
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[var(--fg-muted)]">
                    Đang nghe tiếng Trung ({liveVolumePct}%)...
                  </span>
                </div>
                <button
                  type="button"
                  onClick={stopVoiceCapture}
                  className="rounded-full bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm"
                >
                  ⏹ Dừng & Gửi giọng nói
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              {!recording && (
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => void startVoiceCapture()}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--vermilion)] px-4 py-3 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-50 shrink-0"
                >
                  <span>🎙</span>
                  <span>Bấm Mic nói tiếng Trung</span>
                </button>
              )}

              <input
                type="text"
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && draftText.trim()) {
                    e.preventDefault();
                    void sendTurn({ text: draftText });
                  }
                }}
                placeholder="Nhập chữ Hán / Pinyin hoặc bấm Mic để đối thoại trực tiếp cùng AI..."
                className="flex-1 rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--vermilion)]"
              />

              <button
                type="button"
                disabled={sending || !draftText.trim()}
                onClick={() => void sendTurn({ text: draftText })}
                className="rounded-2xl border border-[var(--vermilion)] bg-[var(--vermilion-soft)] px-5 py-3 text-xs font-semibold text-[var(--vermilion)] transition hover:bg-[var(--vermilion)] hover:text-white disabled:opacity-40 shrink-0"
              >
                Gửi phản hồi →
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
