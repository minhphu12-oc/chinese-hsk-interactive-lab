"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { VocabWord } from "@/data/hsk";
import { useProgress } from "@/components/providers/ProgressProvider";
import { AudioButton } from "@/components/audio/AudioButton";
import { AiDataNotice } from "@/components/ai/AiDataNotice";

interface PronunciationResult {
  overallScore: number;
  toneScore: number;
  pronunciationScore: number;
  fluencyScore: number;
  transcript: string;
  syllableNotes: string[];
  suggestion: string;
  mode?: "gemini-ai" | "text-check";
}

interface AcousticStats {
  durationMs: number;
  peakRms: number;
  voicedRatio: number;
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

interface PronunciationGraderProps {
  words: VocabWord[];
  selectedWord: VocabWord;
  onSelectWord: (word: VocabWord) => void;
}

const DEFAULT_BARS = [18, 24, 16, 28, 22, 30, 20, 26, 20, 30, 22, 28, 16, 24, 18, 20];

export function PronunciationGrader({
  words,
  selectedWord,
  onSelectWord,
}: PronunciationGraderProps) {
  const { customApiKey, savePronunciationScore, progress } = useProgress();
  const [targetType, setTargetType] = useState<"word" | "sentence">("word");
  const [recording, setRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [recognizedText, setRecognizedText] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [acousticStats, setAcousticStats] = useState<AcousticStats | null>(null);
  const [waveBars, setWaveBars] = useState<number[]>(DEFAULT_BARS);
  const [liveVolumePct, setLiveVolumePct] = useState(0);
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<BrowserSpeechRecognition | null>(null);
  const transcriptDraftRef = useRef<string>("");

  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioElapsedSecRef = useRef<number>(0);
  const peakRmsRef = useRef<number>(0);
  const voicedFramesRef = useRef<number>(0);
  const totalFramesRef = useRef<number>(0);
  const compareAudioRef = useRef<HTMLAudioElement | null>(null);

  const cleanupAudioAnalyser = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setWaveBars(DEFAULT_BARS);
    setLiveVolumePct(0);
  }, []);

  useEffect(() => {
    return () => {
      cleanupAudioAnalyser();
      if (compareAudioRef.current) {
        compareAudioRef.current.pause();
        compareAudioRef.current = null;
      }
    };
  }, [cleanupAudioAnalyser]);

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const resetCurrentAttempt = useCallback(() => {
    setResult(null);
    setErrorMsg(null);
    setRecognizedText("");
    setAcousticStats(null);
    setComparing(false);
    if (compareAudioRef.current) {
      compareAudioRef.current.pause();
      compareAudioRef.current = null;
    }
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
  }, [audioUrl]);

  const switchTargetType = (nextType: "word" | "sentence") => {
    setTargetType(nextType);
    resetCurrentAttempt();
  };

  const handleSelectWord = (word: VocabWord) => {
    onSelectWord(word);
    resetCurrentAttempt();
  };

  const targetZh =
    targetType === "word" ? selectedWord.hanzi : selectedWord.example.zh;
  const targetPinyin =
    targetType === "word" ? selectedWord.pinyin : selectedWord.example.pinyin;
  const targetMeaning =
    targetType === "word" ? selectedWord.meaning : selectedWord.example.vi;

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

