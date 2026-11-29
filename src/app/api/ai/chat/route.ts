import { NextResponse } from "next/server";
import {
  DEFAULT_GEMINI_MODEL,
  createGeminiClient,
  resolveGeminiApiKey,
} from "@/lib/gemini";

interface ChatRequestBody {
  question?: string;
  hskLevel?: number;
  lessonTitle?: string;
  lessonWords?: {
    hanzi: string;
    pinyin: string;
    hanViet: string;
    meaning: string;
    pos: string;
    exampleZh: string;
  }[];
  grammarPoints?: {
    title: string;
    pattern: string;
    explanation: string;
    exampleZh: string;
    examplePinyin: string;
    exampleVi: string;
  }[];
}

function buildLocalTutorAnswer(body: ChatRequestBody): string {
  const q = (body.question ?? "").toLowerCase();
  const words = body.lessonWords ?? [];
  const grammars = body.grammarPoints ?? [];

  if (q.includes("不") && q.includes("没")) {
    return [
      "### Phân biệt nhanh 不 (bù) và 没 (méi)",
      "1. **不 (bù):** Phủ định ý muốn chủ quan, thói quen ở hiện tại/tương lai hoặc đi trước **tính từ** và động từ **是**.",
      "   - Ví dụ: 我今天**不**忙 (*Wǒ jīntiān bù máng* — Hôm nay tôi không bận).",
      "2. **没 (méi):** Phủ định hành động **chưa xảy ra trong quá khứ** hoặc phủ định sự sở hữu đi với **有 (没有)**.",
      "   - Ví dụ: 昨天我**没**去学校 (*Zuótiān wǒ méi qù xuéxiào* — Hôm qua tôi đã không đến trường).",
    ].join("\n");
  }

  // Check if user asked about a specific word in the lesson
  const matchedWord = words.find(
    (w) =>
      (body.question ?? "").includes(w.hanzi) ||
      q.includes(w.pinyin.toLowerCase()) ||
      q.includes(w.meaning.toLowerCase()),
  );

  if (matchedWord) {
    return [
      `### Phân tích từ vựng: ${matchedWord.hanzi} (${matchedWord.pinyin})`,
      `- **Âm Hán Việt:** ${matchedWord.hanViet.toUpperCase()} · **Từ loại:** ${matchedWord.pos}`,
      `- **Nghĩa cốt lõi:** ${matchedWord.meaning}`,
      `- **Câu ứng dụng chuẩn:** ${matchedWord.exampleZh}`,
      `- **Gợi ý ghi nhớ:** Hãy đọc to cả cụm câu ví dụ 3 lần ở tốc độ \`0.7x\` để quen vị trí ngữ pháp của **${matchedWord.hanzi}**, sau đó chuyển qua tab **Luyện chữ** tô đủ các nét theo bộ thủ.`,
      "",
      "*(Mẹo: Bạn có thể bấm nút `⚙ AI & Sao lưu` trên thanh đầu trang để nhập `GEMINI_API_KEY` nhằm mở khóa đối thoại AI không giới hạn).* ",
    ].join("\n");
  }

  if (grammars.length > 0 && (q.includes("ngữ pháp") || q.includes("cấu trúc") || q.includes("ví dụ"))) {
    const g = grammars[0];
    return [
      `### Trọng tâm ngữ pháp: ${g.title}`,
      `- **Công thức:** \`${g.pattern}\``,
      `- **Giải thích:** ${g.explanation}`,
      `- **Ví dụ mẫu:** ${g.exampleZh} (*${g.examplePinyin}*) — ${g.exampleVi}`,
    ].join("\n");
  }

  const sampleList = words
    .slice(0, 4)
    .map((w) => `- **${w.hanzi}** (*${w.pinyin}*, Hán Việt: *${w.hanViet}*): ${w.meaning} → ${w.exampleZh}`)
    .join("\n");

  return [
    `### Hướng dẫn bài "${body.lessonTitle ?? `HSK ${body.hskLevel ?? 1}`}"`,
    "Dưới đây là các từ hạt nhân và cách ghép câu tự nhiên trong bài:",
    sampleList,
    grammars[0]
      ? `\n**Điểm ngữ pháp cần nhớ:** \`${grammars[0].pattern}\` — ${grammars[0].explanation}`
      : "",
    "\n*(Cấu hình thêm `GEMINI_API_KEY` ở mục `⚙ AI & Sao lưu` để hỏi đáp tự do mọi tình huống với mô hình Gemini AI).* ",
  ]
    .filter(Boolean)
    .join("\n");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequestBody;
    if (!body.question?.trim()) {
      return NextResponse.json(
        { error: "Vui lòng nhập câu hỏi." },
        { status: 400 },
      );
    }

    const apiKey = resolveGeminiApiKey(request);
    if (!apiKey) {
      return NextResponse.json({
        answer: buildLocalTutorAnswer(body),
        mode: "local-tutor",
      });
    }

    try {
      const ai = createGeminiClient(apiKey);
      const vocabContext = (body.lessonWords ?? [])
        .map((w) => `${w.hanzi} (${w.pinyin} - ${w.hanViet}): ${w.meaning}`)
        .join("; ");

      const systemInstruction = [
        "Bạn là giáo viên dạy tiếng Trung HSK tận tâm dành cho người Việt.",
        `Người học đang ở cấp độ HSK ${body.hskLevel ?? 1}, bài "${body.lessonTitle ?? ""}".`,
        `Từ vựng trong bài: ${vocabContext}.`,
        "Hãy giải thích ngắn gọn, súc tích, dễ hiểu bằng tiếng Việt; mọi ví dụ tiếng Trung đều kèm Pinyin có dấu thanh điệu và nghĩa tiếng Việt.",
      ].join(" ");

      const interaction = await ai.interactions.create({
        model: DEFAULT_GEMINI_MODEL,
        system_instruction: systemInstruction,
        input: body.question.trim(),
      });

      const answer = interaction.output_text?.trim();
      if (answer) {
        return NextResponse.json({
          answer,
          mode: "gemini-ai",
        });
      }
    } catch {
      // Fall back gracefully to local tutor if API key is invalid or quota reached
    }

    return NextResponse.json({
      answer: buildLocalTutorAnswer(body),
      mode: "local-tutor",
    });
  } catch {
    return NextResponse.json(
      { error: "Không xử lý được yêu cầu hỏi đáp." },
      { status: 500 },
    );
  }
}
