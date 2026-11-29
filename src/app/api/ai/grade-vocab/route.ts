import { NextResponse } from "next/server";
import {
  DEFAULT_GEMINI_MODEL,
  createGeminiClient,
  resolveGeminiApiKey,
} from "@/lib/gemini";

interface GradeVocabBody {
  word?: {
    hanzi: string;
    pinyin: string;
    meaning: string;
    pos: string;
    hskLevel: number;
    exampleZh: string;
  };
  sentence?: string;
}

function localSentenceCheck(body: GradeVocabBody) {
  const word = body.word!;
  const raw = (body.sentence ?? "").trim();
  const containsTarget = raw.includes(word.hanzi);
  const hasChineseChars = /[\u4e00-\u9fff]/.test(raw);
  const hasEndingPunct = /[。！？!?]$/.test(raw);
  const corrected = hasEndingPunct ? raw : `${raw}。`;

  if (!hasChineseChars) {
    return {
      score: 35,
      isCorrectUsage: false,
      correctedSentence: word.exampleZh,
      correctedPinyin: word.pinyin,
      vietnameseMeaning: `Câu mẫu sử dụng «${word.hanzi}» (${word.meaning})`,
      feedback: `Câu bạn nhập chưa có chữ Hán. Hãy gõ câu tiếng Trung có chứa từ «${word.hanzi}» nhé!`,
      grammarTip: `Từ loại của «${word.hanzi}» là ${word.pos}.`,
      mode: "local-checker" as const,
    };
  }

  if (!containsTarget) {
    return {
      score: 55,
      isCorrectUsage: false,
      correctedSentence: word.exampleZh,
      correctedPinyin: word.pinyin,
      vietnameseMeaning: `Hãy đưa từ «${word.hanzi}» vào trong câu`,
      feedback: `Câu của bạn viết bằng chữ Hán nhưng chưa xuất hiện từ mục tiêu «${word.hanzi}» (${word.meaning}).`,
      grammarTip: `Tham khảo câu mẫu: ${word.exampleZh}`,
      mode: "local-checker" as const,
    };
  }

  const lengthBonus = raw.length >= word.hanzi.length + 3 ? 18 : 6;
  const punctBonus = hasEndingPunct ? 5 : 0;
  const score = Math.min(96, 72 + lengthBonus + punctBonus);

  return {
    score,
    isCorrectUsage: true,
    correctedSentence: corrected,
    correctedPinyin: `Có chứa «${word.hanzi}» (${word.pinyin})`,
    vietnameseMeaning: `Câu vận dụng từ «${word.hanzi}» (${word.meaning})`,
    feedback:
      raw.length >= word.hanzi.length + 3
        ? `Tuyệt vời! Bạn đã đặt câu hoàn chỉnh có sử dụng từ «${word.hanzi}». Câu đã được lưu vào Sổ tay cá nhân.`
        : `Bạn đã dùng từ «${word.hanzi}», hãy thử mở rộng thêm trạng ngữ chỉ thời gian hoặc địa điểm để câu phong phú hơn nhé!`,
    grammarTip: `Nhớ đặt dấu chấm tròn tiếng Trung «。» hoặc «？» ở cuối câu trần thuật/nghi vấn.`,
    mode: "local-checker" as const,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GradeVocabBody;
    if (!body.word?.hanzi || !body.sentence?.trim()) {
      return NextResponse.json(
        { error: "Thiếu từ vựng mục tiêu hoặc câu cần chấm." },
        { status: 400 },
      );
    }

    const apiKey = resolveGeminiApiKey(request);
    if (!apiKey) {
      return NextResponse.json(localSentenceCheck(body));
    }

    try {
      const ai = createGeminiClient(apiKey);
      const prompt = [
        `Người học tiếng Trung (HSK ${body.word.hskLevel}) vừa đặt câu với từ mục tiêu "${body.word.hanzi}" (${body.word.pinyin} — nghĩa: ${body.word.meaning}, từ loại: ${body.word.pos}).`,
        `Câu của người học: "${body.sentence.trim()}".`,
        "Hãy chấm điểm (0-100), kiểm tra trật tự từ, lượng từ, cách dùng từ và đưa ra câu chỉnh sửa tự nhiên nhất bằng tiếng Trung kèm Pinyin và nghĩa tiếng Việt.",
      ].join(" ");

      const response = await ai.interactions.create({
        model: DEFAULT_GEMINI_MODEL,
        input: prompt,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              score: { type: "number" },
              isCorrectUsage: { type: "boolean" },
              correctedSentence: { type: "string" },
              correctedPinyin: { type: "string" },
              vietnameseMeaning: { type: "string" },
              feedback: { type: "string" },
              grammarTip: { type: "string" },
            },
            required: [
              "score",
              "isCorrectUsage",
              "correctedSentence",
              "correctedPinyin",
              "vietnameseMeaning",
              "feedback",
              "grammarTip",
            ],
          },
        },
      });

      if (response.output_text) {
        const parsed = JSON.parse(response.output_text);
        return NextResponse.json({
          ...parsed,
          mode: "gemini-ai",
        });
      }
    } catch {
      // Fallback cleanly
    }

    return NextResponse.json(localSentenceCheck(body));
  } catch {
    return NextResponse.json(
      { error: "Không thể chấm điểm câu lúc này." },
      { status: 500 },
    );
  }
}
