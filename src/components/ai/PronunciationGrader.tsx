"use client";

import { useEffect, useRef, useState } from "react";
import type { VocabWord } from "@/data/hsk";
import { useProgress } from "@/components/providers/ProgressProvider";
import { AudioButton } from "@/components/audio/AudioButton";

interface PronunciationResult {
  overallScore: number;
  toneScore: number;
  pronunciationScore: number;
  fluencyScore: number;
  transcript: string;
  syllableNotes: string[];
  suggestion: string;
  mode: "gemini-ai" | "local-coach";
}

interface PronunciationGraderProps {
  words: VocabWord[];
  selectedWord: VocabWord;
  onSelectWord: (word: VocabWord) => void;
}

export function PronunciationGrader({
  words,
  selectedWord,
  onSelectWord,
}: PronunciationGraderProps) {
  const { customApiKey, savePronunciationScore, progress } = useProgress();
  const [targetType, setTargetType] = useState<"word" | "sentence">("word");
  const [recording, setRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [recognizedText, setRecognizedText] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);
  const transcriptDraftRef = useRef<string>("");

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const switchTargetType = (nextType: "word" | "sentence") => {
    setTargetType(nextType);
    setResult(null);
    setErrorMsg(null);
    setRecognizedText("");
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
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

  const startRecording = async () => {
    setErrorMsg(null);
    setResult(null);
    setRecognizedText("");
    transcriptDraftRef.current = "";

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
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
        stream.getTracks().forEach((t) => t.stop());
        const audioBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        await submitAudioForGrading(audioBlob, transcriptDraftRef.current);
      };

      // Optional browser SpeechRecognition for instant transcript feedback
      const SpeechRecCtor =
        (window as unknown as Record<string, unknown>).SpeechRecognition ??
        (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
      if (typeof SpeechRecCtor === "function") {
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const rec = new (SpeechRecCtor as any)();
          rec.lang = "zh-CN";
          rec.interimResults = true;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          rec.onresult = (event: any) => {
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
      setErrorMsg(
        "Không mở được Microphone trên thiết bị. Bạn vẫn có thể gõ nội dung đọc thử bên dưới để AI chấm thanh điệu & cách phát âm!",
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

  const submitAudioForGrading = async (
    audioBlob: Blob | null,
    spokenTranscript: string,
  ) => {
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
      savePronunciationScore(selectedWord.id, data.overallScore);
    } catch {
      setErrorMsg("Lỗi kết nối máy chủ khi gửi bản thu âm.");
    } finally {
      setAnalyzing(false);
    }
  };

  const bestScore = progress.pronunciationScores[selectedWord.id];

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      {/* Word Picker Sidebar */}
      <div className="surface-card max-h-[520px] overflow-y-auto rounded-2xl p-3">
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
                onClick={() => onSelectWord(w)}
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

          {bestScore !== undefined && (
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Điểm cao nhất: {bestScore}/100
            </span>
          )}
        </div>

        {/* Target Display */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-6 text-center">
          <div className="font-hanzi text-4xl sm:text-5xl font-medium text-[var(--fg)]">
            {targetZh}
          </div>
          <div className="mt-2 text-lg font-medium text-[var(--vermilion)]">
            {targetPinyin}
          </div>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">{targetMeaning}</p>

          <div className="mt-4 flex items-center justify-center gap-2.5">
            <AudioButton text={targetZh} speed={1} label="Nghe mẫu 1.0x" />
            <AudioButton text={targetZh} speed={0.7} label="Nghe mẫu 0.7x" />
          </div>
        </div>

        {/* Microphone Action */}
        <div className="flex flex-col items-center gap-3">
          {!recording ? (
            <button
              type="button"
              disabled={analyzing}
              onClick={startRecording}
              className="inline-flex items-center gap-2.5 rounded-full bg-[var(--vermilion)] px-7 py-3.5 text-sm font-semibold text-white shadow-md transition hover:scale-[1.02] disabled:opacity-50"
            >
              <span>🎙</span>
              <span>{analyzing ? "AI đang phân tích thanh điệu..." : "Bấm để thu âm giọng đọc"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-2.5 rounded-full bg-rose-600 px-7 py-3.5 text-sm font-semibold text-white shadow-md animate-pulse"
            >
              <span>⏹</span>
              <span>Đang thu âm... Bấm để dừng & Chấm điểm</span>
            </button>
          )}

          {audioUrl && (
            <audio controls src={audioUrl} className="mt-1 h-9 max-w-xs" />
          )}

          {/* Fallback / Simulator Input when user is in quiet environment or without mic */}
          <div className="mt-2 flex w-full max-w-md items-center gap-2">
            <input
              type="text"
              value={recognizedText}
              onChange={(e) => setRecognizedText(e.target.value)}
              placeholder="Hoặc nhập chữ Hán/Pinyin bạn vừa đọc để kiểm thử chấm điểm..."
              className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs outline-none focus:border-[var(--vermilion)]"
            />
            <button
              type="button"
              disabled={analyzing || !recognizedText.trim()}
              onClick={() => void submitAudioForGrading(null, recognizedText)}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium transition hover:border-[var(--vermilion)] disabled:opacity-40"
            >
              Chấm thử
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
                  Kết quả đánh giá phát âm ({result.mode === "gemini-ai" ? "Gemini Multimodal AI" : "Chế độ Huấn luyện Thanh điệu"})
                </span>
                <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                  Nhận diện âm thanh:{" "}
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

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Thanh điệu (1–4)", score: result.toneScore },
                { label: "Thanh mẫu & Vận mẫu", score: result.pronunciationScore },
                { label: "Độ trôi chảy", score: result.fluencyScore },
              ].map((metric) => (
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
              <strong>Hướng dẫn chỉnh khẩu hình & thanh điệu:</strong> {result.suggestion}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