  const submitAudioForGrading = async (
    audioBlob: Blob | null,
    spokenTranscript: string,
    stats: AcousticStats | null,
  ) => {
    // Voice-activity check on real microphone recordings
    if (audioBlob && stats) {
      const hasSpeechSignal =
        stats.peakRms >= 0.014 ||
        stats.voicedRatio >= 0.06 ||
        spokenTranscript.trim().length > 0;

      if (stats.durationMs < 320 || !hasSpeechSignal) {
        setErrorMsg(
          "Chưa phát hiện thấy giọng đọc rõ ràng trong bản thu vừa rồi (âm lượng quá nhỏ hoặc thời lượng quá ngắn). Hãy đưa micro lại gần và đọc to rõ các thanh điệu nhé!",
        );
        return;
      }
    }

    setAnalyzing(true);
    try {
      const base64Audio = audioBlob ? await blobToBase64(audioBlob) : "";
      const res = await fetch("/api/ai/grade-speech", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customApiKey ? { "x-gemini-api-key": customApiKey } : {}),
        },
        body: JSON.stringify({
          targetZh,
          targetPinyin,
          targetMeaning,
          hskLevel: selectedWord.hskLevel,
          audioBase64: base64Audio,
          mimeType: audioBlob?.type || "audio/webm",
          clientTranscript: spokenTranscript,
          acousticStats: stats ?? undefined,
        }),
      });

      const data = (await res.json()) as PronunciationResult & {
        error?: string;
      };

      if (!res.ok || data.error) {
        setErrorMsg(data.error ?? "Không thể chấm điểm lúc này.");
        return;
      }

      setResult(data);
      if (audioBlob && data.mode === "gemini-ai") {
        savePronunciationScore(selectedWord.id, data.overallScore);
      }
    } catch {
      setErrorMsg("Lỗi kết nối máy chủ khi gửi bản thu âm.");
    } finally {
      setAnalyzing(false);
    }
  };

  const startRecording = async () => {
    setErrorMsg(null);
    setResult(null);
    setRecognizedText("");
    setAcousticStats(null);
    transcriptDraftRef.current = "";
    peakRmsRef.current = 0;
    voicedFramesRef.current = 0;
    totalFramesRef.current = 0;
    audioElapsedSecRef.current = 0;

    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];

      // Setup Web Audio API AnalyserNode for live waveform & voice-activity detection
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
        analyser.smoothingTimeConstant = 0.78;
        source.connect(analyser);

        const freqData = new Uint8Array(analyser.frequencyBinCount);
        const timeData = new Uint8Array(analyser.fftSize);

        const updateMeter = () => {
          analyser.getByteFrequencyData(freqData);
          analyser.getByteTimeDomainData(timeData);
          audioElapsedSecRef.current = ctx.currentTime;

          let sumSquares = 0;
          for (let i = 0; i < timeData.length; i++) {
            const centered = (timeData[i] - 128) / 128;
            sumSquares += centered * centered;
          }
          const rms = Math.sqrt(sumSquares / timeData.length);
          totalFramesRef.current += 1;
          if (rms > peakRmsRef.current) {
            peakRmsRef.current = rms;
          }
          if (rms > 0.018) {
            voicedFramesRef.current += 1;
          }

          const bars: number[] = [];
          for (let b = 0; b < 16; b++) {
            const val = freqData[b % freqData.length] ?? 0;
            bars.push(Math.max(12, Math.min(100, Math.round((val / 255) * 100))));
          }
          setWaveBars(bars);
          setLiveVolumePct(Math.min(100, Math.round(rms * 320)));

          rafRef.current = window.requestAnimationFrame(updateMeter);
        };

        rafRef.current = window.requestAnimationFrame(updateMeter);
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

      recorder.onstop = async () => {
        const durationMs = Math.max(
          100,
          Math.round(audioElapsedSecRef.current * 1000),
          totalFramesRef.current * 17,
        );
        const stats: AcousticStats = {
          durationMs,
          peakRms: Number(peakRmsRef.current.toFixed(4)),
          voicedRatio: Number(
            (
              voicedFramesRef.current / Math.max(1, totalFramesRef.current)
            ).toFixed(3),
          ),
        };
        setAcousticStats(stats);
        cleanupAudioAnalyser();
        stream.getTracks().forEach((t) => t.stop());

        const audioBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        await submitAudioForGrading(audioBlob, transcriptDraftRef.current, stats);
      };

      // Optional browser SpeechRecognition for live Mandarin transcript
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
          rec.onresult = (event: SpeechRecognitionEventLike) => {
            let text = "";
            for (let i = 0; i < event.results.length; i++) {
              text += event.results[i][0].transcript;
            }
            transcriptDraftRef.current = text;
            setRecognizedText(text);
          };
          rec.start();
          speechRecRef.current = rec;
        } catch {
          // Ignore browser SR limitations
        }
      }

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      cleanupAudioAnalyser();
      setErrorMsg(
        "Không mở được Microphone trên thiết bị. Bạn vẫn có thể nhập câu tiếng Trung hoặc Pinyin bên dưới để AI chấm điểm ngay!",
      );
    }
  };

  const stopRecording = () => {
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

  const playSideBySideComparison = async () => {
    if (!audioUrl || comparing) return;
    setComparing(true);
    try {
      if (compareAudioRef.current) {
        compareAudioRef.current.pause();
      }
      const nativeAudio = new Audio(
        `/api/tts?text=${encodeURIComponent(targetZh)}&speed=1`,
      );
      compareAudioRef.current = nativeAudio;

      await new Promise<void>((resolve) => {
        nativeAudio.onended = () => resolve();
        nativeAudio.onerror = () => resolve();
        void nativeAudio.play().catch(() => resolve());
      });

      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, 280);
      });

      const userAudio = new Audio(audioUrl);
      compareAudioRef.current = userAudio;
      await new Promise<void>((resolve) => {
        userAudio.onended = () => resolve();
        userAudio.onerror = () => resolve();
        void userAudio.play().catch(() => resolve());
      });
    } finally {
      setComparing(false);
    }
  };

  const bestScore = progress.pronunciationScores[selectedWord.id];

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      {/* Word Picker Sidebar */}
      <div className="surface-card max-h-[560px] overflow-y-auto rounded-2xl p-3">
        <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
          Chọn mục tiêu luyện nói
        </div>
        <div className="space-y-1">
          {words.map((w) => {
            const active = w.id === selectedWord.id;
            const score = progress.pronunciationScores[w.id];
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => handleSelectWord(w)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                  active
                    ? "bg-[var(--vermilion-soft)] text-[var(--vermilion)] font-semibold"
                    : "hover:bg-[var(--bg-muted)]"
                }`}
              >
                <span>
                  <span className="font-hanzi text-base mr-2">{w.hanzi}</span>
                  <span className="text-xs text-[var(--fg-muted)]">{w.pinyin}</span>
                </span>
                {score !== undefined && (
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    {score}đ
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Speech Studio */}
      <div className="surface-card rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] p-1 text-xs">
            <button
              type="button"
              onClick={() => switchTargetType("word")}
              className={`rounded-full px-3.5 py-1 font-medium transition ${
                targetType === "word"
                  ? "bg-[var(--vermilion)] text-white"
                  : "text-[var(--fg-muted)]"
              }`}
            >
              Luyện từ đơn
            </button>
            <button
              type="button"
              onClick={() => switchTargetType("sentence")}
              className={`rounded-full px-3.5 py-1 font-medium transition ${
                targetType === "sentence"
                  ? "bg-[var(--vermilion)] text-white"
                  : "text-[var(--fg-muted)]"
              }`}
            >
              Luyện cả câu ví dụ
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[var(--jade)]/30 bg-[var(--jade-soft)] px-3 py-1 text-[11px] font-medium text-[var(--jade)]">
              Chấm thanh điệu từ bản thu cần khóa Gemini
            </span>
            {bestScore !== undefined && (
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                Điểm cao nhất: {bestScore}/100
              </span>
            )}
          </div>
        </div>

        <AiDataNotice />

        {/* Target Display */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-6 text-center">
          <div className="font-hanzi text-4xl sm:text-5xl font-medium text-[var(--fg)]">
            {targetZh}
          </div>
          <div className="mt-2 text-lg font-medium text-[var(--vermilion)]">
            {targetPinyin}
          </div>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">{targetMeaning}</p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <AudioButton text={targetZh} speed={1} label="Nghe mẫu 1.0x" />
            <AudioButton text={targetZh} speed={0.7} label="Nghe chậm 0.7x" />
          </div>
        </div>

        {/* Microphone Action + Live Web Audio Waveform */}
        <div className="flex flex-col items-center gap-4">
          {!recording ? (
            <button
              type="button"
              disabled={analyzing}
              onClick={() => void startRecording()}
              className="inline-flex items-center gap-2.5 rounded-full bg-[var(--vermilion)] px-7 py-3.5 text-sm font-semibold text-white shadow-md transition hover:scale-[1.02] disabled:opacity-50"
            >
              <span>🎙</span>
              <span>
                {analyzing
                  ? "AI đang phân tích sóng âm & thanh điệu..."
                  : "Bấm để thu âm giọng đọc"}
              </span>
            </button>
          ) : (
            <div className="flex w-full max-w-md flex-col items-center gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/5 p-4">
              <div className="flex h-12 w-full items-end justify-center gap-1.5 px-4">
                {waveBars.map((heightPct, idx) => (
                  <span
                    key={idx}
                    style={{ height: `${heightPct}%` }}
                    className="w-2 rounded-full bg-[var(--vermilion)] transition-all duration-75"
                  />
                ))}
              </div>
              <div className="flex w-full items-center justify-between text-[11px] text-[var(--fg-muted)]">
                <span>
                  Độ nhạy giọng nói:{" "}
                  <strong className="text-[var(--fg)]">{liveVolumePct}%</strong>
                </span>
                {recognizedText && (
                  <span className="font-hanzi text-xs text-[var(--vermilion)]">
                    Đang nghe: {recognizedText}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-2.5 text-xs font-semibold text-white shadow-sm"
              >
                <span>⏹</span>
                <span>Dừng thu & Chấm điểm ngay</span>
              </button>
            </div>
          )}

          {/* Side-by-side Target Audio vs Recorded Audio Comparison */}
          {audioUrl && (
            <div className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                  Đối chiếu âm thanh trực quan
                </span>
                <button
                  type="button"
                  disabled={comparing}
                  onClick={() => void playSideBySideComparison()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--vermilion)] bg-[var(--vermilion-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--vermilion)] transition hover:opacity-90 disabled:opacity-50"
                >
                  <span>{comparing ? "🔊 Đang phát lần lượt..." : "🔁 Nghe nối tiếp: Mẫu → Bạn"}</span>
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--fg)]">
                      1. Giọng chuẩn bản xứ
                    </span>
                    <span className="text-[11px] text-[var(--jade)]">Chuẩn Bắc Kinh</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <AudioButton text={targetZh} speed={1} compact label="Mẫu 1.0x" />
                    <AudioButton text={targetZh} speed={0.7} compact label="Mẫu 0.7x" />
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--fg)]">
                      2. Bản thu của bạn
                    </span>
                    {acousticStats && (
                      <span className="text-[11px] text-[var(--fg-muted)]">
                        {(acousticStats.durationMs / 1000).toFixed(1)}s · Rõ âm{" "}
                        {Math.min(100, Math.round(acousticStats.peakRms * 320))}%
                      </span>
                    )}
                  </div>
                  <audio controls src={audioUrl} className="h-8 w-full" />
                </div>
              </div>
            </div>
          )}

          {/* Hybrid Text / Pinyin Input for Quiet Environments */}
          <div className="mt-1 flex w-full max-w-md items-center gap-2">
            <input
              type="text"
              value={recognizedText}
              onChange={(e) => setRecognizedText(e.target.value)}
              placeholder="Hoặc gõ chữ Hán / Pinyin bạn đọc để kiểm tra nhanh..."
              className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs outline-none focus:border-[var(--vermilion)]"
            />
            <button
              type="button"
              disabled={analyzing || !recognizedText.trim()}
              onClick={() =>
                void submitAudioForGrading(null, recognizedText, null)
              }
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium transition hover:border-[var(--vermilion)] disabled:opacity-40"
            >
              Chấm ngay
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200">
            {errorMsg}
          </div>
        )}

        {/* Structured Grading Report */}
        {result && (
          <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 animate-fade-up">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--jade)]">
                  {result.mode === "text-check"
                    ? "Đối chiếu chữ / Pinyin (không chấm giọng)"
                    : "Đánh giá phát âm & Thanh điệu AI"}
                </span>
                <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                  Âm nhận diện:{" "}
                  <strong className="font-hanzi text-sm text-[var(--fg)]">
                    {result.transcript || targetZh}
                  </strong>
                </p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-bold text-[var(--vermilion)]">
                  {result.overallScore}
                </span>
                <span className="text-xs text-[var(--fg-muted)]"> / 100</span>
              </div>
            </div>

            <div className={`grid gap-3 ${result.mode === "text-check" ? "grid-cols-1" : "grid-cols-3"}`}>
              {(result.mode === "text-check"
                ? [{ label: "Độ khớp văn bản (không phải điểm phát âm)", score: result.overallScore }]
                : [
                    { label: "Thanh điệu (1–4)", score: result.toneScore },
                    { label: "Thanh mẫu & Vận mẫu", score: result.pronunciationScore },
                    { label: "Độ trôi chảy", score: result.fluencyScore },
                  ]
              ).map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 text-center"
                >
                  <span className="block text-[11px] text-[var(--fg-muted)]">
                    {metric.label}
                  </span>
                  <span className="mt-1 block text-lg font-bold text-[var(--fg)]">
                    {metric.score}%
                  </span>
                </div>
              ))}
            </div>

            {result.mode === "text-check" && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-[var(--fg)]">
                Đây là đối chiếu văn bản, không đo được cách anh phát âm hoặc thanh điệu. Điểm này không được lưu vào hồ sơ luyện nói.
              </div>
            )}

            {result.syllableNotes.length > 0 && (
              <ul className="space-y-1 text-xs text-[var(--fg-muted)]">
                {result.syllableNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[var(--vermilion)]">•</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="rounded-xl bg-[var(--jade-soft)] p-3.5 text-xs leading-relaxed text-[var(--fg)]">
              <strong>Hướng dẫn chỉnh khẩu hình & thanh điệu:</strong>{" "}
              {result.suggestion.replace(/Thêm GEMINI_API_KEY.*$/i, "").trim() ||
                result.suggestion}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
