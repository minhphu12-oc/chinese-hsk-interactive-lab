import { NextResponse } from "next/server";
import { ALL_LESSONS, ALL_WORDS } from "@/data/hsk";
import {
  DEFAULT_GEMINI_MODEL,
  analyzeChineseSentenceGrammar,
  chineseToPinyin,
  createGeminiClient,
  detectMandarinToneSandhi,
  glossChineseToVi,
  resolveGeminiApiKey,
  searchHskKnowledge,
  tokenizeMandarin,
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
  history?: { role: "user" | "assistant"; content: string }[];
}

function buildSmartMandarinTutorAnswer(body: ChatRequestBody): string {
  const rawQuestion = (body.question ?? "").trim();
  const q = rawQuestion.toLowerCase();
  const level = body.hskLevel ?? 1;
  const lessonWords = body.lessonWords ?? [];
  const grammars = body.grammarPoints ?? [];

  // 1. Classic high-value grammar contrasts
  if ((rawQuestion.includes("不") && rawQuestion.includes("没")) || (q.includes("bu") && q.includes("mei"))) {
    return [
      "### Phân biệt chuyên sâu 不 (bù) và 没 / 没有 (méi / méiyǒu)",
      "- **不 (bù):** Dùng để phủ định **ý chí chủ quan**, **thói quen thường xuyên** ở hiện tại/tương lai, hoặc đứng trước **tính từ** và động từ **是**.",
      "  - Ví dụ 1: 我今天**不**忙。 (*Wǒ jīntiān bù máng.* — Hôm nay tôi không bận.)",
      "  - Ví dụ 2: 我明天**不**去公司。 (*Wǒ míngtiān bú qù gōngsī.* — Ngày mai tôi không đến công ty — biến điệu `bú` trước thanh 4).",
      "- **没 / 没有 (méi / méiyǒu):** Phủ định sự việc **chưa xảy ra trong quá khứ** (không đi kèm `了`) hoặc phủ định động từ sở hữu **有**.",
      "  - Ví dụ 1: 昨天我**没**看电影。 (*Zuótiān wǒ méi kàn diànyǐng.* — Hôm qua tôi đã không xem phim.)",
      "  - Ví dụ 2: 我**没有**零钱。 (*Wǒ méiyǒu língqián.* — Tôi không có tiền lẻ.)",
    ].join("\n");
  }

  if (rawQuestion.includes("二") && rawQuestion.includes("两")) {
    return [
      "### Phân biệt 二 (èr) và 两 (liǎng) khi nói số 2",
      "- **二 (èr):** Dùng khi đếm số tự nhiên, số thứ tự (`第二` — thứ hai), số điện thoại, ngày tháng (`二月` — tháng 2) và đứng trước `十 / 百` (`二十` — 20).",
      "- **两 (liǎng):** Bắt buộc dùng trước **lượng từ** (`两个人` — hai người, `两杯奶茶` — hai ly trà sữa) và trước `千 / 万` (`两千` — 2000).",
    ].join("\n");
  }

  if (
    (rawQuestion.includes("会") && rawQuestion.includes("能")) ||
    (rawQuestion.includes("能") && rawQuestion.includes("可以"))
  ) {
    return [
      "### Phân biệt bộ ba động từ năng nguyện: 会 · 能 · 可以",
      "- **会 (huì):** Kỹ năng đạt được **nhờ học tập** (`我会说汉语` — Tôi biết nói tiếng Trung) hoặc dự đoán tương lai (`明天会下雨` — Ngày mai sẽ mưa).",
      "- **能 (néng):** Năng lực khách quan hoặc điều kiện thực tế cho phép (`你一分钟能写多少个汉字？` — Một phút bạn viết được bao nhiêu chữ Hán?).",
      "- **可以 (kěyǐ):** Sự **cho phép** lịch sự hoặc gợi ý khả thi (`这里可以扫码支付吗？` — Ở đây có thể quét mã thanh toán không?).",
    ].join("\n");
  }

  // 2. Dialogue generation request ("tạo đoạn hội thoại", "hội thoại ngắn")
  if (q.includes("hội thoại") || q.includes("đối thoại")) {
    const picked =
      lessonWords.length >= 2
        ? lessonWords.slice(0, 3)
        : ALL_WORDS.filter((w) => w.hskLevel === level)
            .slice(0, 3)
            .map((w) => ({
              hanzi: w.hanzi,
              pinyin: w.pinyin,
              hanViet: w.hanViet,
              meaning: w.meaning,
              pos: w.pos,
              exampleZh: w.example.zh,
            }));
    const w1 = picked[0];
    const w2 = picked[1] ?? picked[0];
    const w3 = picked[2] ?? w2;

    if (w1) {
      const line1Zh = `你好！请问你喜欢「${w1.hanzi}」吗？`;
      const line2Zh = w1.exampleZh || `我很喜欢，我觉得很有意思。`;
      const line3Zh = w2 ? `太好了！那关于「${w2.hanzi}」，你怎么用？` : `我们一起练习汉语吧！`;
      const line4Zh = w3?.exampleZh || `我们可以每天一起用中文交流！`;

      return [
        `### Hội thoại thực tế ứng dụng bài "${body.lessonTitle ?? `HSK ${level}`}"`,
        `- **A:** ${line1Zh} (*${chineseToPinyin(line1Zh)}*) — Xin chào! Cho mình hỏi bạn thấy từ "${w1.meaning}" thế nào?`,
        `- **B:** ${line2Zh} (*${chineseToPinyin(line2Zh)}*) — ${glossChineseToVi(line2Zh)}.`,
        `- **A:** ${line3Zh} (*${chineseToPinyin(line3Zh)}*) — Tuyệt quá! Thế còn "${w2?.meaning ?? "từ này"}" thì vận dụng sao?`,
        `- **B:** ${line4Zh} (*${chineseToPinyin(line4Zh)}*) — ${glossChineseToVi(line4Zh)}.`,
        `- **Mẹo luyện phản xạ:** Hãy bấm nghe mẫu ở tốc độ \`1.0x\` rồi đóng vai B đọc to không nhìn Pinyin để tạo phản xạ tự nhiên!`,
      ].join("\n");
    }
  }

  // 3. Search full HSK 1-6 database + current lesson words for specific word questions
  const globalMatches = searchHskKnowledge(rawQuestion, level);
  const directFullWord =
    globalMatches.words[0] ??
    ALL_WORDS.find(
      (w) =>
        rawQuestion.includes(w.hanzi) ||
        q.includes(w.pinyin.toLowerCase()),
    );

  // Radical / memory tip focus ("mẹo nhớ", "bộ thủ", "chiết tự")
  if (
    directFullWord &&
    (q.includes("mẹo nhớ") || q.includes("bộ thủ") || q.includes("chiết tự") || q.includes("viết chữ"))
  ) {
    const sandhiNotes = detectMandarinToneSandhi(directFullWord.hanzi, directFullWord.pinyin);
    return [
      `### Chiết tự & Mẹo nhớ chữ Hán: ${directFullWord.hanzi} (${directFullWord.pinyin})`,
      `- **Âm Hán Việt:** ${directFullWord.hanViet.toUpperCase()} · **Cấp độ:** HSK ${directFullWord.hskLevel} · **Từ loại:** ${directFullWord.pos}`,
      `- **Bộ thủ cốt lõi:** \`${directFullWord.radical}\` — nắm vững bộ thủ này giúp bạn đoán nhanh trường nghĩa của cả nhóm chữ liên quan.`,
      `- **Mẹo ghi nhớ sâu:** ${directFullWord.memoryTip ?? `Liên kết âm Hán Việt "${directFullWord.hanViet}" với nghĩa "${directFullWord.meaning}" và viết lặp lại theo thứ tự nét từ trái sang phải, từ trên xuống dưới.`}`,
      sandhiNotes[0] ? `- **Lưu ý phát âm:** ${sandhiNotes[0]}` : `- **Thanh điệu:** Mã thanh \`${directFullWord.toneNumbers}\` (${directFullWord.pinyin}).`,
      `- **Câu mẫu chuẩn HSK:** ${directFullWord.example.zh} (*${directFullWord.example.pinyin}*) — ${directFullWord.example.vi}`,
    ].join("\n");
  }

  // Distinguish words in current lesson ("phân biệt cách dùng các từ trọng tâm")
  if (q.includes("phân biệt") && lessonWords.length >= 2) {
    const focusWords = lessonWords.slice(0, 4);
    return [
      `### Phân biệt từ vựng trọng tâm — ${body.lessonTitle ?? `HSK ${level}`}`,
      ...focusWords.map(
        (w) =>
          `- **${w.hanzi}** (*${w.pinyin}*, Hán Việt: *${w.hanViet}*, \`${w.pos}\`): mang nghĩa **${w.meaning}**. Ví dụ: ${w.exampleZh} (*${chineseToPinyin(w.exampleZh)}*)`,
      ),
      grammars[0]
        ? `- **Kết hợp cấu trúc bài học:** Áp dụng công thức \`${grammars[0].pattern}\` (${grammars[0].title}) để ghép các từ trên thành câu hoàn chỉnh đúng trật tự tiếng Trung.`
        : "- **Quy tắc vàng:** Xác định rõ từ loại (Danh từ / Động từ / Tính từ / Phó từ) trước khi đặt vào khung câu Chủ ngữ + Thời gian + Địa điểm + Động từ + Tân ngữ.",
    ].join("\n");
  }

  // Grammar explanation request
  if (
    q.includes("ngữ pháp") ||
    q.includes("cấu trúc") ||
    q.includes("công thức") ||
    globalMatches.lessons.length > 0
  ) {
    const matchedGrammar =
      grammars.find((g) => q.includes(g.title.toLowerCase())) ??
      grammars[0] ??
      globalMatches.lessons[0]?.grammarPoints[0] ??
      ALL_LESSONS.find((l) => l.hskLevel === level)?.grammarPoints[0];

    if (matchedGrammar) {
      const extraLessonGrammar = grammars[1];
      return [
        `### Giải thích Ngữ pháp: ${matchedGrammar.title}`,
        `- **Công thức chuẩn:** \`${matchedGrammar.pattern}\``,
        `- **Bản chất & Cách dùng:** ${matchedGrammar.explanation}`,
        `- **Ví dụ 1:** ${matchedGrammar.exampleZh} (*${matchedGrammar.examplePinyin}*) — ${matchedGrammar.exampleVi}`,
        extraLessonGrammar
          ? `- **Mở rộng trong bài (${extraLessonGrammar.title}):** \`${extraLessonGrammar.pattern}\` → ${extraLessonGrammar.exampleZh} (*${extraLessonGrammar.examplePinyin}* — ${extraLessonGrammar.exampleVi})`
          : `- **Lưu ý tránh lỗi sai:** Người Việt học HSK ${level} thường dịch từng chữ theo trật tự tiếng Việt; hãy luôn đặt cụm giới từ chỉ nơi chốn (\`在...\`) và thời gian **trước động từ chính**.`,
      ].join("\n");
    }
  }

  // Specific word inquiry (from ALL_WORDS or lessonWords)
  if (directFullWord) {
    const sandhiNotes = detectMandarinToneSandhi(directFullWord.hanzi, directFullWord.pinyin);
    return [
      `### Phân tích chuyên sâu: ${directFullWord.hanzi} (${directFullWord.pinyin})`,
      `- **Âm Hán Việt:** ${directFullWord.hanViet.toUpperCase()} · **Từ loại:** ${directFullWord.pos} · **Cấp độ:** HSK ${directFullWord.hskLevel}`,
      `- **Nghĩa tiếng Việt:** ${directFullWord.meaning}`,
      `- **Bộ thủ & Mẹo nhớ:** Bộ \`${directFullWord.radical}\` — ${directFullWord.memoryTip ?? "Ghi nhớ qua ngữ cảnh câu ví dụ thực tế."}`,
      `- **Câu ứng dụng chuẩn:** ${directFullWord.example.zh} (*${directFullWord.example.pinyin}*) — ${directFullWord.example.vi}`,
      sandhiNotes[0] ? `- **Mẹo phát âm tự nhiên:** ${sandhiNotes[0]}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  // If the user typed a Chinese sentence to check/translate
  const hanziCount = (rawQuestion.match(/[\u4e00-\u9fff]/g) ?? []).length;
  if (hanziCount >= 2) {
    const chineseSegment =
      rawQuestion.match(/[\u4e00-\u9fff，。！？；：、0-9]+/g)?.join("") ?? rawQuestion;
    const grammarDiag = analyzeChineseSentenceGrammar(chineseSegment);
    const { tokens } = tokenizeMandarin(grammarDiag.correctedZh);
    const wordBreakdown = tokens
      .filter((t) => !t.isPunct)
      .slice(0, 8)
      .map((t) => `\`${t.zh}\` (*${t.pinyin}*: ${t.vi})`)
      .join(" · ");

    return [
      `### Phân tích câu tiếng Trung: ${grammarDiag.correctedZh}`,
      `- **Pinyin chuẩn:** *${chineseToPinyin(grammarDiag.correctedZh)}*`,
      `- **Tạm dịch sát nghĩa:** ${glossChineseToVi(grammarDiag.correctedZh)}`,
      `- **Tách từ & Từ vựng:** ${wordBreakdown}`,
      grammarDiag.issues.length > 0
        ? `- **Điểm cần chỉnh ngữ pháp:** ${grammarDiag.issues.join(" ")}`
        : `- **Đánh giá ngữ pháp:** Câu đúng trật tự ngữ pháp tiếng Trung tự nhiên!`,
      ...detectMandarinToneSandhi(grammarDiag.correctedZh).map(
        (n) => `- **Thanh điệu:** ${n}`,
      ),
    ].join("\n");
  }

  // Comprehensive overview of the current HSK lesson
  const fallbackWords =
    lessonWords.length > 0
      ? lessonWords.slice(0, 5)
      : ALL_WORDS.filter((w) => w.hskLevel === level)
          .slice(0, 5)
          .map((w) => ({
            hanzi: w.hanzi,
            pinyin: w.pinyin,
            hanViet: w.hanViet,
            meaning: w.meaning,
            pos: w.pos,
            exampleZh: w.example.zh,
          }));

  return [
    `### Trợ giảng tổng hợp — ${body.lessonTitle ?? `Trọng tâm HSK ${level}`}`,
    "Dưới đây là các từ vựng hạt nhân và mẫu câu giao tiếp thực tế để bạn nắm chắc bài học:",
    ...fallbackWords.map(
      (w) =>
        `- **${w.hanzi}** (*${w.pinyin}*, Hán Việt: *${w.hanViet}*, \`${w.pos}\`): ${w.meaning} → ${w.exampleZh} (*${chineseToPinyin(w.exampleZh)}*)`,
    ),
    grammars[0]
      ? `- **Cấu trúc ngữ pháp cốt lõi:** \`${grammars[0].pattern}\` — ${grammars[0].explanation}`
      : "",
    "- **Gợi ý thực hành:** Bạn có thể nhập bất kỳ từ Hán ngữ, cặp từ đồng nghĩa hoặc câu tiếng Trung tự đặt vào ô chat để mình phân tích Pinyin, bộ thủ và chỉnh ngữ pháp ngay lập tức!",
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
        answer: buildSmartMandarinTutorAnswer(body),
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
      // Fall back seamlessly to built-in Mandarin tutor engine
    }

    return NextResponse.json({
      answer: buildSmartMandarinTutorAnswer(body),
      mode: "local-tutor",
    });
  } catch {
    return NextResponse.json(
      { error: "Không xử lý được yêu cầu hỏi đáp." },
      { status: 500 },
    );
  }
}
