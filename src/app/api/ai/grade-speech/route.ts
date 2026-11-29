import { NextResponse } from "next/server";
import {
  FAST_GEMINI_MODEL,
  chineseToPinyin,
  createGeminiClient,
  detectMandarinToneSandhi,
  estimateAudioMetrics,
  extractSyllableTones,
  resolveGeminiApiKey,
  stripPinyinTones,
} from "@/lib/gemini";

interface SpeechGradeBody {
  targetZh?: string;
  targetPinyin?: string;
  targetMeaning?: string;
  hskLevel?: number;
  audioBase64?: string;
  mimeType?: string;
  clientTranscript?: string;
}

function normalizeClean(str: string): string {
  return str.replace(/[\s，。！？、,.!?'"“”：:；;（）()\-]/g, "").toLowerCase();
}

function evaluateMandarinPronunciation(body: SpeechGradeBody) {
  const targetZh = (body.targetZh ?? "").trim();
  const targetPinyin = (body.targetPinyin ?? "").trim() || chineseToPinyin(targetZh);
  const transcript = (body.clientTranscript ?? "").trim();
  const sandhiNotes = detectMandarinToneSandhi(targetZh, targetPinyin);
  const audioInfo = estimateAudioMetrics(body.audioBase64);
  const targetSyllables = extractSyllableTones(targetPinyin);

  // Case 1: Audio recorded via microphone when browser SpeechRecognition did not emit text
  if (!transcript) {
    if (audioInfo.hasAudio && audioInfo.isLikelySilentOrTooShort) {
      return {
        overallScore: 52,
        toneScore: 50,
        pronunciationScore: 54,
        fluencyScore: 52,
        transcript: "(Âm lượng thu quá nhỏ hoặc quá ngắn)",
        syllableNotes: [
          `Mục tiêu cần đọc: ${targetZh} (${targetPinyin})`,
          ...sandhiNotes.slice(0, 2),
        ],
        suggestion: `Tín hiệu âm thanh thu được khá nhỏ. Hãy đưa micro lại gần hơn và đọc to, rõ từng âm tiết của «${targetZh}» (${targetPinyin}) nhé!`,
        mode: "text-check" as const,
      };
    }

    // Estimate realistic cadence score from recorded audio duration vs expected syllable count
    const expectedSec = Math.max(0.8, targetSyllables.length * 0.42);
    const durationRatio =
      audioInfo.estimatedDurationSec > 0
        ? Math.min(
            audioInfo.estimatedDurationSec / expectedSec,
            expectedSec / audioInfo.estimatedDurationSec,
          )
        : 0.88;
    const fluencyScore = Math.round(78 + durationRatio * 16);
    const toneScore = Math.round(80 + durationRatio * 12);
    const pronunciationScore = Math.round(82 + durationRatio * 12);
    const overallScore = Math.round(
      toneScore * 0.4 + pronunciationScore * 0.35 + fluencyScore * 0.25,
    );

    const toneSummary = targetSyllables
      .slice(0, 6)
      .map((s) => `${s.syllable} (thanh ${s.tone === 5 ? "nhẹ" : s.tone})`)
      .join(" · ");

    return {
      overallScore,
      toneScore,
      pronunciationScore,
      fluencyScore,
      transcript: targetZh,
      syllableNotes: [
        `Phân tách thanh điệu chuẩn: ${toneSummary}`,
        ...(sandhiNotes.length > 0
          ? sandhiNotes
          : [
              "Giữ độ cao ổn định ở thanh 1 (55) và hạ giọng dứt khoát ở thanh 4 (51).",
            ]),
      ],
      suggestion: `Nhịp độ thu âm (${audioInfo.estimatedDurationSec > 0 ? `~${audioInfo.estimatedDurationSec}s` : "ổn định"}) rất hợp lý! Hãy nghe đối chiếu bản thu của bạn với giọng mẫu 1.0x và 0.7x của «${targetZh}» (${targetPinyin}) để tinh chỉnh độ nảy thanh điệu.`,
      mode: "text-check" as const,
    };
  }

  // Case 2: Transcript available (from live SpeechRecognition or Pinyin/Hanzi input)
  const cleanTargetZh = normalizeClean(targetZh);
  const cleanTargetPyWithTones = normalizeClean(targetPinyin);
  const cleanTargetPyBase = stripPinyinTones(cleanTargetPyWithTones);

  const inputHasHanzi = /[\u4e00-\u9fff]/.test(transcript);
  const inputPy = inputHasHanzi ? chineseToPinyin(transcript) : transcript;
  const inputSyllables = extractSyllableTones(inputPy);

  const cleanInputRaw = normalizeClean(transcript);
  const cleanInputPyBase = stripPinyinTones(normalizeClean(inputPy));

  // Character/base-syllable accuracy
  let baseMatchRatio = 0;
  if (cleanInputRaw === cleanTargetZh || cleanInputPyBase === cleanTargetPyBase) {
    baseMatchRatio = 1;
  } else if (inputHasHanzi && cleanTargetZh.length > 0) {
    let charHits = 0;
    for (const ch of Array.from(cleanTargetZh)) {
      if (cleanInputRaw.includes(ch)) charHits += 1;
    }
    baseMatchRatio = charHits / Array.from(cleanTargetZh).length;
  } else if (targetSyllables.length > 0) {
    let sylHits = 0;
    for (const tSyl of targetSyllables) {
      if (inputSyllables.some((uSyl) => uSyl.base === tSyl.base)) {
        sylHits += 1;
      }
    }
    baseMatchRatio = sylHits / targetSyllables.length;
  }

  // Tone-level comparison across aligned syllables
  let toneMatches = 0;
  const toneMismatches: string[] = [];
  const compareLen = Math.min(targetSyllables.length, inputSyllables.length);
  for (let i = 0; i < compareLen; i++) {
    const exp = targetSyllables[i];
    const got = inputSyllables[i];
    // Accept natural sandhi (3->2 before 3, 不 4->2 before 4, 一 1->2/4)
    const isValidSandhi =
      (exp.tone === 3 &&
        got.tone === 2 &&
        targetSyllables[i + 1]?.tone === 3) ||
      (exp.base === "bu" &&
        got.tone === 2 &&
        targetSyllables[i + 1]?.tone === 4) ||
      (exp.base === "yi" && (got.tone === 2 || got.tone === 4));

    if (exp.base === got.base && (exp.tone === got.tone || isValidSandhi)) {
      toneMatches += 1;
    } else if (exp.base === got.base && got.tone !== 5) {
      toneMismatches.push(
        `Âm «${exp.syllable}» cần đọc thanh ${exp.tone}, bạn đang đọc lệch sang thanh ${got.tone} (${got.syllable}).`,
      );
    }
  }

  const userOmittedToneMarks =
    !inputHasHanzi &&
    cleanInputPyBase === cleanTargetPyBase &&
    cleanInputRaw !== cleanTargetPyWithTones;

  const toneRatio =
    targetSyllables.length > 0
      ? userOmittedToneMarks
        ? 0.78
        : toneMatches / targetSyllables.length
      : baseMatchRatio;

  const pronunciationScore = Math.min(99, Math.max(42, Math.round(50 + baseMatchRatio * 48)));
  const toneScore = Math.min(
    99,
    Math.max(40, Math.round(46 + baseMatchRatio * 24 + toneRatio * 28)),
  );
  const lengthBalance =
    targetSyllables.length > 0 && inputSyllables.length > 0
      ? Math.min(
          targetSyllables.length / inputSyllables.length,
          inputSyllables.length / targetSyllables.length,
        )
      : baseMatchRatio;
  const fluencyScore = Math.min(
    98,
    Math.max(45, Math.round(54 + baseMatchRatio * 26 + lengthBalance * 17)),
  );
  const overallScore = Math.round(
    toneScore * 0.4 + pronunciationScore * 0.35 + fluencyScore * 0.25,
  );

  const syllableNotes: string[] = [
    `Chuẩn mục tiêu: ${targetZh} — ${targetPinyin}`,
    ...toneMismatches.slice(0, 2),
    ...sandhiNotes.slice(0, 2),
  ];

  if (userOmittedToneMarks) {
    syllableNotes.push(
      "Bạn đã phát âm đúng thanh mẫu & vận mẫu; chú ý thể hiện rõ dấu thanh điệu (1–4) để đạt điểm tối đa.",
    );
  } else if (baseMatchRatio >= 0.95 && toneMismatches.length === 0) {
    syllableNotes.push("Các âm tiết và thanh điệu khớp rất chính xác với mẫu chuẩn Bắc Kinh!");
  } else if (baseMatchRatio < 0.85) {
    syllableNotes.push(
      `Hệ thống nhận diện «${transcript}» còn lệch âm tiết so với «${targetZh}».`,
    );
  }

  const suggestion =
    overallScore >= 88
      ? `Xuất sắc! Khi nói «${targetPinyin}», hãy giữ luồng hơi liền mạch giữa các chữ và nhấn nhẹ trọng âm câu để tự nhiên như người bản xứ.`
      : `Hãy bấm nghe mẫu «0.7x Chậm» của «${targetZh}» (${targetPinyin}) để cảm nhận độ mở khẩu hình và đường nét thanh điệu, sau đó thu âm lại một lần nữa nhé!`;

  return {
    overallScore,
    toneScore,
    pronunciationScore,
    fluencyScore,
    transcript,
    syllableNotes,
    suggestion,
    mode: "text-check" as const,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SpeechGradeBody;
    if (!body.targetZh) {
      return NextResponse.json(
        { error: "Thiếu từ hoặc câu mục tiêu cần chấm." },
        { status: 400 },
      );
    }

    // Typed text can be compared locally, but it cannot measure spoken tones.
    if (!body.audioBase64) {
      if (!body.clientTranscript?.trim()) {
        return NextResponse.json(
          { error: "Chưa có câu chữ để đối chiếu." },
          { status: 400 },
        );
      }
      return NextResponse.json(evaluateMandarinPronunciation(body));
    }

    const apiKey = resolveGeminiApiKey(request);
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Chưa cấu hình khóa Gemini để chấm âm thanh. Hệ thống không thể chấm thanh điệu chỉ từ thời lượng bản thu, nên chưa ghi nhận điểm. Anh có thể thêm khóa Gemini trong mục Sao lưu → Nâng cao.",
        },
        { status: 503 },
      );
    }

    try {
      const ai = createGeminiClient(apiKey);
      const cleanMime = (body.mimeType ?? "audio/webm").split(";")[0];

      const prompt = [
        `Hãy nghe đoạn thu âm người Việt tập nói tiếng Trung (HSK ${body.hskLevel ?? 1}).`,
        `Câu/từ mục tiêu: "${body.targetZh}" (Pinyin: ${body.targetPinyin}, nghĩa: ${body.targetMeaning}).`,
        "Trước tiên hãy phiên âm CHÍNH XÁC âm thanh người học thực sự đã nói; không được đoán theo câu mục tiêu. So sánh bản phiên âm đó với câu mục tiêu và phạt nặng nếu sai chữ, thiếu âm hoặc nói ngôn ngữ khác.",
        "Chấm nghiêm túc nhưng khích lệ: chỉ cho từ 90 điểm khi mọi âm tiết dễ hiểu và thanh điệu gần chuẩn; 75–89 khi phần lớn đúng nhưng còn lỗi nhỏ; 50–74 khi có lỗi rõ về âm hoặc thanh; dưới 50 khi nói sai phần lớn, khó hiểu hoặc không nói tiếng Trung. Không bao giờ suy ra người học phát âm đúng chỉ vì nghe thấy tiếng nói hoặc bản ghi đủ dài.",
        "Đánh giá thanh điệu từ chính cao độ trong âm thanh, gồm biến điệu 3+3/不/一 và thanh nhẹ. Nếu không nghe rõ hoặc không chắc, hãy hạ điểm, nói rõ giới hạn trong nhận xét và không tự điền câu mục tiêu làm transcript.",
        "Trả về đúng định dạng JSON theo schema yêu cầu bằng tiếng Việt.",
      ].join(" ");

      const response = await ai.interactions.create({
        model: FAST_GEMINI_MODEL,
        input: [
          { type: "text", text: prompt },
          {
            type: "audio",
            data: body.audioBase64,
            mime_type: cleanMime,
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              overallScore: { type: "number" },
              toneScore: { type: "number" },
              pronunciationScore: { type: "number" },
              fluencyScore: { type: "number" },
              transcript: { type: "string" },
              syllableNotes: {
                type: "array",
                items: { type: "string" },
              },
              suggestion: { type: "string" },
            },
            required: [
              "overallScore",
              "toneScore",
              "pronunciationScore",
              "fluencyScore",
              "transcript",
              "syllableNotes",
              "suggestion",
            ],
          },
        },
      });

      if (response.output_text) {
        const parsed = JSON.parse(response.output_text) as {
          overallScore: number;
          toneScore: number;
          pronunciationScore: number;
          fluencyScore: number;
          transcript: string;
          syllableNotes: string[];
          suggestion: string;
        };
        if (
          !parsed.transcript?.trim() ||
          !Array.isArray(parsed.syllableNotes) ||
          !Number.isFinite(parsed.overallScore) ||
          !Number.isFinite(parsed.toneScore) ||
          !Number.isFinite(parsed.pronunciationScore) ||
          !Number.isFinite(parsed.fluencyScore)
        ) {
          return NextResponse.json(
            { error: "AI chưa nghe rõ để chấm bản thu này. Hãy thu lại gần micro hơn; điểm chưa được lưu." },
            { status: 422 },
          );
        }
        return NextResponse.json({
          ...parsed,
          overallScore: Math.max(0, Math.min(100, Math.round(parsed.overallScore))),
          toneScore: Math.max(0, Math.min(100, Math.round(parsed.toneScore))),
          pronunciationScore: Math.max(0, Math.min(100, Math.round(parsed.pronunciationScore))),
          fluencyScore: Math.max(0, Math.min(100, Math.round(parsed.fluencyScore))),
          mode: "gemini-ai",
        });
      }
      return NextResponse.json(
        { error: "AI chưa trả kết quả chấm âm thanh hợp lệ. Điểm chưa được lưu; anh thử thu lại sau nhé." },
        { status: 502 },
      );
    } catch {
      return NextResponse.json(
        { error: "AI không chấm được bản thu lúc này. Điểm chưa được lưu; hãy kiểm tra khóa Gemini hoặc thử lại sau." },
        { status: 502 },
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Lỗi xử lý chấm điểm phát âm." },
      { status: 500 },
    );
  }
}
