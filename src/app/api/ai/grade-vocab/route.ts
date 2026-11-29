import { NextResponse } from "next/server";
import { ALL_WORDS } from "@/data/hsk";
import {
  DEFAULT_GEMINI_MODEL,
  analyzeChineseSentenceGrammar,
  chineseToPinyin,
  createGeminiClient,
  glossChineseToVi,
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

function evaluateChineseSentence(body: GradeVocabBody) {
  const word = body.word!;
  const raw = (body.sentence ?? "").trim();
  const fullWordMeta = ALL_WORDS.find((w) => w.hanzi === word.hanzi);
  const exampleSentence = word.exampleZh || fullWordMeta?.example.zh || `我很喜欢${word.hanzi}。`;
  const examplePinyin = fullWordMeta?.example.pinyin || chineseToPinyin(exampleSentence);
  const exampleVi = fullWordMeta?.example.vi || glossChineseToVi(exampleSentence);

  const hanziChars = raw.match(/[\u4e00-\u9fff]/g) ?? [];
  const containsTarget = raw.includes(word.hanzi);

  if (hanziChars.length === 0) {
    return {
      score: 30,
      isCorrectUsage: false,
      correctedSentence: exampleSentence,
      correctedPinyin: examplePinyin,
      vietnameseMeaning: exampleVi,
      feedback: `Câu bạn nhập chưa có chữ Hán. Hãy viết một câu tiếng Trung hoàn chỉnh có chứa từ mục tiêu «${word.hanzi}» (${word.pinyin} — ${word.meaning}) nhé!`,
      grammarTip: `Từ loại của «${word.hanzi}» là ${word.pos}. Bạn có thể dựa theo khung câu mẫu để biến đổi chủ ngữ hoặc trạng ngữ.`,
      mode: "local-checker" as const,
    };
  }

  if (!containsTarget) {
    const diag = analyzeChineseSentenceGrammar(raw);
    return {
      score: 52,
      isCorrectUsage: false,
      correctedSentence: exampleSentence,
      correctedPinyin: examplePinyin,
      vietnameseMeaning: exampleVi,
      feedback: `Câu «${diag.correctedZh}» của bạn có chữ Hán nhưng chưa sử dụng từ bắt buộc «${word.hanzi}» (${word.meaning}). Hãy lồng từ «${word.hanzi}» vào câu nhé!`,
      grammarTip: diag.issues[0] ?? `Tham khảo cách đặt từ «${word.hanzi}» (${word.pos}) trong câu mẫu: ${exampleSentence}`,
      mode: "local-checker" as const,
    };
  }

  // Check if user only typed the bare target word without forming a clause
  const strippedPunct = raw.replace(/[，。！？、,.!?'"“”\s]/g, "");
  if (strippedPunct === word.hanzi || hanziChars.length <= word.hanzi.length + 1) {
    return {
      score: 62,
      isCorrectUsage: false,
      correctedSentence: exampleSentence,
      correctedPinyin: examplePinyin,
      vietnameseMeaning: exampleVi,
      feedback: `Bạn mới chỉ viết cụm ngắn chứa «${word.hanzi}» chứ chưa tạo thành câu có đầy đủ Chủ ngữ – Vị ngữ. Hãy mở rộng thêm thông tin nhé!`,
      grammarTip: `Gợi ý mở rộng câu với «${word.hanzi}» (${word.pos}): thêm chủ ngữ (我 / 我们 / 大家) + thời gian + động từ/vị ngữ.`,
      mode: "local-checker" as const,
    };
  }

  const grammarDiag = analyzeChineseSentenceGrammar(raw);
  const hasOriginalEndingPunct = /[。！？!?]$/.test(raw);
  const extraClauseBonus =
    hanziChars.length >= word.hanzi.length + 6
      ? 18
      : hanziChars.length >= word.hanzi.length + 3
        ? 12
        : 6;
  const connectorBonus = /(因为|所以|虽然|但是|不仅|而且|如果|就|已经|正在|比|把)/.test(raw)
    ? 5
    : 0;
  const punctBonus = hasOriginalEndingPunct ? 4 : 0;
  const rawScore = 74 + extraClauseBonus + connectorBonus + punctBonus - grammarDiag.penalty;
  const score = Math.min(98, Math.max(55, rawScore));

  const correctedPinyin = chineseToPinyin(grammarDiag.correctedZh);
  const vietnameseMeaning =
    grammarDiag.correctedZh === exampleSentence
      ? exampleVi
      : glossChineseToVi(grammarDiag.correctedZh);

  const feedback =
    grammarDiag.issues.length > 0
      ? `Bạn đã vận dụng từ «${word.hanzi}», tuy nhiên cần lưu ý chỉnh nhẹ ngữ pháp: ${grammarDiag.issues.join(" ")}`
      : hanziChars.length >= word.hanzi.length + 5
        ? `Rất tốt! Câu «${grammarDiag.correctedZh}» dùng từ «${word.hanzi}» (${word.pinyin}) tự nhiên, đúng ngữ pháp HSK ${word.hskLevel} và giàu ngữ cảnh.`
        : `Chính xác! Bạn đã đặt câu đúng ngữ pháp với «${word.hanzi}». Có thể thêm trạng ngữ thời gian hoặc liên từ (因为…所以…) để đạt điểm tối đa ở bài thi viết HSK!`;

  return {
    score,
    isCorrectUsage: grammarDiag.penalty < 20,
    correctedSentence: grammarDiag.correctedZh,
    correctedPinyin,
    vietnameseMeaning,
    feedback,
    grammarTip: grammarDiag.grammarTip,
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
      return NextResponse.json(evaluateChineseSentence(body));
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
      // Fallback cleanly to built-in grammar & vocabulary grader
    }

    return NextResponse.json(evaluateChineseSentence(body));
  } catch {
    return NextResponse.json(
      { error: "Không thể chấm điểm câu lúc này." },
      { status: 500 },
    );
  }
}
