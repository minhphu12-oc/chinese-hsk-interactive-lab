"use client";

import React, { useState } from "react";
import type { HskLesson } from "@/data/hsk";
import { useProgress } from "@/components/providers/ProgressProvider";
import { AiDataNotice } from "@/components/ai/AiDataNotice";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  mode?: "gemini-ai" | "local-tutor";
}

function renderInlineFormatted(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-[var(--fg)]">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 font-mono text-xs text-[var(--vermilion)]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith("*") && tok.endsWith("*") && tok.length > 2) {
      return (
        <em key={i} className="italic">
          {tok.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

function FormattedBubble({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={idx} className="text-sm font-bold text-[var(--vermilion)]">
              {renderInlineFormatted(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith("- ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-[var(--vermilion)]">•</span>
              <span>{renderInlineFormatted(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineFormatted(line)}</p>;
      })}
    </div>
  );
}

export function AiTutorPanel({ lesson }: { lesson: HskLesson }) {
  const { customApiKey } = useProgress();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: `Chào bạn! Mình là Trợ giảng AI của bài **${lesson.title}** (HSK ${lesson.hskLevel}). Bạn muốn giải thích kỹ hơn từ vựng nào, phân biệt cặp từ đồng nghĩa hay kiểm tra cấu trúc ngữ pháp trong bài?`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const quickPrompts = [
    `Phân biệt cách dùng các từ trọng tâm trong bài "${lesson.title}"`,
    `Giải thích dễ hiểu điểm ngữ pháp "${lesson.grammarPoints[0]?.title ?? "cơ bản"}" kèm 2 ví dụ`,
    `Tạo đoạn hội thoại ngắn 4 câu sử dụng từ ${lesson.words.slice(0, 3).map((w) => w.hanzi).join("、")}`,
    `Mẹo nhớ nhanh chữ Hán và bộ thủ của từ ${lesson.words[0]?.hanzi ?? "你好"}`,
  ];

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(customApiKey ? { "x-gemini-api-key": customApiKey } : {}),
        },
        body: JSON.stringify({
          question: trimmed,
          hskLevel: lesson.hskLevel,
          lessonTitle: lesson.title,
          lessonWords: lesson.words.slice(0, 15).map((w) => ({
            hanzi: w.hanzi,
            pinyin: w.pinyin,
            hanViet: w.hanViet,
            meaning: w.meaning,
            pos: w.pos,
            exampleZh: w.example.zh,
          })),
          grammarPoints: lesson.grammarPoints,
          history: nextMessages.slice(-6),
        }),
      });

      const data = (await res.json()) as {
        answer?: string;
        mode?: "gemini-ai" | "local-tutor";
      };

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.answer ??
            "Xin lỗi, trợ giảng chưa phản hồi được câu hỏi này. Bạn thử hỏi lại nhé!",
          mode: data.mode,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Không thể kết nối tới máy chủ AI. Vui lòng thử lại sau giây lát.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--vermilion)]">
            Trợ lý Hán Ngữ AI · HSK {lesson.hskLevel}
          </span>
          <h3 className="text-lg font-semibold">
            Hỏi đáp Ngữ pháp, Chiết tự & Cách dùng từ
          </h3>
        </div>
      </div>

      <AiDataNotice />

      {/* Quick Prompt Chips */}
      <div className="flex flex-wrap gap-2">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => void sendQuestion(prompt)}
            className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-left text-xs text-[var(--fg-muted)] transition hover:border-[var(--vermilion)] hover:text-[var(--fg)]"
          >
            ✦ {prompt}
          </button>
        ))}
      </div>

      {/* Conversation Feed */}
      <div className="max-h-[420px] space-y-3 overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-[var(--vermilion)] text-white"
                  : "border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg)]"
              }`}
            >
              {msg.role === "user" ? (
                msg.content
              ) : (
                <FormattedBubble content={msg.content} />
              )}
              {msg.mode && (
                <span className="mt-2 block text-[10px] opacity-65">
                  Nguồn: {msg.mode === "gemini-ai" ? "Gemini AI" : "Cơ sở tri thức HSK nội bộ"}
                </span>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-[var(--fg-muted)] animate-pulse">
            Trợ giảng AI đang biên soạn lời giải thích...
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendQuestion(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Hỏi bất kỳ điều gì: phân biệt 不 và 没, cách nhớ chữ 谢谢, đặt câu với 喜欢..."
          className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm outline-none focus:border-[var(--vermilion)]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-xl bg-[var(--vermilion)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-45"
        >
          Gửi câu hỏi
        </button>
      </form>
    </div>
  );
}
