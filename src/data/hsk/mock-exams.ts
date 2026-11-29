import type { HskLevelNumber } from "./types";
import { EXTRA_MOCK_QUESTIONS_BY_LEVEL } from "./mock-exams-bank";
import { EXTRA_MOCK_QUESTIONS_SET3_BY_LEVEL } from "./mock-exams-bank-3";

export type ExamSectionKey = "listening" | "reading" | "writing";

export type ExamQuestionKind =
  | "listening-tf"
  | "listening-mcq"
  | "reading-fill"
  | "reading-order"
  | "reading-passage"
  | "writing-scramble"
  | "writing-composition";

export interface ExamOption {
  key: string;
  textZh: string;
  pinyin?: string;
  meaningVi?: string;
}

export interface ExamClause {
  key: "A" | "B" | "C";
  textZh: string;
  pinyin: string;
}

export interface ScrambleTile {
  id: string;
  textZh: string;
  pinyin: string;
}

export interface WritingTargetWord {
  wordId: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  pos: string;
  hskLevel: HskLevelNumber;
  exampleZh: string;
}

export interface AiWritingGradeResult {
  score: number;
  isCorrectUsage: boolean;
  correctedSentence: string;
  correctedPinyin: string;
  vietnameseMeaning: string;
  feedback: string;
  grammarTip: string;
  mode?: string;
}

export interface MockExamQuestion {
  id: string;
  number: number;
  hskLevel: HskLevelNumber;
  section: ExamSectionKey;
  partTitleZh: string;
  partTitleVi: string;
  kind: ExamQuestionKind;
  points: number;
  promptZh: string;
  pinyin: string;
  promptVi?: string;
  audioScriptZh?: string;
  audioPinyin?: string;
  passageZh?: string;
  passagePinyin?: string;
  clauses?: ExamClause[];
  options: ExamOption[];
  tiles?: ScrambleTile[];
  endingPunctuation?: "。" | "？" | "！";
  acceptedAnswers?: string[];
  targetWord?: WritingTargetWord;
  minChars?: number;
  answer: string;
  answerPinyin?: string;
  answerVi: string;
  explanation: string;
  testedWordIds: string[];
}

export interface HskMockExam {
  id: string;
  level: HskLevelNumber;
  code: string;
  variantCode?: string;
  cefr: string;
  titleZh: string;
  titleVi: string;
  durationMinutes: number;
  officialFullDurationMinutes: number;
  totalPoints: 300;
  passingScore: 180;
  showPinyinInExam: boolean;
  descriptionVi: string;
  questions: MockExamQuestion[];
}

export interface QuestionScoreDetail {
  questionId: string;
  section: ExamSectionKey;
  maxPoints: number;
  earnedPoints: number;
  isCorrect: boolean;
  userAnswer: string;
  feedbackVi?: string;
}

export interface MockExamScoreSummary {
  hskLevel: HskLevelNumber;
  listeningScore: number;
  readingScore: number;
  writingScore: number;
  totalScore: number;
  passingScore: number;
  passed: boolean;
  correctCount: number;
  totalQuestions: number;
  details: Record<string, QuestionScoreDetail>;
}

const TF_OPTIONS: ExamOption[] = [
  {
    key: "true",
    textZh: "✓ 对",
    pinyin: "duì",
    meaningVi: "Đúng với nội dung băng ghi âm",
  },
  {
    key: "false",
    textZh: "✗ 错",
    pinyin: "cuò",
    meaningVi: "Sai khác so với nội dung băng ghi âm",
  },
];

export const HSK_MOCK_EXAMS: HskMockExam[] = [
  // ============================================================================
  // HSK 1 MOCK EXAM (CEFR A1)
  // ============================================================================
  {
    id: "hsk-mock-1",
    level: 1,
    code: "HSK 1",
    cefr: "A1",
    titleZh: "HSK（一级）标准全真模拟卷",
    titleVi: "Đề thi thử HSK 1 Chuẩn Quốc Tế (Nghe · Đọc · Viết)",
    durationMinutes: 20,
    officialFullDurationMinutes: 40,
    totalPoints: 300,
    passingScore: 180,
    showPinyinInExam: true,
    descriptionVi:
      "Kiểm tra 150 từ vựng và cấu trúc nền tảng HSK 1: chào hỏi, gia đình, giờ giấc, mua sắm, phương tiện đi lại và sắp xếp câu cơ bản (có hỗ trợ Pinyin chuẩn phòng thi cấp 1).",
    questions: [
      {
        id: "hsk1-q1",
        number: 1,
        hskLevel: 1,
        section: "listening",
        partTitleZh: "第一部分：听录音，判断对错",
        partTitleVi: "Phần 1: Nghe băng ghi âm, phán đoán Đúng / Sai",
        kind: "listening-tf",
        points: 25,
        audioScriptZh: "我爸爸是医生，他在医院工作。",
        audioPinyin: "Wǒ bàba shì yīshēng, tā zài yīyuàn gōngzuò.",
        promptZh: "他爸爸在医院工作。",
        pinyin: "Tā bàba zài yīyuàn gōngzuò.",
        options: TF_OPTIONS,
        answer: "true",
        answerVi: "Bố tôi là bác sĩ, ông ấy làm việc ở bệnh viện.",
        explanation:
          "Trong băng nói «我爸爸是医生，他在医院工作» (Bố tôi là bác sĩ, làm việc tại bệnh viện), hoàn toàn trùng khớp với nhận định «他爸爸在医院工作» → Chọn 对 (Đúng).",
        testedWordIds: ["hsk1-017", "hsk1-025"],
      },
      {
        id: "hsk1-q2",
        number: 2,
        hskLevel: 1,
        section: "listening",
        partTitleZh: "第一部分：听录音，判断对错",
        partTitleVi: "Phần 1: Nghe băng ghi âm, phán đoán Đúng / Sai",
        kind: "listening-tf",
        points: 25,
        audioScriptZh: "今天星期五，明天我们去商店买苹果。",
        audioPinyin: "Jīntiān xīngqīwǔ, míngtiān wǒmen qù shāngdiàn mǎi píngguǒ.",
        promptZh: "明天是星期天。",
        pinyin: "Míngtiān shì xīngqītiān.",
        options: TF_OPTIONS,
        answer: "false",
        answerVi: "Hôm nay là thứ Sáu, ngày mai chúng tôi đi cửa hàng mua táo.",
        explanation:
          "Băng ghi âm nói «今天星期五» (Hôm nay là thứ Sáu), suy ra ngày mai («明天») phải là «星期六» (thứ Bảy) chứ không phải Chủ nhật («星期天») → Chọn 错 (Sai).",
        testedWordIds: ["hsk1-041", "hsk1-042", "hsk1-044", "hsk1-053"],
      },
      {
        id: "hsk1-q3",
        number: 3,
        hskLevel: 1,
        section: "listening",
        partTitleZh: "第二部分：听对话，选择正确答案",
        partTitleVi: "Phần 2: Nghe hội thoại 2 người, chọn đáp án đúng",
        kind: "listening-mcq",
        points: 25,
        audioScriptZh: "男：你想喝点儿什么？喝咖啡吗？ 女：不喝咖啡，请给我一杯热茶。 问：女的想喝什么？",
        audioPinyin:
          "Nán: Nǐ xiǎng hē diǎnr shénme? Hē kāfēi ma? Nǚ: Bù hē kāfēi, qǐng gěi wǒ yì bēi rè chá. Wèn: Nǚ de xiǎng hē shénme?",
        promptZh: "女的想喝什么？",
        pinyin: "Nǚ de xiǎng hē shénme?",
        options: [
          { key: "A", textZh: "咖啡", pinyin: "kāfēi" },
          { key: "B", textZh: "热茶", pinyin: "rè chá" },
          { key: "C", textZh: "冰水", pinyin: "bīng shuǐ" },
          { key: "D", textZh: "牛奶", pinyin: "niúnǎi" },
        ],
        answer: "B",
        answerVi: "Người nữ muốn uống một tách trà nóng.",
        explanation:
          "Người nữ từ chối cà phê («不喝咖啡») và nói rõ «请给我一杯热茶» (Làm ơn cho tôi một cốc trà nóng). Vì vậy đáp án đúng là B.",
        testedWordIds: ["hsk1-047", "hsk1-049", "hsk1-058"],
      },
      {
        id: "hsk1-q4",
        number: 4,
        hskLevel: 1,
        section: "listening",
        partTitleZh: "第二部分：听对话，选择正确答案",
        partTitleVi: "Phần 2: Nghe hội thoại 2 người, chọn đáp án đúng",
        kind: "listening-mcq",
        points: 25,
        audioScriptZh: "女：这个杯子多少钱？ 男：一个二十五块，两个四十块。 女：好，我买两个。 问：女的一共要给多少钱？",
        audioPinyin:
          "Nǚ: Zhège bēizi duōshao qián? Nán: Yí ge èrshíwǔ kuài, liǎng ge sìshí kuài. Nǚ: Hǎo, wǒ mǎi liǎng ge. Wèn: Nǚ de yígòng yào gěi duōshao qián?",
        promptZh: "女的一共要给多少钱？",
        pinyin: "Nǚ de yígòng yào gěi duōshao qián?",
        options: [
          { key: "A", textZh: "二十块", pinyin: "èrshí kuài" },
          { key: "B", textZh: "二十五块", pinyin: "èrshíwǔ kuài" },
          { key: "C", textZh: "四十块", pinyin: "sìshí kuài" },
          { key: "D", textZh: "五十块", pinyin: "wǔshí kuài" },
        ],
        answer: "C",
        answerVi: "Người nữ mua 2 chiếc cốc với giá ưu đãi tổng cộng 40 tệ.",
        explanation:
          "Bẫy kinh điển trong bài nghe HSK: 1 chiếc giá 25 tệ («二十五块»), nhưng mua 2 chiếc được tính 40 tệ («两个四十块»). Người nữ chốt «我买两个» nên tổng tiền phải trả là 40 tệ (C).",
        testedWordIds: ["hsk1-054", "hsk1-055", "hsk1-056", "hsk1-057", "hsk1-060"],
      },
      {
        id: "hsk1-q5",
        number: 5,
        hskLevel: 1,
        section: "reading",
        partTitleZh: "第一部分：选词填空",
        partTitleVi: "Phần 1: Chọn từ thích hợp điền vào chỗ trống",
        kind: "reading-fill",
        points: 25,
        promptZh: "A：对不起，我来晚了！\nB：（   ），快请坐吧。",
        pinyin: "A: Duìbuqǐ, wǒ lái wǎn le!\nB: (   ), kuài qǐng zuò ba.",
        options: [
          { key: "A", textZh: "不客气", pinyin: "bú kèqi" },
          { key: "B", textZh: "没关系", pinyin: "méi guānxi" },
          { key: "C", textZh: "再见", pinyin: "zàijiàn" },
          { key: "D", textZh: "谢谢", pinyin: "xièxie" },
        ],
        answer: "B",
        answerVi: "A: Xin lỗi, tôi đến muộn rồi! — B: Không sao đâu, mau mời ngồi nhé.",
        explanation:
          "Cặp đối đáp cố định HSK 1: «对不起» (Xin lỗi) đi với «没关系» (Không sao đâu). Còn «不客气» dùng để đáp lại lời cảm ơn «谢谢».",
        testedWordIds: ["hsk1-010", "hsk1-011", "hsk1-012"],
      },
      {
        id: "hsk1-q6",
        number: 6,
        hskLevel: 1,
        section: "reading",
        partTitleZh: "第一部分：选词填空",
        partTitleVi: "Phần 1: Chọn từ thích hợp điền vào chỗ trống",
        kind: "reading-fill",
        points: 25,
        promptZh: "你们学校有（   ）个汉语老师？",
        pinyin: "Nǐmen xuéxiào yǒu (   ) ge Hànyǔ lǎoshī?",
        options: [
          { key: "A", textZh: "多少", pinyin: "duōshao" },
          { key: "B", textZh: "谁", pinyin: "shéi" },
          { key: "C", textZh: "哪儿", pinyin: "nǎr" },
          { key: "D", textZh: "岁", pinyin: "suì" },
        ],
        answer: "A",
        answerVi: "Trường của các bạn có bao nhiêu giáo viên tiếng Trung?",
        explanation:
          "Để hỏi số lượng lớn hoặc chưa rõ quy mô, dùng đại từ nghi vấn «多少» (bao nhiêu; lượng từ 个 có thể giữ hoặc lược bỏ). «谁» hỏi người, «哪儿» hỏi nơi chốn, «岁» hỏi tuổi.",
        testedWordIds: ["hsk1-021", "hsk1-030", "hsk1-060"],
      },
      {
        id: "hsk1-q7",
        number: 7,
        hskLevel: 1,
        section: "reading",
        partTitleZh: "第二部分：排列顺序",
        partTitleVi: "Phần 2: Sắp xếp các mệnh đề A, B, C theo trật tự tự nhiên",
        kind: "reading-order",
        points: 25,
        promptZh: "请把下列三句话排列成通顺的一段话：",
        pinyin: "Qǐng bǎ xiàliè sān jù huà páiliè chéng tōngshùn de yí duàn huà:",
        clauses: [
          { key: "A", textZh: "她做的中国菜很好吃", pinyin: "tā zuò de Zhōngguó cài hěn hǎochī" },
          { key: "B", textZh: "这是我的妈妈", pinyin: "zhè shì wǒ de māma" },
          { key: "C", textZh: "我们都很爱吃她做的米饭和菜", pinyin: "wǒmen dōu hěn ài chī tā zuò de mǐfàn hé cài" },
        ],
        options: [
          { key: "A", textZh: "B → A → C", pinyin: "B - A - C" },
          { key: "B", textZh: "A → B → C", pinyin: "A - B - C" },
          { key: "C", textZh: "C → B → A", pinyin: "C - B - A" },
          { key: "D", textZh: "B → C → A", pinyin: "B - C - A" },
        ],
        answer: "A",
        answerVi: "Đây là mẹ của tôi (B), món Trung Quốc mẹ nấu rất ngon (A), chúng tôi đều rất thích ăn cơm và món mẹ nấu (C).",
        explanation:
          "Mở đầu phải giới thiệu nhân vật «这是我的妈妈» (B) trước khi dùng đại từ «她» ở câu (A) để khen tài nấu ăn, rồi kết lại bằng cảm nhận của cả nhà ở câu (C). Thứ tự đúng là B → A → C.",
        testedWordIds: ["hsk1-018", "hsk1-050", "hsk1-051"],
      },
      {
        id: "hsk1-q8",
        number: 8,
        hskLevel: 1,
        section: "reading",
        partTitleZh: "第三部分：阅读理解",
        partTitleVi: "Phần 3: Đọc đoạn văn ngắn và chọn đáp án đúng",
        kind: "reading-passage",
        points: 25,
        passageZh:
          "我是越南学生，今年二十岁。我现在在北京学习汉语。我有三个好朋友，星期六我们一起去书店买汉语书。",
        passagePinyin:
          "Wǒ shì Yuènán xuésheng, jīnnián èrshí suì. Wǒ xiànzài zài Běijīng xuéxí Hànyǔ. Wǒ yǒu sān ge hǎo péngyou, xīngqīliù wǒmen yìqǐ qù shūdiàn mǎi Hànyǔ shū.",
        promptZh: "星期六他们去做什么？",
        pinyin: "Xīngqīliù tāmen qù zuò shénme?",
        options: [
          { key: "A", textZh: "去医院看医生", pinyin: "qù yīyuàn kàn yīshēng" },
          { key: "B", textZh: "去书店买汉语书", pinyin: "qù shūdiàn mǎi Hànyǔ shū" },
          { key: "C", textZh: "去商店买水果", pinyin: "qù shāngdiàn mǎi shuǐguǒ" },
          { key: "D", textZh: "在家喝茶看电视", pinyin: "zài jiā hē chá kàn diànshì" },
        ],
        answer: "B",
        answerVi: "Thứ Bảy họ cùng nhau đi hiệu sách mua sách tiếng Trung.",
        explanation:
          "Câu cuối đoạn văn nêu rõ: «星期六我们一起去书店买汉语书» (Thứ Bảy chúng tôi cùng đi hiệu sách mua sách tiếng Trung) → Chọn B.",
        testedWordIds: ["hsk1-022", "hsk1-024", "hsk1-045", "hsk1-055"],
      },
      {
        id: "hsk1-q9",
        number: 9,
        hskLevel: 1,
        section: "writing",
        partTitleZh: "第一部分：连词成句",
        partTitleVi: "Phần 1: Sắp xếp các từ cho sẵn thành câu hoàn chỉnh",
        kind: "writing-scramble",
        points: 25,
        promptZh: "Hãy bấm chọn các thẻ từ theo đúng trật tự ngữ pháp tiếng Trung:",
        pinyin: "Míngtiān shàngwǔ wǒ qù shāngdiàn mǎi shuǐguǒ.",
        options: [
          { key: "t1", textZh: "买水果", pinyin: "mǎi shuǐguǒ" },
          { key: "t2", textZh: "我", pinyin: "wǒ" },
          { key: "t3", textZh: "去商店", pinyin: "qù shāngdiàn" },
          { key: "t4", textZh: "明天上午", pinyin: "míngtiān shàngwǔ" },
        ],
        tiles: [
          { id: "t1", textZh: "买水果", pinyin: "mǎi shuǐguǒ" },
          { id: "t2", textZh: "我", pinyin: "wǒ" },
          { id: "t3", textZh: "去商店", pinyin: "qù shāngdiàn" },
          { id: "t4", textZh: "明天上午", pinyin: "míngtiān shàngwǔ" },
        ],
        endingPunctuation: "。",
        answer: "明天上午我去商店买水果。",
        acceptedAnswers: ["我明天上午去商店买水果。"],
        answerPinyin: "Míngtiān shàngwǔ wǒ qù shāngdiàn mǎi shuǐguǒ.",
        answerVi: "Sáng ngày mai tôi đi cửa hàng mua trái cây.",
        explanation:
          "Trật tự chuẩn câu liên động tiếng Trung: Thời gian («明天上午» có thể đứng trước hoặc ngay sau chủ ngữ «我») + «去 + Địa điểm (商店)» + «Động từ mục đích (买水果)».",
        testedWordIds: ["hsk1-042", "hsk1-052", "hsk1-055", "hsk1-059"],
      },
      {
        id: "hsk1-q10",
        number: 10,
        hskLevel: 1,
        section: "writing",
        partTitleZh: "第一部分：连词成句",
        partTitleVi: "Phần 1: Sắp xếp các từ cho sẵn thành câu hoàn chỉnh",
        kind: "writing-scramble",
        points: 25,
        promptZh: "Sắp xếp thành câu hỏi tên lịch sự chuẩn HSK 1:",
        pinyin: "Qǐngwèn nǐ jiào shénme míngzi?",
        options: [
          { key: "t1", textZh: "什么名字", pinyin: "shénme míngzi" },
          { key: "t2", textZh: "你", pinyin: "nǐ" },
          { key: "t3", textZh: "请问", pinyin: "qǐngwèn" },
          { key: "t4", textZh: "叫", pinyin: "jiào" },
        ],
        tiles: [
          { id: "t1", textZh: "什么名字", pinyin: "shénme míngzi" },
          { id: "t2", textZh: "你", pinyin: "nǐ" },
          { id: "t3", textZh: "请问", pinyin: "qǐngwèn" },
          { id: "t4", textZh: "叫", pinyin: "jiào" },
        ],
        endingPunctuation: "？",
        answer: "请问你叫什么名字？",
        answerPinyin: "Qǐngwèn nǐ jiào shénme míngzi?",
        answerVi: "Xin hỏi bạn tên là gì?",
        explanation:
          "«请问» đặt ở đầu câu để hỏi lịch sự, theo sau là cấu trúc «Chủ ngữ (你) + 叫 + 什么名字？».",
        testedWordIds: ["hsk1-003", "hsk1-014", "hsk1-029"],
      },
      {
        id: "hsk1-q11",
        number: 11,
        hskLevel: 1,
        section: "writing",
        partTitleZh: "第二部分：造句与写作",
        partTitleVi: "Phần 2: Đặt câu tiếng Trung với từ mục tiêu (AI chấm điểm)",
        kind: "writing-composition",
        points: 25,
        promptZh: "请用指定词语「朋友」造一个完整的句子（至少 6 个汉字）：",
        pinyin: "Qǐng yòng zhǐdìng cíyǔ “péngyou” zào yí ge wánzhěng de jùzi:",
        promptVi:
          "Viết một câu tiếng Trung hoàn chỉnh có sử dụng từ «朋友» (péngyou — bạn bè), tối thiểu 6 chữ Hán.",
        options: [],
        targetWord: {
          wordId: "hsk1-024",
          hanzi: "朋友",
          pinyin: "péngyou",
          meaning: "bạn bè",
          pos: "Danh từ",
          hskLevel: 1,
          exampleZh: "他是我的好朋友。",
        },
        minChars: 6,
        answer: "他是我的好朋友。",
        answerPinyin: "Tā shì wǒ de hǎo péngyou.",
        answerVi: "Anh ấy là người bạn tốt của tôi.",
        explanation:
          "«朋友» là danh từ chỉ người, thường kết hợp với định ngữ sở hữu «我的朋友», «中国朋友» hoặc «好朋友».",
        testedWordIds: ["hsk1-024"],
      },
      {
        id: "hsk1-q12",
        number: 12,
        hskLevel: 1,
        section: "writing",
        partTitleZh: "第二部分：造句与写作",
        partTitleVi: "Phần 2: Đặt câu tiếng Trung với từ mục tiêu (AI chấm điểm)",
        kind: "writing-composition",
        points: 25,
        promptZh: "请用指定词语「想」写一句表达愿望的话（至少 6 个汉字）：",
        pinyin: "Qǐng yòng zhǐdìng cíyǔ “xiǎng” xiě yí jù biǎodá yuànwàng de huà:",
        promptVi:
          "Viết một câu tiếng Trung diễn tả mong muốn có sử dụng động từ năng nguyện «想» (xiǎng — muốn/nhớ), tối thiểu 6 chữ Hán.",
        options: [],
        targetWord: {
          wordId: "hsk1-058",
          hanzi: "想",
          pinyin: "xiǎng",
          meaning: "muốn, nhớ, nghĩ",
          pos: "Động từ",
          hskLevel: 1,
          exampleZh: "我想喝一杯热茶。",
        },
        minChars: 6,
        answer: "我想喝一杯热茶。",
        answerPinyin: "Wǒ xiǎng hē yì bēi rè chá.",
        answerVi: "Tôi muốn uống một tách trà nóng.",
        explanation:
          "Động từ năng nguyện «想» đặt ngay trước động từ chính («想吃…», «想喝…», «想去北京») để bày tỏ dự định hoặc mong muốn nhẹ nhàng.",
        testedWordIds: ["hsk1-058"],
      },
    ],
  },

  // ============================================================================
  // HSK 2 MOCK EXAM (CEFR A2)
  // ============================================================================
  {
    id: "hsk-mock-2",
    level: 2,
    code: "HSK 2",
    cefr: "A2",
    titleZh: "HSK（二级）标准全真模拟卷",
    titleVi: "Đề thi thử HSK 2 Chuẩn Quốc Tế (Nghe · Đọc · Viết)",
    durationMinutes: 25,
    officialFullDurationMinutes: 55,
    totalPoints: 300,
    passingScore: 180,
    showPinyinInExam: true,
    descriptionVi:
      "Đánh giá năng lực sơ cấp HSK 2 (300 từ): câu so sánh 比, trợ từ trải nghiệm 过, cặp liên từ nhân quả 因为…所以…, sức khỏe, sân bay và thói quen công sở.",
    questions: [
      {
        id: "hsk2-q1",
        number: 1,
        hskLevel: 2,
        section: "listening",
        partTitleZh: "第一部分：听录音，判断对错",
        partTitleVi: "Phần 1: Nghe băng ghi âm, phán đoán Đúng / Sai",
        kind: "listening-tf",
        points: 25,
        audioScriptZh: "今天比昨天冷得多，你出门多穿一件衣服吧。",
        audioPinyin: "Jīntiān bǐ zuótiān lěng de duō, nǐ chūmén duō chuān yí jiàn yīfu ba.",
        promptZh: "昨天的天气比今天更冷。",
        pinyin: "Zuótiān de tiānqì bǐ jīntiān gèng lěng.",
        options: TF_OPTIONS,
        answer: "false",
        answerVi: "Hôm nay lạnh hơn hôm qua rất nhiều, bạn ra ngoài nhớ mặc thêm áo nhé.",
        explanation:
          "Băng nói «今天比昨天冷得多» (Hôm nay lạnh hơn hôm qua nhiều), ngược hoàn toàn với câu nhận định «昨天的天气比今天更冷» (Hôm qua lạnh hơn hôm nay) → Chọn 错 (Sai).",
        testedWordIds: ["hsk2-002"],
      },
      {
        id: "hsk2-q2",
        number: 2,
        hskLevel: 2,
        section: "listening",
        partTitleZh: "第一部分：听录音，判断对错",
        partTitleVi: "Phần 1: Nghe băng ghi âm, phán đoán Đúng / Sai",
        kind: "listening-tf",
        points: 25,
        audioScriptZh: "我已经准备好下周的汉语考试了，一点儿也不觉得累。",
        audioPinyin: "Wǒ yǐjīng zhǔnbèi hǎo xià zhōu de Hànyǔ kǎoshì le, yìdiǎnr yě bù juéde lèi.",
        promptZh: "他已经为下周的考试做好了准备。",
        pinyin: "Tā yǐjīng wèi xià zhōu de kǎoshì zuòhǎo le zhǔnbèi.",
        options: TF_OPTIONS,
        answer: "true",
        answerVi: "Tôi đã chuẩn bị xong cho kỳ thi tiếng Trung tuần sau rồi, không thấy mệt chút nào.",
        explanation:
          "Cụm «准备好下周的汉语考试了» đồng nghĩa trực tiếp với «为下周的考试做好了准备» → Chọn 对 (Đúng).",
        testedWordIds: ["hsk2-009", "hsk2-012", "hsk2-022"],
      },
      {
        id: "hsk2-q3",
        number: 3,
        hskLevel: 2,
        section: "listening",
        partTitleZh: "第二部分：听对话，选择正确答案",
        partTitleVi: "Phần 2: Nghe hội thoại 2 người, chọn đáp án đúng",
        kind: "listening-mcq",
        points: 25,
        audioScriptZh: "男：小王今天怎么没来公司上班？ 女：他昨天生病了，医生让他吃药并在家休息两天。 问：小王今天为什么没来上班？",
        audioPinyin:
          "Nán: Xiǎo Wáng jīntiān zěnme méi lái gōngsī shàngbān? Nǚ: Tā zuótiān shēngbìng le, yīshēng ràng tā chī yào bìng zài jiā xiūxi liǎng tiān. Wèn: Xiǎo Wáng jīntiān wèishénme méi lái shàngbān?",
        promptZh: "小王今天为什么没来上班？",
        pinyin: "Xiǎo Wáng jīntiān wèishénme méi lái shàngbān?",
        options: [
          { key: "A", textZh: "去机场接朋友了", pinyin: "qù jīchǎng jiē péngyou le" },
          { key: "B", textZh: "生病在家休息", pinyin: "shēngbìng zài jiā xiūxi" },
          { key: "C", textZh: "去云南旅游了", pinyin: "qù Yúnnán lǚyóu le" },
          { key: "D", textZh: "去公园跑步了", pinyin: "qù gōngyuán pǎobù le" },
        ],
        answer: "B",
        answerVi: "Tiểu Vương bị ốm nên uống thuốc và nghỉ ngơi ở nhà.",
        explanation:
          "Người nữ giải thích rõ: «他昨天生病了，医生让他吃药并在家休息两天» (Hôm qua cậu ấy bị ốm, bác sĩ dặn uống thuốc và nghỉ ở nhà 2 ngày) → Đáp án B.",
        testedWordIds: ["hsk2-006", "hsk2-007", "hsk2-008", "hsk2-016"],
      },
      {
        id: "hsk2-q4",
        number: 4,
        hskLevel: 2,
        section: "listening",
        partTitleZh: "第二部分：听对话，选择正确答案",
        partTitleVi: "Phần 2: Nghe hội thoại 2 người, chọn đáp án đúng",
        kind: "listening-mcq",
        points: 25,
        audioScriptZh: "女：这家超市的苹果真便宜，我们买一点儿吧？ 男：好啊，再买一些牛奶和面包。 问：女的觉得这里的苹果怎么样？",
        audioPinyin:
          "Nǚ: Zhè jiā chāoshì de píngguǒ zhēn piányi, wǒmen mǎi yìdiǎnr ba? Nán: Hǎo a, zài mǎi yìxiē niúnǎi hé miànbāo. Wèn: Nǚ de juéde zhèlǐ de píngguǒ zěnmeyàng?",
        promptZh: "女的觉得这里的苹果怎么样？",
        pinyin: "Nǚ de juéde zhèlǐ de píngguǒ zěnmeyàng?",
        options: [
          { key: "A", textZh: "非常贵", pinyin: "fēicháng guì" },
          { key: "B", textZh: "不太好吃", pinyin: "bú tài hǎochī" },
          { key: "C", textZh: "很便宜", pinyin: "hěn piányi" },
          { key: "D", textZh: "已经卖完了", pinyin: "yǐjīng màiwán le" },
        ],
        answer: "C",
        answerVi: "Người nữ thấy táo ở siêu thị này rất rẻ.",
        explanation:
          "Ngay câu mở đầu người nữ khen «这家超市的苹果真便宜» (Táo ở siêu thị này rẻ thật đấy). Lưu ý 便宜 đọc là piányi → Chọn C.",
        testedWordIds: ["hsk2-011", "hsk2-012"],
      },
      {
        id: "hsk2-q5",
        number: 5,
        hskLevel: 2,
        section: "reading",
        partTitleZh: "第一部分：选词填空",
        partTitleVi: "Phần 1: Chọn từ thích hợp điền vào chỗ trống",
        kind: "reading-fill",
        points: 25,
        promptZh: "因为外面下大雨，（   ）我们今天坐地铁去公司。",
        pinyin: "Yīnwèi wàimiàn xià dàyǔ, (   ) wǒmen jīntiān zuò dìtiě qù gōngsī.",
        options: [
          { key: "A", textZh: "所以", pinyin: "suǒyǐ" },
          { key: "B", textZh: "但是", pinyin: "dànshì" },
          { key: "C", textZh: "虽然", pinyin: "suīrán" },
          { key: "D", textZh: "或者", pinyin: "huòzhě" },
        ],
        answer: "A",
        answerVi: "Bởi vì bên ngoài mưa lớn, cho nên hôm nay chúng tôi đi tàu điện ngầm đến công ty.",
        explanation:
          "Cặp liên từ chỉ nguyên nhân - kết quả chuẩn HSK 2 là «因为…，所以…» (Bởi vì..., cho nên...).",
        testedWordIds: ["hsk2-013", "hsk2-014", "hsk2-016"],
      },
      {
        id: "hsk2-q6",
        number: 6,
        hskLevel: 2,
        section: "reading",
        partTitleZh: "第一部分：选词填空",
        partTitleVi: "Phần 1: Chọn từ thích hợp điền vào chỗ trống",
        kind: "reading-fill",
        points: 25,
        promptZh: "非常感谢大家这一年来对我的（   ）！",
        pinyin: "Fēicháng gǎnxiè dàjiā zhè yì nián lái duì wǒ de (   )!",
        options: [
          { key: "A", textZh: "时间", pinyin: "shíjiān" },
          { key: "B", textZh: "帮助", pinyin: "bāngzhù" },
          { key: "C", textZh: "机场", pinyin: "jīchǎng" },
          { key: "D", textZh: "跑步", pinyin: "pǎobù" },
        ],
        answer: "B",
        answerVi: "Vô cùng cảm ơn sự giúp đỡ của mọi người dành cho tôi suốt một năm qua!",
        explanation:
          "Cấu trúc cố định «感谢某人对我的帮助» (cảm ơn sự giúp đỡ của ai dành cho tôi). Ở đây «帮助» đóng vai trò danh từ đứng sau trợ từ «的».",
        testedWordIds: ["hsk2-019"],
      },
      {
        id: "hsk2-q7",
        number: 7,
        hskLevel: 2,
        section: "reading",
        partTitleZh: "第二部分：排列顺序",
        partTitleVi: "Phần 2: Sắp xếp các mệnh đề A, B, C theo trật tự tự nhiên",
        kind: "reading-order",
        points: 25,
        promptZh: "请把下列三句话排列成通顺的一段话：",
        pinyin: "Qǐng bǎ xiàliè sān jù huà páiliè chéng tōngshùn de yí duàn huà:",
        clauses: [
          { key: "A", textZh: "每天早上六点他都去公园跑步", pinyin: "měitiān zǎoshang liù diǎn tā dōu qù gōngyuán pǎobù" },
          { key: "B", textZh: "爷爷非常注意身体健康", pinyin: "yéye fēicháng zhùyì shēntǐ jiànkāng" },
          { key: "C", textZh: "所以他现在身体好极了", pinyin: "suǒyǐ tā xiànzài shēntǐ hǎo jí le" },
        ],
        options: [
          { key: "A", textZh: "A → B → C", pinyin: "A - B - C" },
          { key: "B", textZh: "B → A → C", pinyin: "B - A - C" },
          { key: "C", textZh: "B → C → A", pinyin: "B - C - A" },
          { key: "D", textZh: "C → B → A", pinyin: "C - B - A" },
        ],
        answer: "B",
        answerVi: "Ông nội rất chú ý giữ gìn sức khỏe (B), 6 giờ sáng mỗi ngày ông đều ra công viên chạy bộ (A), cho nên hiện giờ sức khỏe của ông cực kỳ tốt (C).",
        explanation:
          "Câu (B) nêu chủ ngữ «爷爷» và ý khái quát, câu (A) nêu thói quen cụ thể «去公园跑步», và câu (C) mở đầu bằng «所以» chốt lại kết quả → Thứ tự B → A → C.",
        testedWordIds: ["hsk2-003", "hsk2-005", "hsk2-014"],
      },
      {
        id: "hsk2-q8",
        number: 8,
        hskLevel: 2,
        section: "reading",
        partTitleZh: "第三部分：阅读理解",
        partTitleVi: "Phần 3: Đọc đoạn văn ngắn và chọn đáp án đúng",
        kind: "reading-passage",
        points: 25,
        passageZh:
          "我以前没去过上海。下个月公司让我去上海工作一个星期，我打算做完事情以后，在那里旅游两天。坐高铁比坐飞机更方便，所以我买了星期一早上的高铁票。",
        passagePinyin:
          "Wǒ yǐqián méi qùguo Shànghǎi. Xià ge yuè gōngsī ràng wǒ qù Shànghǎi gōngzuò yí ge xīngqī, wǒ dǎsuàn zuòwán shìqing yǐhòu, zài nàlǐ lǚyóu liǎng tiān. Zuò gāotiě bǐ zuò fēijī gèng fāngbiàn, suǒyǐ wǒ mǎi le xīngqīyī zǎoshang de gāotiě piào.",
        promptZh: "根据这段话，可以知道什么？",
        pinyin: "Gēnjù zhè duàn huà, kěyǐ zhīdào shénme?",
        options: [
          { key: "A", textZh: "他去过很多次上海", pinyin: "tā qùguo hěn duō cì Shànghǎi" },
          { key: "B", textZh: "他打算坐飞机去上海", pinyin: "tā dǎsuàn zuò fēijī qù Shànghǎi" },
          { key: "C", textZh: "他买好了星期一的高铁票", pinyin: "tā mǎihǎo le xīngqīyī de gāotiě piào" },
          { key: "D", textZh: "他去上海只是为了旅游", pinyin: "tā qù Shànghǎi zhǐshì wèile lǚyóu" },
        ],
        answer: "C",
        answerVi: "Anh ấy đã mua vé tàu cao tốc sáng thứ Hai để đi Thượng Hải.",
        explanation:
          "A sai vì «以前没去过上海»; B sai vì chọn tàu cao tốc thay vì máy bay; D sai vì mục đích chính là công tác 1 tuần rồi mới du lịch 2 ngày. Câu cuối khẳng định «我买了星期一早上的高铁票» → Chọn C.",
        testedWordIds: ["hsk2-001", "hsk2-002", "hsk2-018"],
      },
      {
        id: "hsk2-q9",
        number: 9,
        hskLevel: 2,
        section: "writing",
        partTitleZh: "第一部分：连词成句",
        partTitleVi: "Phần 1: Sắp xếp các từ cho sẵn thành câu hoàn chỉnh",
        kind: "writing-scramble",
        points: 25,
        promptZh: "Sắp xếp thành câu so sánh chuẩn với giới từ 比 (bǐ):",
        pinyin: "Zuò gāotiě bǐ zuò gōnggòng qìchē kuài.",
        options: [
          { key: "t1", textZh: "坐公共汽车", pinyin: "zuò gōnggòng qìchē" },
          { key: "t2", textZh: "快", pinyin: "kuài" },
          { key: "t3", textZh: "比", pinyin: "bǐ" },
          { key: "t4", textZh: "坐高铁", pinyin: "zuò gāotiě" },
        ],
        tiles: [
          { id: "t1", textZh: "坐公共汽车", pinyin: "zuò gōnggòng qìchē" },
          { id: "t2", textZh: "快", pinyin: "kuài" },
          { id: "t3", textZh: "比", pinyin: "bǐ" },
          { id: "t4", textZh: "坐高铁", pinyin: "zuò gāotiě" },
        ],
        endingPunctuation: "。",
        answer: "坐高铁比坐公共汽车快。",
        answerPinyin: "Zuò gāotiě bǐ zuò gōnggòng qìchē kuài.",
        answerVi: "Đi tàu cao tốc nhanh hơn đi xe buýt.",
        explanation:
          "Cấu trúc câu so sánh hơn: «A (坐高铁) + 比 + B (坐公共汽车) + Tính từ (快)». Thực tế tàu cao tốc nhanh hơn xe buýt nên «坐高铁» đứng trước «比».",
        testedWordIds: ["hsk2-002"],
      },
      {
        id: "hsk2-q10",
        number: 10,
        hskLevel: 2,
        section: "writing",
        partTitleZh: "第一部分：连词成句",
        partTitleVi: "Phần 1: Sắp xếp các từ cho sẵn thành câu hoàn chỉnh",
        kind: "writing-scramble",
        points: 25,
        promptZh: "Sắp xếp các từ thành câu nói về lợi ích của tập thể thao:",
        pinyin: "Měitiān yùndòng duì shēntǐ hěn hǎo.",
        options: [
          { key: "t1", textZh: "对身体", pinyin: "duì shēntǐ" },
          { key: "t2", textZh: "很好", pinyin: "hěn hǎo" },
          { key: "t3", textZh: "每天运动", pinyin: "měitiān yùndòng" },
        ],
        tiles: [
          { id: "t1", textZh: "对身体", pinyin: "duì shēntǐ" },
          { id: "t2", textZh: "很好", pinyin: "hěn hǎo" },
          { id: "t3", textZh: "每天运动", pinyin: "měitiān yùndòng" },
        ],
        endingPunctuation: "。",
        answer: "每天运动对身体很好。",
        answerPinyin: "Měitiān yùndòng duì shēntǐ hěn hǎo.",
        answerVi: "Vận động mỗi ngày rất tốt cho sức khỏe.",
        explanation:
          "Cấu trúc «A + 对 + B + 很好/有帮助» dùng để nói việc A mang lại tác dụng tốt đối với B («对身体很好» = rất tốt cho sức khỏe).",
        testedWordIds: ["hsk2-003", "hsk2-004"],
      },
      {
        id: "hsk2-q11",
        number: 11,
        hskLevel: 2,
        section: "writing",
        partTitleZh: "第二部分：造句与写作",
        partTitleVi: "Phần 2: Đặt câu tiếng Trung với từ mục tiêu (AI chấm điểm)",
        kind: "writing-composition",
        points: 25,
        promptZh: "请用指定词语「希望」写一个完整的句子（至少 7 个汉字）：",
        pinyin: "Qǐng yòng zhǐdìng cíyǔ “xīwàng” xiě yí ge wánzhěng de jùzi:",
        promptVi:
          "Viết một câu tiếng Trung hoàn chỉnh có sử dụng từ «希望» (xīwàng — hy vọng, mong ước), tối thiểu 7 chữ Hán.",
        options: [],
        targetWord: {
          wordId: "hsk2-020",
          hanzi: "希望",
          pinyin: "xīwàng",
          meaning: "hy vọng, mong ước",
          pos: "Động từ / Danh từ",
          hskLevel: 2,
          exampleZh: "希望我们以后还能再见面。",
        },
        minChars: 7,
        answer: "希望我们以后还能再见面。",
        answerPinyin: "Xīwàng wǒmen yǐhòu hái néng zài jiànmiàn.",
        answerVi: "Hy vọng sau này chúng ta còn có thể gặp lại nhau.",
        explanation:
          "«希望» thường đứng đầu vế hoặc sau chủ ngữ, mang tân ngữ là một mệnh đề («希望你身体健康», «我希望通过HSK考试»).",
        testedWordIds: ["hsk2-020"],
      },
      {
        id: "hsk2-q12",
        number: 12,
        hskLevel: 2,
        section: "writing",
        partTitleZh: "第二部分：造句与写作",
        partTitleVi: "Phần 2: Đặt câu tiếng Trung với từ mục tiêu (AI chấm điểm)",
        kind: "writing-composition",
        points: 25,
        promptZh: "请用指定词语「旅游」写一句关于假期计划的话（至少 7 个汉字）：",
        pinyin: "Qǐng yòng zhǐdìng cíyǔ “lǚyóu” xiě yí jù guānyú jiàqī jìhuà de huà:",
        promptVi:
          "Viết một câu tiếng Trung về kế hoạch đi chơi/nghỉ lễ có sử dụng từ «旅游» (lǚyóu — du lịch), tối thiểu 7 chữ Hán.",
        options: [],
        targetWord: {
          wordId: "hsk2-001",
          hanzi: "旅游",
          pinyin: "lǚyóu",
          meaning: "du lịch",
          pos: "Động từ",
          hskLevel: 2,
          exampleZh: "暑假我们打算去云南旅游。",
        },
        minChars: 7,
        answer: "暑假我们打算去云南旅游。",
        answerPinyin: "Shǔjià wǒmen dǎsuàn qù Yúnnán lǚyóu.",
        answerVi: "Kỳ nghỉ hè chúng tôi dự định đi Vân Nam du lịch.",
        explanation:
          "Trong tiếng Trung, địa điểm đến phải đặt sau «去» và trước «旅游»: «去 + Địa điểm + 旅游» (không nói *旅游云南).",
        testedWordIds: ["hsk2-001"],
      },
    ],
  },

  // ============================================================================
  // HSK 3 MOCK EXAM (CEFR B1 — No Pinyin during exam, full Hanzi!)
  // ============================================================================
  {
    id: "hsk-mock-3",
    level: 3,
    code: "HSK 3",
    cefr: "B1",
    titleZh: "HSK（三级）标准全真模拟卷",
    titleVi: "Đề thi thử HSK 3 Chuẩn Quốc Tế (Nghe · Đọc · Viết)",
    durationMinutes: 35,
    officialFullDurationMinutes: 90,
    totalPoints: 300,
    passingScore: 180,
    showPinyinInExam: false,
    descriptionVi:
      "Mô phỏng đề thi HSK 3 chính thức (600 từ, lược bỏ Pinyin trên đề để rèn đọc mặt chữ Hán): câu chữ 把, cấu trúc 只要…就…, kế hoạch học tập, văn hóa và giải quyết vấn đề.",
    questions: [
      {
        id: "hsk3-q1",
        number: 1,
        hskLevel: 3,
        section: "listening",
        partTitleZh: "第一部分：听录音，判断对错",
        partTitleVi: "Phần 1: Nghe băng ghi âm, phán đoán Đúng / Sai",
        kind: "listening-tf",
        points: 25,
        audioScriptZh: "经过半年的努力学习，我终于听懂中文广播了。",
        audioPinyin: "Jīngguò bàn nián de nǔlì xuéxí, wǒ zhōngyú tīngdǒng Zhōngwén guǎngbō le.",
        promptZh: "他现在已经能听懂中文广播了。",
        pinyin: "Tā xiànzài yǐjīng néng tīngdǒng Zhōngwén guǎngbō le.",
        options: TF_OPTIONS,
        answer: "true",
        answerVi: "Sau nửa năm nỗ lực học tập, cuối cùng tôi đã nghe hiểu được đài tiếng Trung.",
        explanation:
          "Phó từ «终于» (cuối cùng thì) kết hợp bổ ngữ kết quả «听懂…了» khẳng định kết quả mong đợi đã đạt được → Chọn 对 (Đúng).",
        testedWordIds: ["hsk3-009", "hsk3-010"],
      },
      {
        id: "hsk3-q2",
        number: 2,
        hskLevel: 3,
        section: "listening",
        partTitleZh: "第一部分：听录音，判断对错",
        partTitleVi: "Phần 1: Nghe băng ghi âm, phán đoán Đúng / Sai",
        kind: "listening-tf",
        points: 25,
        audioScriptZh: "汉字看起来很难，其实很有规律，只要了解偏旁部首就容易记住。",
        audioPinyin:
          "Hànzì kàn qǐlái hěn nán, qíshí hěn yǒu guīlǜ, zhǐyào liǎojiě piānpáng bùshǒu jiù róngyì jìzhù.",
        promptZh: "说话人认为汉字一点儿规律也没有。",
        pinyin: "Shuōhuàrén rènwéi Hànzì yìdiǎnr guīlǜ yě méiyǒu.",
        options: TF_OPTIONS,
        answer: "false",
        answerVi:
          "Chữ Hán nhìn có vẻ khó nhưng thực ra rất có quy luật, chỉ cần hiểu bộ thủ là dễ nhớ.",
        explanation:
          "Chú ý phó từ chuyển ý «其实» (thực ra): người nói nhấn mạnh «其实很有规律» (thực ra rất có quy luật), trái ngược với «一点儿规律也没有» → Chọn 错 (Sai).",
        testedWordIds: ["hsk3-011"],
      },
      {
        id: "hsk3-q3",
        number: 3,
        hskLevel: 3,
        section: "listening",
        partTitleZh: "第二部分：听对话，选择正确答案",
        partTitleVi: "Phần 2: Nghe hội thoại 2 người, chọn đáp án đúng",
        kind: "listening-mcq",
        points: 25,
        audioScriptZh:
          "男：外面快要刮大风了，别忘了把卧室的窗户关上。 女：放心吧，我刚才已经关好了。 问：关于窗户，可以知道什么？",
        audioPinyin:
          "Nán: Wàimiàn kuàiyào guā dàfēng le, bié wàng le bǎ wòshì de chuānghu guānshàng. Nǚ: Fàngxīn ba, wǒ gāngcái yǐjīng guānhǎo le. Wèn: Guānyú chuānghu, kěyǐ zhīdào shénme?",
        promptZh: "关于窗户，可以知道什么？",
        pinyin: "Guānyú chuānghu, kěyǐ zhīdào shénme?",
        options: [
          { key: "A", textZh: "还没有关", pinyin: "hái méiyǒu guān" },
          { key: "B", textZh: "已经被女的关好了", pinyin: "yǐjīng bèi nǚ de guānhǎo le" },
          { key: "C", textZh: "坏了需要修", pinyin: "huài le xūyào xiū" },
          { key: "D", textZh: "男的正在打开窗户", pinyin: "nán de zhèngzài dǎkāi chuānghu" },
        ],
        answer: "B",
        answerVi: "Cửa sổ phòng ngủ đã được người nữ đóng kỹ vừa nãy rồi.",
        explanation:
          "Người nam nhắc đóng cửa sổ («把卧室的窗户关上»), người nữ đáp «我刚才已经关好了» (Vừa nãy tôi đã đóng kỹ rồi) → Đáp án B.",
        testedWordIds: ["hsk3-003"],
      },
      {
        id: "hsk3-q4",
        number: 4,
        hskLevel: 3,
        section: "listening",
        partTitleZh: "第二部分：听对话，选择正确答案",
        partTitleVi: "Phần 2: Nghe hội thoại 2 người, chọn đáp án đúng",
        kind: "listening-mcq",
        points: 25,
        audioScriptZh:
          "女：毕业以后你有什么打算？继续读研究生还是找工作？ 男：我决定先去一家互联网公司工作两年，以后再看。 问：男的毕业后决定做什么？",
        audioPinyin:
          "Nǚ: Bìyè yǐhòu nǐ yǒu shénme dǎsuàn? Jìxù dú yánjiūshēng háishì zhǎo gōngzuò? Nán: Wǒ juédìng xiān qù yì jiā hùliánwǎng gōngsī gōngzuò liǎng nián, yǐhòu zài kàn. Wèn: Nán de bìyè hòu juédìng zuò shénme?",
        promptZh: "男的毕业后决定做什么？",
        pinyin: "Nán de bìyè hòu juédìng zuò shénme?",
        options: [
          { key: "A", textZh: "马上读研究生", pinyin: "mǎshàng dú yánjiūshēng" },
          { key: "B", textZh: "出国留学", pinyin: "chūguó liúxué" },
          { key: "C", textZh: "先去互联网公司工作", pinyin: "xiān qù hùliánwǎng gōngsī gōngzuò" },
          { key: "D", textZh: "回家乡当老师", pinyin: "huí jiāxiāng dāng lǎoshī" },
        ],
        answer: "C",
        answerVi: "Người nam quyết định trước tiên đi làm tại một công ty Internet hai năm.",
        explanation:
          "Người nam trả lời rõ ràng bằng động từ «决定»: «我决定先去一家互联网公司工作两年» → Chọn C.",
        testedWordIds: ["hsk3-001", "hsk3-002"],
      },
      {
        id: "hsk3-q5",
        number: 5,
        hskLevel: 3,
        section: "reading",
        partTitleZh: "第一部分：选词填空",
        partTitleVi: "Phần 1: Chọn từ thích hợp điền vào chỗ trống",
        kind: "reading-fill",
        points: 25,
        promptZh: "晚上睡觉太晚会（   ）第二天学习和工作的精神。",
        pinyin: "Wǎnshang shuìjiào tài wǎn huì (   ) dì-èr tiān xuéxí hé gōngzuò de jīngshén.",
        options: [
          { key: "A", textZh: "参加", pinyin: "cānjiā" },
          { key: "B", textZh: "影响", pinyin: "yǐngxiǎng" },
          { key: "C", textZh: "关心", pinyin: "guānxīn" },
          { key: "D", textZh: "复习", pinyin: "fùxí" },
        ],
        answer: "B",
        answerVi: "Buổi tối đi ngủ quá muộn sẽ ảnh hưởng đến tinh thần học tập và làm việc ngày hôm sau.",
        explanation:
          "«影响» (ảnh hưởng, tác động) là động từ phù hợp duy nhất đi với tân ngữ «精神» trong ngữ cảnh thiếu ngủ.",
        testedWordIds: ["hsk3-007"],
      },
      {
        id: "hsk3-q6",
        number: 6,
        hskLevel: 3,
        section: "reading",
        partTitleZh: "第一部分：选词填空",
        partTitleVi: "Phần 1: Chọn từ thích hợp điền vào chỗ trống",
        kind: "reading-fill",
        points: 25,
        promptZh: "这个图书馆的阅读（   ）非常安静，周末很多人来这里看书。",
        pinyin: "Zhège túshūguǎn de yuèdú (   ) fēicháng ānjìng, zhōumò hěn duō rén lái zhèlǐ kàn shū.",
        options: [
          { key: "A", textZh: "办法", pinyin: "bànfǎ" },
          { key: "B", textZh: "环境", pinyin: "huánjìng" },
          { key: "C", textZh: "历史", pinyin: "lìshǐ" },
          { key: "D", textZh: "变化", pinyin: "biànhuà" },
        ],
        answer: "B",
        answerVi: "Môi trường đọc sách của thư viện này rất yên tĩnh, cuối tuần nhiều người đến đây đọc sách.",
        explanation:
          "Cụm danh từ chuẩn «阅读环境 / 学习环境» (môi trường đọc sách / học tập) đi với vị ngữ tính từ «非常安静» (vô cùng yên tĩnh).",
        testedWordIds: ["hsk3-005"],
      },
      {
        id: "hsk3-q7",
        number: 7,
        hskLevel: 3,
        section: "reading",
        partTitleZh: "第二部分：排列顺序",
        partTitleVi: "Phần 2: Sắp xếp các mệnh đề A, B, C theo trật tự tự nhiên",
        kind: "reading-order",
        points: 25,
        promptZh: "请把下列三句话排列成通顺的一段话：",
        pinyin: "Qǐng bǎ xiàliè sān jù huà páiliè chéng tōngshùn de yí duàn huà:",
        clauses: [
          { key: "A", textZh: "只要每天睡前坚持复习十分钟", pinyin: "zhǐyào měitiān shuìqián jiānchí fùxí shí fēnzhōng" },
          { key: "B", textZh: "很多人觉得背汉字容易忘", pinyin: "hěn duō rén juéde bèi Hànzì róngyì wàng" },
          { key: "C", textZh: "就能大大提高记忆效果", pinyin: "jiù néng dàdà tígāo jìyì xiàoguǒ" },
        ],
        options: [
          { key: "A", textZh: "B → A → C", pinyin: "B - A - C" },
          { key: "B", textZh: "A → B → C", pinyin: "A - B - C" },
          { key: "C", textZh: "C → A → B", pinyin: "C - A - B" },
          { key: "D", textZh: "B → C → A", pinyin: "B - C - A" },
        ],
        answer: "A",
        answerVi:
          "Nhiều người thấy học thuộc chữ Hán dễ quên (B); chỉ cần kiên trì ôn tập 10 phút trước khi ngủ mỗi ngày (A), thì sẽ nâng cao rõ rệt hiệu quả ghi nhớ (C).",
        explanation:
          "Câu (B) nêu vấn đề thực tế; câu (A) và (C) gắn kết chặt chẽ bằng cấu trúc điều kiện đủ «只要…，就…» → Thứ tự chuẩn là B → A → C.",
        testedWordIds: ["hsk3-019", "hsk3-020"],
      },
      {
        id: "hsk3-q8",
        number: 8,
        hskLevel: 3,
        section: "reading",
        partTitleZh: "第三部分：阅读理解",
        partTitleVi: "Phần 3: Đọc đoạn văn ngắn và chọn đáp án đúng",
        kind: "reading-passage",
        points: 25,
        passageZh:
          "最近几年，我的家乡发生了很大的变化。以前去市中心要坐一个多小时的公共汽车，现在新修了地铁，只要二十分钟就到了，上下班既快又方便。",
        passagePinyin:
          "Zuìjìn jǐ nián, wǒ de jiāxiāng fāshēng le hěn dà de biànhuà. Yǐqián qù shìzhōngxīn yào zuò yí ge duō xiǎoshí de gōnggòng qìchē, xiànzài xīn xiū le dìtiě, zhǐyào èrshí fēnzhōng jiù dào le, shàngxiàbān jì kuài yòu fāngbiàn.",
        promptZh: "现在从家乡去市中心需要多长时间？",
        pinyin: "Xiànzài cóng jiāxiāng qù shìzhōngxīn xūyào duō cháng shíjiān?",
        options: [
          { key: "A", textZh: "十分钟", pinyin: "shí fēnzhōng" },
          { key: "B", textZh: "二十分钟", pinyin: "èrshí fēnzhōng" },
          { key: "C", textZh: "四十分钟", pinyin: "sìshí fēnzhōng" },
          { key: "D", textZh: "一个多小时", pinyin: "yí ge duō xiǎoshí" },
        ],
        answer: "B",
        answerVi: "Hiện nay đi tàu điện ngầm vào trung tâm thành phố chỉ mất 20 phút.",
        explanation:
          "Đề hỏi «现在» (hiện nay): đoạn văn ghi rõ «现在新修了地铁，只要二十分钟就到了» (chỉ mất 20 phút). Đáp án D («一个多小时») là thời gian trước kia («以前»).",
        testedWordIds: ["hsk3-017", "hsk3-018"],
      },
      {
        id: "hsk3-q9",
        number: 9,
        hskLevel: 3,
        section: "writing",
        partTitleZh: "第一部分：连词成句",
        partTitleVi: "Phần 1: Sắp xếp các từ cho sẵn thành câu hoàn chỉnh",
        kind: "writing-scramble",
        points: 25,
        promptZh: "Sắp xếp thành câu chữ 把 (bǎ) hoàn chỉnh:",
        pinyin: "Qǐng bǎ jīntiān de shēngcí xiě zài bǐjìběn shàng.",
        options: [
          { key: "t1", textZh: "写在笔记本上", pinyin: "xiě zài bǐjìběn shàng" },
          { key: "t2", textZh: "今天的生词", pinyin: "jīntiān de shēngcí" },
          { key: "t3", textZh: "请把", pinyin: "qǐng bǎ" },
        ],
        tiles: [
          { id: "t1", textZh: "写在笔记本上", pinyin: "xiě zài bǐjìběn shàng" },
          { id: "t2", textZh: "今天的生词", pinyin: "jīntiān de shēngcí" },
          { id: "t3", textZh: "请把", pinyin: "qǐng bǎ" },
        ],
        endingPunctuation: "。",
        answer: "请把今天的生词写在笔记本上。",
        answerPinyin: "Qǐng bǎ jīntiān de shēngcí xiě zài bǐjìběn shàng.",
        answerVi: "Xin hãy viết từ mới của hôm nay vào cuốn sổ tay.",
        explanation:
          "Công thức câu chữ 把: «请把 + Tân ngữ xác định (今天的生词) + Động từ (写) + Bổ ngữ chỉ đích đến (在笔记本上)».",
        testedWordIds: ["hsk3-003"],
      },
      {
        id: "hsk3-q10",
        number: 10,
        hskLevel: 3,
        section: "writing",
        partTitleZh: "第一部分：连词成句",
        partTitleVi: "Phần 1: Sắp xếp các từ cho sẵn thành câu hoàn chỉnh",
        kind: "writing-scramble",
        points: 25,
        promptZh: "Sắp xếp thành câu bày tỏ niềm yêu thích văn hóa:",
        pinyin: "Wǒ duì Zhōngguó chuántǒng wénhuà hěn gǎn xìngqù.",
        options: [
          { key: "t1", textZh: "很感兴趣", pinyin: "hěn gǎn xìngqù" },
          { key: "t2", textZh: "中国传统文化", pinyin: "Zhōngguó chuántǒng wénhuà" },
          { key: "t3", textZh: "我对", pinyin: "wǒ duì" },
        ],
        tiles: [
          { id: "t1", textZh: "很感兴趣", pinyin: "hěn gǎn xìngqù" },
          { id: "t2", textZh: "中国传统文化", pinyin: "Zhōngguó chuántǒng wénhuà" },
          { id: "t3", textZh: "我对", pinyin: "wǒ duì" },
        ],
        endingPunctuation: "。",
        answer: "我对中国传统文化很感兴趣。",
        answerPinyin: "Wǒ duì Zhōngguó chuántǒng wénhuà hěn gǎn xìngqù.",
        answerVi: "Tôi rất có hứng thú với văn hóa truyền thống Trung Quốc.",
        explanation:
          "Mẫu câu trọng tâm HSK 3: «A + 对 + B + (很)感兴趣» = A rất có hứng thú/quan tâm đến B.",
        testedWordIds: ["hsk3-013"],
      },
      {
        id: "hsk3-q11",
        number: 11,
        hskLevel: 3,
        section: "writing",
        partTitleZh: "第二部分：造句与写作",
        partTitleVi: "Phần 2: Đặt câu tiếng Trung với từ mục tiêu (AI chấm điểm)",
        kind: "writing-composition",
        points: 25,
        promptZh: "请用指定词语「习惯」造一个完整的句子（至少 8 个汉字）：",
        pinyin: "Qǐng yòng zhǐdìng cíyǔ “xíguàn” zào yí ge wánzhěng de jùzi:",
        promptVi:
          "Viết một câu tiếng Trung hoàn chỉnh có sử dụng từ «习惯» (xíguàn — quen với / thói quen), tối thiểu 8 chữ Hán.",
        options: [],
        targetWord: {
          wordId: "hsk3-004",
          hanzi: "习惯",
          pinyin: "xíguàn",
          meaning: "quen với; thói quen",
          pos: "Động từ / Danh từ",
          hskLevel: 3,
          exampleZh: "我已经习惯早起学习了。",
        },
        minChars: 8,
        answer: "我已经习惯早起学习了。",
        answerPinyin: "Wǒ yǐjīng xíguàn zǎoqǐ xuéxí le.",
        answerVi: "Tôi đã quen với việc dậy sớm học bài rồi.",
        explanation:
          "«习惯» vừa làm động từ («习惯 + Động từ/Danh từ» = quen với việc gì), vừa làm danh từ («好习惯» = thói quen tốt).",
        testedWordIds: ["hsk3-004"],
      },
      {
        id: "hsk3-q12",
        number: 12,
        hskLevel: 3,
        section: "writing",
        partTitleZh: "第二部分：造句与写作",
        partTitleVi: "Phần 2: Đặt câu tiếng Trung với từ mục tiêu (AI chấm điểm)",
        kind: "writing-composition",
        points: 25,
        promptZh: "请用指定词语「解决」写一句关于处理问题的话（至少 8 个汉字）：",
        pinyin: "Qǐng yòng zhǐdìng cíyǔ “jiějué” xiě yí jù guānyú chǔlǐ wèntí de huà:",
        promptVi:
          "Viết một câu tiếng Trung có sử dụng động từ «解决» (jiějué — giải quyết), tối thiểu 8 chữ Hán.",
        options: [],
        targetWord: {
          wordId: "hsk3-015",
          hanzi: "解决",
          pinyin: "jiějué",
          meaning: "giải quyết",
          pos: "Động từ",
          hskLevel: 3,
          exampleZh: "我们一起商量怎么解决这个问题吧。",
        },
        minChars: 8,
        answer: "我们一起商量怎么解决这个问题吧。",
        answerPinyin: "Wǒmen yìqǐ shāngliang zěnme jiějué zhège wèntí ba.",
        answerVi: "Chúng ta cùng bàn bạc xem giải quyết vấn đề này thế nào nhé.",
        explanation:
          "«解决» thường đi kèm các danh từ như «问题» (vấn đề), «困难» (khó khăn) hoặc «矛盾» (mâu thuẫn).",
        testedWordIds: ["hsk3-015"],
      },
    ],
  },

  // ============================================================================
  // HSK 4 MOCK EXAM (CEFR B2)
  // ============================================================================
  {
    id: "hsk-mock-4",
    level: 4,
    code: "HSK 4",
    cefr: "B2",
    titleZh: "HSK（四级）标准全真模拟卷",
    titleVi: "Đề thi thử HSK 4 Chuẩn Quốc Tế (Nghe · Đọc · Viết)",
    durationMinutes: 45,
    officialFullDurationMinutes: 105,
    totalPoints: 300,
    passingScore: 180,
    showPinyinInExam: false,
    descriptionVi:
      "Đề thi thử HSK 4 cấp độ Trung - Cao cấp (1.200 từ, chuẩn điều kiện tuyển sinh Đại học Trung Quốc): thảo luận công sở, tích lũy kinh nghiệm, cấu trúc 不仅…而且… và 无论…都….",
    questions: [
      {
        id: "hsk4-q1",
        number: 1,
        hskLevel: 4,
        section: "listening",
        partTitleZh: "第一部分：听录音，判断对错",
        partTitleVi: "Phần 1: Nghe băng ghi âm, phán đoán Đúng / Sai",
        kind: "listening-tf",
        points: 25,
        audioScriptZh:
          "适当的压力并不是坏事，只要学会调整，它完全可以变成我们前进的动力。",
        audioPinyin:
          "Shìdàng de yālì bìng bú shì huàishì, zhǐyào xuéhuì tiáozhěng, tā wánquán kěyǐ biànchéng wǒmen qiánjìn de dònglì.",
        promptZh: "适当的压力有时候能帮助人们进步。",
        pinyin: "Shìdàng de yālì yǒushíhou néng bāngzhù rénmen jìnbù.",
        options: TF_OPTIONS,
        answer: "true",
        answerVi:
          "Áp lực vừa phải không hẳn là chuyện xấu, chỉ cần biết điều chỉnh thì hoàn toàn có thể biến thành động lực tiến bước.",
        explanation:
          "Ý «变成我们前进的动力» (trở thành động lực tiến lên) tương đương với «帮助人们进步» (giúp con người tiến bộ) → Chọn 对 (Đúng).",
        testedWordIds: ["hsk4-003"],
      },
      {
        id: "hsk4-q2",
        number: 2,
        hskLevel: 4,
        section: "listening",
        partTitleZh: "第一部分：听录音，判断对错",
        partTitleVi: "Phần 1: Nghe băng ghi âm, phán đoán Đúng / Sai",
        kind: "listening-tf",
        points: 25,
        audioScriptZh:
          "词汇量需要一天一天地积累，想在几天之内背完所有单词是不现实的。",
        audioPinyin:
          "Cíhuìliàng xūyào yì tiān yì tiān de jīlěi, xiǎng zài jǐ tiān zhīnèi bèiwán suǒyǒu dāncí shì bú xiànshí de.",
        promptZh: "背单词不需要每天坚持，几天就能全部背完。",
        pinyin: "Bèi dāncí bù xūyào měitiān jiānchí, jǐ tiān jiù néng quánbù bèiwán.",
        options: TF_OPTIONS,
        answer: "false",
        answerVi:
          "Vốn từ vựng cần tích lũy từng ngày, muốn học thuộc hết từ vựng trong vài ngày là thiếu thực tế.",
        explanation:
          "Băng nhấn mạnh việc học hết trong vài ngày là «不现实的» (không thực tế) và phải «一天一天地积累» (tích lũy từng ngày), nên nhận định trên sai → Chọn 错 (Sai).",
        testedWordIds: ["hsk4-004", "hsk4-008"],
      },
      {
        id: "hsk4-q3",
        number: 3,
        hskLevel: 4,
        section: "listening",
        partTitleZh: "第二部分：听对话，选择正确答案",
        partTitleVi: "Phần 2: Nghe hội thoại 2 người, chọn đáp án đúng",
        kind: "listening-mcq",
        points: 25,
        audioScriptZh:
          "男：听说这次的新产品项目交给你负责了，恭喜你啊！ 女：谢谢！虽然挑战很大，但这是一次难得的锻炼机会，我会尽力的。 问：女的对这个新项目是什么态度？",
        audioPinyin:
          "Nán: Tīngshuō zhè cì de xīn chǎnpǐn xiàngmù jiāogěi nǐ fùzé le, gōngxǐ nǐ a! Nǚ: Xièxie! Suīrán tiǎozhàn hěn dà, dàn zhè shì yí cì nándé de duànliàn jīhuì, wǒ huì jìnlì de. Wèn: Nǚ de duì zhège xīn xiàngmù shì shénme tàidù?",
        promptZh: "女的对这个新项目是什么态度？",
        pinyin: "Nǚ de duì zhège xīn xiàngmù shì shénme tàidù?",
        options: [
          { key: "A", textZh: "打算马上放弃", pinyin: "dǎsuàn mǎshàng fàngqì" },
          { key: "B", textZh: "积极珍惜并愿意尽力", pinyin: "jījí zhēnxī bìng yuànyì jìnlì" },
          { key: "C", textZh: "觉得完全没有挑战", pinyin: "juéde wánquán méiyǒu tiǎozhàn" },
          { key: "D", textZh: "不想负责这个项目", pinyin: "bù xiǎng fùzé zhège xiàngmù" },
        ],
        answer: "B",
        answerVi: "Người nữ trân trọng cơ hội rèn luyện hiếm có này và sẵn sàng dốc hết sức.",
        explanation:
          "Người nữ coi đây là «一次难得的锻炼机会» (cơ hội rèn luyện hiếm có) và khẳng định «我会尽力的» (tôi sẽ cố hết sức) → Thái độ tích cực ở đáp án B.",
        testedWordIds: ["hsk4-005", "hsk4-007", "hsk4-017"],
      },
      {
        id: "hsk4-q4",
        number: 4,
        hskLevel: 4,
        section: "listening",
        partTitleZh: "第二部分：听对话，选择正确答案",
        partTitleVi: "Phần 2: Nghe hội thoại 2 người, chọn đáp án đúng",
        kind: "listening-mcq",
        points: 25,
        audioScriptZh:
          "女：你的汉语发音怎么这么准确？有什么好方法吗？ 男：我每天跟着标准录音朗读二十分钟，录下自己的声音再对比修改。 问：男的是怎么练习发音的？",
        audioPinyin:
          "Nǚ: Nǐ de Hànyǔ fāyīn zěnme zhème zhǔnquè? Yǒu shénme hǎo fāngfǎ ma? Nán: Wǒ měitiān gēnzhe biāozhǔn lùyīn lǎngdú èrshí fēnzhōng, lùxià zìjǐ de shēngyīn zài duìbǐ xiūgǎi. Wèn: Nán de shì zěnme liànxí fāyīn de?",
        promptZh: "男的是怎么练习发音的？",
        pinyin: "Nán de shì zěnme liànxí fāyīn de?",
        options: [
          { key: "A", textZh: "只看语法书不开口", pinyin: "zhǐ kàn yǔfǎ shū bù kāikǒu" },
          { key: "B", textZh: "跟读标准录音并录音对比", pinyin: "gēndú biāozhǔn lùyīn bìng lùyīn duìbǐ" },
          { key: "C", textZh: "每周只练习一次", pinyin: "měi zhōu zhǐ liànxí yí cì" },
          { key: "D", textZh: "请私人翻译帮忙写稿", pinyin: "qǐng sīrén fānyì bāngmáng xiě gǎo" },
        ],
        answer: "B",
        answerVi: "Người nam đọc nhại theo băng chuẩn 20 phút mỗi ngày rồi thu âm giọng mình để đối chiếu sửa lỗi.",
        explanation:
          "Người nam chia sẻ bí quyết: «跟着标准录音朗读…录下自己的声音再对比修改» → Khớp chính xác với đáp án B.",
        testedWordIds: ["hsk4-018"],
      },
      {
        id: "hsk4-q5",
        number: 5,
        hskLevel: 4,
        section: "reading",
        partTitleZh: "第一部分：选词填空",
        partTitleVi: "Phần 1: Chọn từ thích hợp điền vào chỗ trống",
        kind: "reading-fill",
        points: 25,
        promptZh: "只有找到真正（   ）自己的学习方法，才能事半功倍。",
        pinyin: "Zhǐyǒu zhǎodào zhēnzhèng (   ) zìjǐ de xuéxí fāngfǎ, cái néng shìbàn-gōngbèi.",
        options: [
          { key: "A", textZh: "适合", pinyin: "shìhé" },
          { key: "B", textZh: "丰富", pinyin: "fēngfù" },
          { key: "C", textZh: "结果", pinyin: "jiéguǒ" },
          { key: "D", textZh: "原因", pinyin: "yuányīn" },
        ],
        answer: "A",
        answerVi: "Chỉ khi tìm được phương pháp học thực sự phù hợp với bản thân thì mới đạt hiệu quả gấp đôi.",
        explanation:
          "Chỗ trống đứng trước đại từ «自己» cần một ngoại động từ mang tân ngữ trực tiếp: «适合自己» (phù hợp với bản thân). Lưu ý phân biệt với tính từ «合适» không mang tân ngữ.",
        testedWordIds: ["hsk4-009"],
      },
      {
        id: "hsk4-q6",
        number: 6,
        hskLevel: 4,
        section: "reading",
        partTitleZh: "第一部分：选词填空",
        partTitleVi: "Phần 1: Chọn từ thích hợp điền vào chỗ trống",
        kind: "reading-fill",
        points: 25,
        promptZh: "从小（   ）每天阅读半小时的好习惯，会让孩子受益终身。",
        pinyin: "Cóngxiǎo (   ) měitiān yuèdú bàn xiǎoshí de hǎo xíguàn, huì ràng háizi shòuyì zhōngshēn.",
        options: [
          { key: "A", textZh: "放弃", pinyin: "fàngqì" },
          { key: "B", textZh: "交流", pinyin: "jiāoliú" },
          { key: "C", textZh: "养成", pinyin: "yǎngchéng" },
          { key: "D", textZh: "值得", pinyin: "zhídé" },
        ],
        answer: "C",
        answerVi: "Hình thành thói quen tốt đọc sách nửa tiếng mỗi ngày từ nhỏ sẽ mang lại lợi ích suốt đời cho trẻ.",
        explanation:
          "Cụm kết hợp từ vựng cố định (collocation) tần suất cực cao trong HSK 4: «养成…的习惯» (rèn luyện / hình thành thói quen...).",
        testedWordIds: ["hsk4-016"],
      },
      {
        id: "hsk4-q7",
        number: 7,
        hskLevel: 4,
        section: "reading",
        partTitleZh: "第二部分：排列顺序",
        partTitleVi: "Phần 2: Sắp xếp các mệnh đề A, B, C theo trật tự tự nhiên",
        kind: "reading-order",
        points: 25,
        promptZh: "请把下列三句话排列成通顺的一段话：",
        pinyin: "Qǐng bǎ xiàliè sān jù huà páiliè chéng tōngshùn de yí duàn huà:",
        clauses: [
          { key: "A", textZh: "而且对当地的历史文化也非常了解", pinyin: "érqiě duì dāngdì de lìshǐ wénhuà yě fēicháng liǎojiě" },
          { key: "B", textZh: "因此大家都很喜欢请他当导游", pinyin: "yīncǐ dàjiā dōu hěn xǐhuan qǐng tā dāng dǎoyóu" },
          { key: "C", textZh: "林先生不仅能说一口流利的汉语", pinyin: "Lín xiānsheng bùjǐn néng shuō yì kǒu liúlì de Hànyǔ" },
        ],
        options: [
          { key: "A", textZh: "C → A → B", pinyin: "C - A - B" },
          { key: "B", textZh: "A → C → B", pinyin: "A - C - B" },
          { key: "C", textZh: "C → B → A", pinyin: "C - B - A" },
          { key: "D", textZh: "B → C → A", pinyin: "B - C - A" },
        ],
        answer: "A",
        answerVi:
          "Anh Lâm không những nói tiếng Trung lưu loát (C), mà còn rất am hiểu văn hóa lịch sử bản địa (A), do đó mọi người đều thích nhờ anh làm hướng dẫn viên (B).",
        explanation:
          "Liên từ tăng tiến «不仅…» ở (C) đi cặp với «而且…» ở (A), sau đó dẫn đến hệ quả «因此…» (do đó) ở (B) → Thứ tự C → A → B.",
        testedWordIds: ["hsk4-001", "hsk4-002"],
      },
      {
        id: "hsk4-q8",
        number: 8,
        hskLevel: 4,
        section: "reading",
        partTitleZh: "第三部分：阅读理解",
        partTitleVi: "Phần 3: Đọc đoạn văn ngắn và chọn đáp án đúng",
        kind: "reading-passage",
        points: 25,
        passageZh:
          "很多人羡慕别人取得的成功，却很少注意到他们背后付出的汗水。其实，失败和困难并不可怕，关键是要认真分析错误的原因，不断积累经验。只要方向正确并且坚持到底，努力的过程本身就非常值得珍惜。",
        passagePinyin:
          "Hěn duō rén xiànmù biérén qǔdé de chénggōng, què hěn shǎo zhùyì dào tāmen bèihòu fùchū de hànshuǐ. Qíshí, shībài hé kùnnan bìng bù kěpà, guānjiàn shì yào rènzhēn fēnxī cuòwù de yuányīn, búduàn jīlěi jīngyàn. Zhǐyào fāngxiàng zhèngquè bìngqiě jiānchí dàodǐ, nǔlì de guòchéng běnshēn jiù fēicháng zhídé zhēnxī.",
        promptZh: "这段话主要想告诉我们什么？",
        pinyin: "Zhè duàn huà zhǔyào xiǎng gàosu wǒmen shénme?",
        options: [
          { key: "A", textZh: "成功完全靠运气和机会", pinyin: "chénggōng wánquán kào yùnqì hé jīhuì" },
          { key: "B", textZh: "遇到失败应该立刻换方向", pinyin: "yùdào shībài yīnggāi lìkè huàn fāngxiàng" },
          { key: "C", textZh: "要从错误中积累经验并坚持努力", pinyin: "yào cóng cuòwù zhōng jīlěi jīngyàn bìng jiānchí nǔlì" },
          { key: "D", textZh: "结果比努力的过程重要得多", pinyin: "jiéguǒ bǐ nǔlì de guòchéng zhòngyào de duō" },
        ],
        answer: "C",
        answerVi: "Cần phân tích nguyên nhân lỗi sai để tích lũy kinh nghiệm và kiên trì nỗ lực đến cùng.",
        explanation:
          "Ý trọng tâm nằm ở hai câu sau: «关键是要认真分析错误的原因，不断积累经验» và «坚持到底» → Đáp án C tóm lược chính xác thông điệp đoạn văn.",
        testedWordIds: ["hsk4-001", "hsk4-004", "hsk4-006", "hsk4-012", "hsk4-015"],
      },
      {
        id: "hsk4-q9",
        number: 9,
        hskLevel: 4,
        section: "writing",
        partTitleZh: "第一部分：连词成句",
        partTitleVi: "Phần 1: Sắp xếp các từ cho sẵn thành câu hoàn chỉnh",
        kind: "writing-scramble",
        points: 25,
        promptZh: "Sắp xếp thành câu sử dụng cấu trúc vô điều kiện 无论…都…:",
        pinyin: "Wúlùn yùdào shénme kùnnan wǒmen dōu búyào fàngqì.",
        options: [
          { key: "t1", textZh: "都不要放弃", pinyin: "dōu búyào fàngqì" },
          { key: "t2", textZh: "什么困难", pinyin: "shénme kùnnan" },
          { key: "t3", textZh: "无论遇到", pinyin: "wúlùn yùdào" },
          { key: "t4", textZh: "我们", pinyin: "wǒmen" },
        ],
        tiles: [
          { id: "t1", textZh: "都不要放弃", pinyin: "dōu búyào fàngqì" },
          { id: "t2", textZh: "什么困难", pinyin: "shénme kùnnan" },
          { id: "t3", textZh: "无论遇到", pinyin: "wúlùn yùdào" },
          { id: "t4", textZh: "我们", pinyin: "wǒmen" },
        ],
        endingPunctuation: "。",
        answer: "无论遇到什么困难我们都不要放弃。",
        acceptedAnswers: ["我们无论遇到什么困难都不要放弃。"],
        answerPinyin: "Wúlùn yùdào shénme kùnnan, wǒmen dōu búyào fàngqì.",
        answerVi: "Bất luận gặp phải khó khăn gì, chúng ta đều đừng từ bỏ.",
        explanation:
          "Cấu trúc HSK 4 «无论 + Cụm nghi vấn (遇到什么困难)，Chủ ngữ (我们) + 都 + Vị ngữ (不要放弃)».",
        testedWordIds: ["hsk4-017"],
      },
      {
        id: "hsk4-q10",
        number: 10,
        hskLevel: 4,
        section: "writing",
        partTitleZh: "第一部分：连词成句",
        partTitleVi: "Phần 1: Sắp xếp các từ cho sẵn thành câu hoàn chỉnh",
        kind: "writing-scramble",
        points: 25,
        promptZh: "Sắp xếp thành câu nhận xét về kinh nghiệm chuyên môn:",
        pinyin: "Tā zài ruǎnjiàn kāifā fāngmiàn yǒu fēngfù de jīngyàn.",
        options: [
          { key: "t1", textZh: "有丰富的经验", pinyin: "yǒu fēngfù de jīngyàn" },
          { key: "t2", textZh: "他在", pinyin: "tā zài" },
          { key: "t3", textZh: "软件开发方面", pinyin: "ruǎnjiàn kāifā fāngmiàn" },
        ],
        tiles: [
          { id: "t1", textZh: "有丰富的经验", pinyin: "yǒu fēngfù de jīngyàn" },
          { id: "t2", textZh: "他在", pinyin: "tā zài" },
          { id: "t3", textZh: "软件开发方面", pinyin: "ruǎnjiàn kāifā fāngmiàn" },
        ],
        endingPunctuation: "。",
        answer: "他在软件开发方面有丰富的经验。",
        answerPinyin: "Tā zài ruǎnjiàn kāifā fāngmiàn yǒu fēngfù de jīngyàn.",
        answerVi: "Anh ấy có kinh nghiệm phong phú trong lĩnh vực phát triển phần mềm.",
        explanation:
          "Khung giới từ chỉ phạm vi chuyên môn: «Chủ ngữ + 在 + …方面 + 有丰富的经验».",
        testedWordIds: ["hsk4-001", "hsk4-014"],
      },
      {
        id: "hsk4-q11",
        number: 11,
        hskLevel: 4,
        section: "writing",
        partTitleZh: "第二部分：造句与写作",
        partTitleVi: "Phần 2: Đặt câu tiếng Trung với từ mục tiêu (AI chấm điểm)",
        kind: "writing-composition",
        points: 25,
        promptZh: "请用指定词语「坚持」写一句关于学习语言或锻炼的话（至少 9 个汉字）：",
        pinyin: "Qǐng yòng zhǐdìng cíyǔ “jiānchí” xiě yí jù guānyú xuéxí yǔyán huò duànliàn de huà:",
        promptVi:
          "Viết một câu tiếng Trung bàn về học ngoại ngữ hoặc rèn luyện có sử dụng từ «坚持» (jiānchí — kiên trì), tối thiểu 9 chữ Hán.",
        options: [],
        targetWord: {
          wordId: "hsk4-004",
          hanzi: "坚持",
          pinyin: "jiānchí",
          meaning: "kiên trì, bền bỉ",
          pos: "Động từ",
          hskLevel: 4,
          exampleZh: "学习语言最重要的是每天坚持。",
        },
        minChars: 9,
        answer: "学习语言最重要的是每天坚持。",
        answerPinyin: "Xuéxí yǔyán zuì zhòngyào de shì měitiān jiānchí.",
        answerVi: "Điều quan trọng nhất khi học ngôn ngữ là kiên trì mỗi ngày.",
        explanation:
          "«坚持» có thể đứng độc lập làm vị ngữ hoặc đi trước động từ khác («坚持练习口语», «坚持到底»).",
        testedWordIds: ["hsk4-004"],
      },
      {
        id: "hsk4-q12",
        number: 12,
        hskLevel: 4,
        section: "writing",
        partTitleZh: "第二部分：造句与写作",
        partTitleVi: "Phần 2: Đặt câu tiếng Trung với từ mục tiêu (AI chấm điểm)",
        kind: "writing-composition",
        points: 25,
        promptZh: "请用指定词语「值得」写一句推荐书籍、电影或旅行的话（至少 9 个汉字）：",
        pinyin: "Qǐng yòng zhǐdìng cíyǔ “zhídé” xiě yí jù tuījiàn shūjí, diànyǐng huò lǚxíng de huà:",
        promptVi:
          "Viết một câu giới thiệu sách, phim hoặc trải nghiệm đáng giá có sử dụng từ «值得» (zhídé — đáng, xứng đáng), tối thiểu 9 chữ Hán.",
        options: [],
        targetWord: {
          wordId: "hsk4-015",
          hanzi: "值得",
          pinyin: "zhídé",
          meaning: "đáng, xứng đáng",
          pos: "Động từ",
          hskLevel: 4,
          exampleZh: "这部纪录片很值得看第二遍。",
        },
        minChars: 9,
        answer: "这部纪录片很值得看第二遍。",
        answerPinyin: "Zhè bù jìlùpiàn hěn zhídé kàn dì-èr biàn.",
        answerVi: "Bộ phim tài liệu này rất đáng xem lại lần thứ hai.",
        explanation:
          "«值得» nhận động từ/cụm động từ làm tân ngữ mang ý nghĩa bị động tự nhiên («值得一看», «值得我们学习»).",
        testedWordIds: ["hsk4-015"],
      },
    ],
  },

  // ============================================================================
  // HSK 5 MOCK EXAM (CEFR C1)
  // ============================================================================
  {
    id: "hsk-mock-5",
    level: 5,
    code: "HSK 5",
    cefr: "C1",
    titleZh: "HSK（五级）标准全真模拟卷",
    titleVi: "Đề thi thử HSK 5 Chuẩn Quốc Tế (Nghe · Đọc · Viết)",
    durationMinutes: 55,
    officialFullDurationMinutes: 125,
    totalPoints: 300,
    passingScore: 180,
    showPinyinInExam: false,
    descriptionVi:
      "Đề thi thử HSK 5 cấp độ Cao cấp (2.500 từ): đọc hiểu báo chí kinh tế - xã hội, tâm lý học, phân biệt sắc thái từ đồng nghĩa và viết nghị luận với 尽管…仍然….",
    questions: [
      {
        id: "hsk5-q1",
        number: 1,
        hskLevel: 5,
        section: "listening",
        partTitleZh: "第一部分：听录音，判断对错",
        partTitleVi: "Phần 1: Nghe băng ghi âm, phán đoán Đúng / Sai",
        kind: "listening-tf",
        points: 25,
        audioScriptZh:
          "企业在追求生产速度与商业规模的同时，绝对不能忽视产品的质量与细节。",
        audioPinyin:
          "Qǐyè zài zhuīqiú shēngchǎn sùdù yǔ shāngyè guīmó de tóngshí, juéduì bù néng hūshì chǎnpǐn de zhìliàng yǔ xìjié.",
        promptZh: "为了提高速度，企业可以暂时忽略产品质量。",
        pinyin: "Wèile tígāo sùdù, qǐyè kěyǐ zànshí hūlüè chǎnpǐn zhìliàng.",
        options: TF_OPTIONS,
        answer: "false",
        answerVi:
          "Khi theo đuổi tốc độ sản xuất và quy mô thương mại, doanh nghiệp tuyệt đối không được xem nhẹ chất lượng và chi tiết sản phẩm.",
        explanation:
          "Băng khẳng định «绝对不能忽视产品的质量» (tuyệt đối không được xem nhẹ chất lượng sản phẩm), trái ngược hoàn toàn với «可以暂时忽略» → Chọn 错 (Sai).",
        testedWordIds: ["hsk5-008", "hsk5-014"],
      },
      {
        id: "hsk5-q2",
        number: 2,
        hskLevel: 5,
        section: "listening",
        partTitleZh: "第一部分：听录音，判断对错",
        partTitleVi: "Phần 1: Nghe băng ghi âm, phán đoán Đúng / Sai",
        kind: "listening-tf",
        points: 25,
        audioScriptZh:
          "保持乐观平和的心态，有助于我们在面临挑战时克服焦虑、发挥最佳水平。",
        audioPinyin:
          "Bǎochí lèguān pínghé de xīntài, yǒuzhùyú wǒmen zài miànlín tiǎozhàn shí kèfú jiāolǜ, fāhuī zuìjiā shuǐpíng.",
        promptZh: "积极的心态能帮助人们更好地应对挑战。",
        pinyin: "Jījí de xīntài néng bāngzhù rénmen gèng hǎo de yìngduì tiǎozhàn.",
        options: TF_OPTIONS,
        answer: "true",
        answerVi:
          "Giữ tâm thế lạc quan điềm tĩnh giúp chúng ta vượt qua lo âu và phát huy phong độ tốt nhất khi đối mặt thử thách.",
        explanation:
          "«乐观平和的心态» tương ứng «积极的心态», còn «面临挑战时克服焦虑» tương ứng «更好地应对挑战» → Chọn 对 (Đúng).",
        testedWordIds: ["hsk5-004", "hsk5-011", "hsk5-017"],
      },
      {
        id: "hsk5-q3",
        number: 3,
        hskLevel: 5,
        section: "listening",
        partTitleZh: "第二部分：听对话，选择正确答案",
        partTitleVi: "Phần 2: Nghe hội thoại 2 người, chọn đáp án đúng",
        kind: "listening-mcq",
        points: 25,
        audioScriptZh:
          "男：最近部门引入了智能协作软件，大家的加班时间少多了。 女：是啊，合理利用数字化工具确实大幅提升了我们的沟通和工作效率。 问：女的认为加班时间减少的主要原因是什么？",
        audioPinyin:
          "Nán: Zuìjìn bùmén yǐnrù le zhìnéng xiézuò ruǎnjiàn, dàjiā de jiābān shíjiān shǎo duō le. Nǚ: Shì a, hélǐ lìyòng shùzìhuà gōngjù quèshí dàfú tíshēng le wǒmen de gōutōng hé gōngzuò xiàolǜ. Wèn: Nǚ de rènwéi jiābān shíjiān jiǎnshǎo de zhǔyào yuányīn shì shénme?",
        promptZh: "女的认为加班时间减少的主要原因是什么？",
        pinyin: "Nǚ de rènwéi jiābān shíjiān jiǎnshǎo de zhǔyào yuányīn shì shénme?",
        options: [
          { key: "A", textZh: "业务订单减少了", pinyin: "yèwù dìngdān jiǎnshǎo le" },
          { key: "B", textZh: "招聘了大量新员工", pinyin: "zhāopìn le dàliàng xīn yuángōng" },
          { key: "C", textZh: "数字化工具提升了工作效率", pinyin: "shùzìhuà gōngjù tíshēng le gōngzuò xiàolǜ" },
          { key: "D", textZh: "取消了所有部门会议", pinyin: "qǔxiāo le suǒyǒu bùmén huìyì" },
        ],
        answer: "C",
        answerVi: "Việc ứng dụng hợp lý công cụ số hóa đã nâng cao mạnh mẽ hiệu suất giao tiếp và làm việc.",
        explanation:
          "Người nữ xác nhận: «合理利用数字化工具确实大幅提升了我们的沟通和工作效率» → Đáp án C chính xác.",
        testedWordIds: ["hsk5-002", "hsk5-015"],
      },
      {
        id: "hsk5-q4",
        number: 4,
        hskLevel: 5,
        section: "listening",
        partTitleZh: "第二部分：听对话，选择正确答案",
        partTitleVi: "Phần 2: Nghe hội thoại 2 người, chọn đáp án đúng",
        kind: "listening-mcq",
        points: 25,
        audioScriptZh:
          "女：陈教授昨天的讲座你去听了吗？ 男：去了，他关于青年人如何独立思考的观点给了我很大的启发，真后悔没早点儿听。 问：男的对陈教授的讲座评价怎么样？",
        audioPinyin:
          "Nǚ: Chén jiàoshòu zuótiān de jiǎngzuò nǐ qù tīng le ma? Nán: Qù le, tā guānyú qīngniánrén rúhé dúlì sīkǎo de guāndiǎn gěi le wǒ hěn dà de qǐfā, zhēn hòuhuǐ méi zǎodiǎnr tīng. Wèn: Nán de duì Chén jiàoshòu de jiǎngzuò píngjià zěnmeyàng?",
        promptZh: "男的对陈教授的讲座评价怎么样？",
        pinyin: "Nán de duì Chén jiàoshòu de jiǎngzuò píngjià zěnmeyàng?",
        options: [
          { key: "A", textZh: "内容枯燥，后悔去了", pinyin: "nèiróng kūzào, hòuhuǐ qù le" },
          { key: "B", textZh: "很有启发，收获很大", pinyin: "hěn yǒu qǐfā, shōuhuò hěn dà" },
          { key: "C", textZh: "观点太传统，脱离实际", pinyin: "guāndiǎn tài chuántǒng, tuōlí shíjì" },
          { key: "D", textZh: "他因为忙没有去听", pinyin: "tā yīnwèi máng méiyǒu qù tīng" },
        ],
        answer: "B",
        answerVi: "Bài giảng mang lại rất nhiều gợi mở sâu sắc đến mức anh tiếc vì không được nghe sớm hơn.",
        explanation:
          "Cẩn thận bẫy chữ «后悔» ở câu A! Trong băng nói «真后悔没早点儿听» (tiếc là không được nghe sớm hơn = khen bài giảng rất hay) cùng cụm «给了我很大的启发» → Chọn B.",
        testedWordIds: ["hsk5-007", "hsk5-009"],
      },
      {
        id: "hsk5-q5",
        number: 5,
        hskLevel: 5,
        section: "reading",
        partTitleZh: "第一部分：选词填空",
        partTitleVi: "Phần 1: Chọn từ thích hợp điền vào chỗ trống",
        kind: "reading-fill",
        points: 25,
        promptZh: "跨国文化与贸易合作有力地（   ）了双边经济的共同繁荣。",
        pinyin: "Kuàguó wénhuà yǔ màoyì hézuò yǒulì de (   ) le shuāngbiān jīngjì de gòngtóng fánróng.",
        options: [
          { key: "A", textZh: "促进", pinyin: "cùjìn" },
          { key: "B", textZh: "欣赏", pinyin: "xīnshǎng" },
          { key: "C", textZh: "体会", pinyin: "tǐhuì" },
          { key: "D", textZh: "忽视", pinyin: "hūshì" },
        ],
        answer: "A",
        answerVi: "Hợp tác thương mại và văn hóa xuyên quốc gia đã thúc đẩy mạnh mẽ sự thịnh vượng chung của kinh tế song phương.",
        explanation:
          "«促进» (thúc đẩy, xúc tiến) là động từ mang sắc thái tích cực chuyên đi với «发展 / 繁荣 / 合作 / 交流».",
        testedWordIds: ["hsk5-005"],
      },
      {
        id: "hsk5-q6",
        number: 6,
        hskLevel: 5,
        section: "reading",
        partTitleZh: "第一部分：选词填空",
        partTitleVi: "Phần 1: Chọn từ thích hợp điền vào chỗ trống",
        kind: "reading-fill",
        points: 25,
        promptZh: "绿色低碳与可（   ）发展已经成为当今国际社会的普遍共识。",
        pinyin: "Lǜsè dītàn yǔ kě (   ) fāzhǎn yǐjīng chéngwéi dāngjīn guójì shèhuì de pǔbiàn gòngshí.",
        options: [
          { key: "A", textZh: "完美", pinyin: "wánměi" },
          { key: "B", textZh: "观念", pinyin: "guānniàn" },
          { key: "C", textZh: "持续", pinyin: "chíxù" },
          { key: "D", textZh: "珍惜", pinyin: "zhēnxī" },
        ],
        answer: "C",
        answerVi: "Phát triển xanh carbon thấp và phát triển bền vững đã trở thành đồng thuận chung của cộng đồng quốc tế ngày nay.",
        explanation:
          "Thuật ngữ chuẩn HSK 5 trong báo chí kinh tế - môi trường: «可持续发展» (kě chíxù fāzhǎn — phát triển bền vững).",
        testedWordIds: ["hsk5-010"],
      },
      {
        id: "hsk5-q7",
        number: 7,
        hskLevel: 5,
        section: "reading",
        partTitleZh: "第二部分：排列顺序",
        partTitleVi: "Phần 2: Sắp xếp các mệnh đề A, B, C theo trật tự tự nhiên",
        kind: "reading-order",
        points: 25,
        promptZh: "请把下列三句话排列成通顺的一段话：",
        pinyin: "Qǐng bǎ xiàliè sān jù huà páiliè chéng tōngshùn de yí duàn huà:",
        clauses: [
          { key: "A", textZh: "这家老字号企业仍然保持了稳定的增长", pinyin: "zhè jiā lǎozìhào qǐyè réngrán bǎochí le wěndìng de zēngzhǎng" },
          { key: "B", textZh: "尽管近年来外部市场竞争十分激烈", pinyin: "jǐnguǎn jìnniánlái wàibù shìchǎng jìngzhēng shífēn jīliè" },
          { key: "C", textZh: "这得益于他们对核心品质的长期坚守", pinyin: "zhè déyì yú tāmen duì héxīn pǐnzhì de chángqī jiānshǒu" },
        ],
        options: [
          { key: "A", textZh: "A → B → C", pinyin: "A - B - C" },
          { key: "B", textZh: "B → A → C", pinyin: "B - A - C" },
          { key: "C", textZh: "B → C → A", pinyin: "B - C - A" },
          { key: "D", textZh: "C → B → A", pinyin: "C - B - A" },
        ],
        answer: "B",
        answerVi:
          "Mặc dù mấy năm gần đây cạnh tranh thị trường bên ngoài vô cùng khốc liệt (B), doanh nghiệp lâu đời này vẫn duy trì mức tăng trưởng ổn định (A); điều đó nhờ vào sự kiên định lâu dài với chất lượng cốt lõi (C).",
        explanation:
          "Cấu trúc nhượng bộ trang trọng «尽管…(B)，仍然…(A)» đi trước, sau đó đại từ chỉ thị «这» ở đầu câu (C) quy chiếu toàn bộ sự việc B–A để giải thích nguyên nhân → Thứ tự B → A → C.",
        testedWordIds: ["hsk5-001", "hsk5-010"],
      },
      {
        id: "hsk5-q8",
        number: 8,
        hskLevel: 5,
        section: "reading",
        partTitleZh: "第三部分：阅读理解",
        partTitleVi: "Phần 3: Đọc đoạn văn ngắn và chọn đáp án đúng",
        kind: "reading-passage",
        points: 25,
        passageZh:
          "随着生活节奏加快，年轻一代的消费观念正在悄然转变。过去人们购物往往看重品牌名气，而如今越来越多的年轻人更注重实用价值与精神体验，比如报名技能课程、参观艺术展览或进行短途文化旅行。在他们看来，学会平衡工作与生活，比单纯拥有昂贵的物品更有意义。",
        passagePinyin:
          "Suízhe shēnghuó jiézòu jiākuài, niánqīng yídài de xiāofèi guānniàn zhèngzài qiǎorán zhuǎnbiàn. Guòqù rénmen gòuwù wǎngwǎng kànzhòng pǐnpái míngqì, ér rújīn yuèláiyuè duō de niánqīngrén gèng zhùzhòng shíyòng jiàzhí yǔ jīngshén tǐyàn, bǐrú bàomíng jìnéng kèchéng, cānguān yìshù zhǎnlǎn huò jìnxíng duǎntú wénhuà lǚxíng. Zài tāmen kànlái, xuéhuì pínghéng gōngzuò yǔ shēnghuó, bǐ dānchún yōngyǒu ángguì de wùpǐn gèng yǒu yìyì.",
        promptZh: "根据这段话，如今的年轻消费者更看重什么？",
        pinyin: "Gēnjù zhè duàn huà, rújīn de niánqīng xiāofèizhě gèng kànzhòng shénme?",
        options: [
          { key: "A", textZh: "商品的品牌名气与价格", pinyin: "shāngpǐn de pǐnpái míngqì yǔ jiàgé" },
          { key: "B", textZh: "实用价值与精神文化体验", pinyin: "shíyòng jiàzhí yǔ jīngshén wénhuà tǐyàn" },
          { key: "C", textZh: "完全停止一切日常消费", pinyin: "wánquán tíngzhǐ yíqiè rìcháng xiāofèi" },
          { key: "D", textZh: "购买尽可能昂贵的奢侈品", pinyin: "gòumǎi jìnkěnéng ángguì de shēchǐpǐn" },
        ],
        answer: "B",
        answerVi: "Người tiêu dùng trẻ ngày nay coi trọng giá trị thiết thực và trải nghiệm văn hóa tinh thần.",
        explanation:
          "Đoạn văn đối chiếu quá khứ («过去…看重品牌名气») với hiện tại: «如今越来越多的年轻人更注重实用价值与精神体验» → Chọn B.",
        testedWordIds: ["hsk5-003", "hsk5-006"],
      },
      {
        id: "hsk5-q9",
        number: 9,
        hskLevel: 5,
        section: "writing",
        partTitleZh: "第一部分：连词成句",
        partTitleVi: "Phần 1: Sắp xếp các từ cho sẵn thành câu hoàn chỉnh",
        kind: "writing-scramble",
        points: 25,
        promptZh: "Sắp xếp thành câu nghị luận về sự chân thành trong giao tiếp:",
        pinyin: "Zhēnchéng shì yǒuxiào gōutōng de qiáoliáng.",
        options: [
          { key: "t1", textZh: "的桥梁", pinyin: "de qiáoliáng" },
          { key: "t2", textZh: "有效沟通", pinyin: "yǒuxiào gōutōng" },
          { key: "t3", textZh: "是", pinyin: "shì" },
          { key: "t4", textZh: "真诚", pinyin: "zhēnchéng" },
        ],
        tiles: [
          { id: "t1", textZh: "的桥梁", pinyin: "de qiáoliáng" },
          { id: "t2", textZh: "有效沟通", pinyin: "yǒuxiào gōutōng" },
          { id: "t3", textZh: "是", pinyin: "shì" },
          { id: "t4", textZh: "真诚", pinyin: "zhēnchéng" },
        ],
        endingPunctuation: "。",
        answer: "真诚是有效沟通的桥梁。",
        answerPinyin: "Zhēnchéng shì yǒuxiào gōutōng de qiáoliáng.",
        answerVi: "Sự chân thành là nhịp cầu của giao tiếp hiệu quả.",
        explanation:
          "Câu ẩn dụ chuẩn văn viết HSK 5: Chủ ngữ trừu tượng («真诚») + «是» + Định ngữ («有效沟通») + «的桥梁» (cầu nối).",
        testedWordIds: ["hsk5-015"],
      },
      {
        id: "hsk5-q10",
        number: 10,
        hskLevel: 5,
        section: "writing",
        partTitleZh: "第一部分：连词成句",
        partTitleVi: "Phần 1: Sắp xếp các từ cho sẵn thành câu hoàn chỉnh",
        kind: "writing-scramble",
        points: 25,
        promptZh: "Sắp xếp thành câu sử dụng cấu trúc điều kiện 只有…才…:",
        pinyin: "Zhǐyǒu qīnzì chángshì cái néng tǐhuì qízhōng de lèqù.",
        options: [
          { key: "t1", textZh: "其中的乐趣", pinyin: "qízhōng de lèqù" },
          { key: "t2", textZh: "才能体会", pinyin: "cái néng tǐhuì" },
          { key: "t3", textZh: "只有亲自尝试", pinyin: "zhǐyǒu qīnzì chángshì" },
        ],
        tiles: [
          { id: "t1", textZh: "其中的乐趣", pinyin: "qízhōng de lèqù" },
          { id: "t2", textZh: "才能体会", pinyin: "cái néng tǐhuì" },
          { id: "t3", textZh: "只有亲自尝试", pinyin: "zhǐyǒu qīnzì chángshì" },
        ],
        endingPunctuation: "。",
        answer: "只有亲自尝试才能体会其中的乐趣。",
        answerPinyin: "Zhǐyǒu qīnzì chángshì, cái néng tǐhuì qízhōng de lèqù.",
        answerVi: "Chỉ khi tự mình thử nghiệm mới có thể cảm nhận sâu sắc niềm vui bên trong.",
        explanation:
          "Cấu trúc điều kiện cần «只有 + Điều kiện (亲自尝试)，才 + Kết quả (能体会其中的乐趣)».",
        testedWordIds: ["hsk5-013"],
      },
      {
        id: "hsk5-q11",
        number: 11,
        hskLevel: 5,
        section: "writing",
        partTitleZh: "第二部分：造句与写作",
        partTitleVi: "Phần 2: Viết câu nghị luận với từ mục tiêu (AI chấm điểm)",
        kind: "writing-composition",
        points: 25,
        promptZh: "请用指定词语「平衡」写一句探讨现代人工作与生活的话（至少 10 个汉字）：",
        pinyin: "Qǐng yòng zhǐdìng cíyǔ “pínghéng” xiě yí jù tàntǎo xiàndàirén gōngzuò yǔ shēnghuó de huà:",
        promptVi:
          "Viết một câu tiếng Trung bàn về sự cân bằng giữa công việc và cuộc sống có sử dụng từ «平衡» (pínghéng — cân bằng), tối thiểu 10 chữ Hán.",
        options: [],
        targetWord: {
          wordId: "hsk5-006",
          hanzi: "平衡",
          pinyin: "pínghéng",
          meaning: "cân bằng",
          pos: "Tính từ / Động từ",
          hskLevel: 5,
          exampleZh: "如何平衡工作与生活是现代人的课题。",
        },
        minChars: 10,
        answer: "如何平衡工作与生活是现代人的课题。",
        answerPinyin: "Rúhé pínghéng gōngzuò yǔ shēnghuó shì xiàndàirén de kètí.",
        answerVi: "Làm sao cân bằng công việc và cuộc sống là bài toán của người hiện đại.",
        explanation:
          "«平衡» vừa dùng làm động từ ngoại hướng («平衡工作与家庭») vừa dùng làm danh từ/tính từ («保持生态平衡»).",
        testedWordIds: ["hsk5-006"],
      },
      {
        id: "hsk5-q12",
        number: 12,
        hskLevel: 5,
        section: "writing",
        partTitleZh: "第二部分：造句与写作",
        partTitleVi: "Phần 2: Viết câu nghị luận với từ mục tiêu (AI chấm điểm)",
        kind: "writing-composition",
        points: 25,
        promptZh: "请用指定词语「珍惜」写一句表达对时间或机遇感悟的话（至少 9 个汉字）：",
        pinyin: "Qǐng yòng zhǐdìng cíyǔ “zhēnxī” xiě yí jù biǎodá duì shíjiān huò jīyù gǎnwù de huà:",
        promptVi:
          "Viết một câu tiếng Trung sâu sắc về thời gian hoặc cơ hội có sử dụng từ «珍惜» (zhēnxī — trân trọng), tối thiểu 9 chữ Hán.",
        options: [],
        targetWord: {
          wordId: "hsk5-016",
          hanzi: "珍惜",
          pinyin: "zhēnxī",
          meaning: "trân trọng, quý trọng",
          pos: "Động từ",
          hskLevel: 5,
          exampleZh: "我们要珍惜眼前的每一天。",
        },
        minChars: 9,
        answer: "我们要珍惜眼前的每一天。",
        answerPinyin: "Wǒmen yào zhēnxī yǎnqián de měi yì tiān.",
        answerVi: "Chúng ta hãy trân trọng từng ngày trước mắt.",
        explanation:
          "«珍惜» kết hợp tự nhiên với các danh từ chỉ giá trị quý giá khó lấy lại như «时间 / 青春 / 机会 / 友谊».",
        testedWordIds: ["hsk5-016"],
      },
    ],
  },

  // ============================================================================
  // HSK 6 MOCK EXAM (CEFR C2 — Thành ngữ & Học thuật)
  // ============================================================================
  {
    id: "hsk-mock-6",
    level: 6,
    code: "HSK 6",
    cefr: "C2",
    titleZh: "HSK（六级）标准全真模拟卷",
    titleVi: "Đề thi thử HSK 6 Chuẩn Quốc Tế (Nghe · Đọc · Viết)",
    durationMinutes: 65,
    officialFullDurationMinutes: 140,
    totalPoints: 300,
    passingScore: 180,
    showPinyinInExam: false,
    descriptionVi:
      "Đỉnh cao năng lực Hán ngữ HSK 6 (5.000+ từ): vận dụng thành ngữ bốn chữ (成语), tư duy phê bình học thuật, cấu trúc 之所以…是因为… và 非…不可.",
    questions: [
      {
        id: "hsk6-q1",
        number: 1,
        hskLevel: 6,
        section: "listening",
        partTitleZh: "第一部分：听录音，判断对错",
        partTitleVi: "Phần 1: Nghe băng ghi âm, phán đoán Đúng / Sai",
        kind: "listening-tf",
        points: 25,
        audioScriptZh:
          "家庭阅读氛围对孩子的语言能力与性格塑造有着潜移默化的深远影响。",
        audioPinyin:
          "Jiātíng yuèdú fēnwéi duì háizi de yǔyán nénglì yǔ xìnggé sùzào yǒuzhe qiányí-mòhuà de shēnyuǎn yǐngxiǎng.",
        promptZh: "家庭环境会在不知不觉中深刻影响孩子的成长。",
        pinyin: "Jiātíng huánjìng huì zài bùzhī-bùjué zhōng shēnkè yǐngxiǎng háizi de chéngzhǎng.",
        options: TF_OPTIONS,
        answer: "true",
        answerVi:
          "Không khí đọc sách trong gia đình có ảnh hưởng mưa dầm thấm lâu sâu sắc tới năng lực ngôn ngữ và việc hình thành tính cách của trẻ.",
        explanation:
          "Thành ngữ «潜移默化» (tiềm di mặc hóa — biến chuyển ngấm ngầm tự nhiên) đồng nghĩa với «在不知不觉中深刻影响» → Chọn 对 (Đúng).",
        testedWordIds: ["hsk6-001"],
      },
      {
        id: "hsk6-q2",
        number: 2,
        hskLevel: 6,
        section: "listening",
        partTitleZh: "第一部分：听录音，判断对错",
        partTitleVi: "Phần 1: Nghe băng ghi âm, phán đoán Đúng / Sai",
        kind: "listening-tf",
        points: 25,
        audioScriptZh:
          "物质财富固然重要，但它绝不是衡量一个人幸福感与社会价值的唯一标准。",
        audioPinyin:
          "Wùzhì cáifù gùrán zhòngyào, dàn tā jué bú shì héngliáng yí ge rén xìngfúgǎn yǔ shèhuì jiàzhí de wéiyī biāozhǔn.",
        promptZh: "说话人认为财富是衡量幸福的唯一标准。",
        pinyin: "Shuōhuàrén rènwéi cáifù shì héngliáng xìngfú de wéiyī biāozhǔn.",
        options: TF_OPTIONS,
        answer: "false",
        answerVi:
          "Của cải vật chất tuy quan trọng nhưng tuyệt đối không phải thước đo duy nhất đánh giá hạnh phúc và giá trị xã hội của một con người.",
        explanation:
          "Cấu trúc nhượng bộ văn viết «固然…，但绝不是…» bác bỏ trực tiếp quan điểm «财富是唯一标准» → Chọn 错 (Sai).",
        testedWordIds: ["hsk6-006"],
      },
      {
        id: "hsk6-q3",
        number: 3,
        hskLevel: 6,
        section: "listening",
        partTitleZh: "第二部分：听对话，选择正确答案",
        partTitleVi: "Phần 2: Nghe hội thoại 2 người, chọn đáp án đúng",
        kind: "listening-mcq",
        points: 25,
        audioScriptZh:
          "男：听说你们市的古城保护方案获得了国家级大奖？ 女：是的，规划团队没有盲目拆旧建新，而是兼顾了现代商业活力与历史文化底蕴的传承。 问：该方案获奖的关键原因是什么？",
        audioPinyin:
          "Nán: Tīngshuō nǐmen shì de gǔchéng bǎohù fāng'àn huòdé le guójiājí dàjiǎng? Nǚ: Shì de, guīhuà tuánduì méiyǒu mángmù chāijiù-jiànxīn, érshì jiāngù le xiàndài shāngyè huólì yǔ lìshǐ wénhuà dǐyùn de chuánchéng. Wèn: Gāi fāng'àn huòjiǎng de guānjiàn yuányīn shì shénme?",
        promptZh: "该方案获奖的关键原因是什么？",
        pinyin: "Gāi fāng'àn huòjiǎng de guānjiàn yuányīn shì shénme?",
        options: [
          { key: "A", textZh: "拆除了所有老旧建筑", pinyin: "chāichú le suǒyǒu lǎojiù jiànzhù" },
          { key: "B", textZh: "完全禁止一切商业活动", pinyin: "wánquán jìnzhǐ yíqiè shāngyè huódòng" },
          { key: "C", textZh: "兼顾了商业活力与文化底蕴传承", pinyin: "jiāngù le shāngyè huólì yǔ wénhuà dǐyùn chuánchéng" },
          { key: "D", textZh: "投资金额是全国最低的", pinyin: "tóuzī jīn'é shì quánguó zuì dī de" },
        ],
        answer: "C",
        answerVi:
          "Đội ngũ quy hoạch đã đảm bảo hài hòa cả sức sống thương mại hiện đại lẫn sự kế thừa chiều sâu văn hóa lịch sử.",
        explanation:
          "Động từ «兼顾» (chiếu cố/đảm bảo đồng thời hai mặt) cùng danh từ «底蕴» (bề dày văn hóa) nêu bật lý do đạt giải ở đáp án C.",
        testedWordIds: ["hsk6-012", "hsk6-016"],
      },
      {
        id: "hsk6-q4",
        number: 4,
        hskLevel: 6,
        section: "listening",
        partTitleZh: "第二部分：听对话，选择正确答案",
        partTitleVi: "Phần 2: Nghe hội thoại 2 người, chọn đáp án đúng",
        kind: "listening-mcq",
        points: 25,
        audioScriptZh:
          "女：你在外语习得研究里常提到“输入”和“输出”的关系，能简单概括一下吗？ 男：阅读听力与口语写作相辅相成，只有大量输入并勤于表达，才能真正把知识融会贯通。 问：男的怎样看待语言输入与输出？",
        audioPinyin:
          "Nǚ: Nǐ zài wàiyǔ xídé yánjiū lǐ cháng tídào “shūrù” hé “shūchū” de guānxi, néng jiǎndān gàikuò yíxià ma? Nán: Yuèdú tīnglì yǔ kǒuyǔ xiězuò xiāngfǔ-xiāngchéng, zhǐyǒu dàliàng shūrù bìng qínyú biǎodá, cái néng zhēnzhèng bǎ zhīshi rónghuì-guàntōng. Wèn: Nán de zěnyàng kàndài yǔyán shūrù yǔ shūchū?",
        promptZh: "男的怎样看待语言输入与输出？",
        pinyin: "Nán de zěnyàng kàndài yǔyán shūrù yǔ shūchū?",
        options: [
          { key: "A", textZh: "只需要阅读输入即可", pinyin: "zhǐ xūyào yuèdú shūrù jíkě" },
          { key: "B", textZh: "两者互相排斥难以兼得", pinyin: "liǎngzhě hùxiāng páichì nányǐ jiāndé" },
          { key: "C", textZh: "两者相辅相成、缺一不可", pinyin: "liǎngzhě xiāngfǔ-xiāngchéng, quēyī-bùkě" },
          { key: "D", textZh: "口语输出不需要词汇基础", pinyin: "kǒuyǔ shūchū bù xūyào cíhuì jīchǔ" },
        ],
        answer: "C",
        answerVi: "Đầu vào (đọc, nghe) và đầu ra (nói, viết) bổ trợ lẫn nhau không thể tách rời để đạt tới sự thấu suốt.",
        explanation:
          "Người nam dùng hai thành ngữ HSK 6 trọng tâm: «相辅相成» (tương phụ tương thành — bổ trợ lẫn nhau) và «融会贯通» (dung hội quán thông) → Đáp án C.",
        testedWordIds: ["hsk6-004", "hsk6-018"],
      },
      {
        id: "hsk6-q5",
        number: 5,
        hskLevel: 6,
        section: "reading",
        partTitleZh: "第一部分：选词填空",
        partTitleVi: "Phần 1: Chọn thành ngữ / từ học thuật điền vào chỗ trống",
        kind: "reading-fill",
        points: 25,
        promptZh: "学习任何高深技艺都应当（   ），打牢根基，切忌急于求成。",
        pinyin: "Xuéxí rènhé gāoshēn jìyì dōu yīngdāng (   ), dǎláo gēnjī, qièjì jíyú-qiúchéng.",
        options: [
          { key: "A", textZh: "循序渐进", pinyin: "xúnxù-jiànjìn" },
          { key: "B", textZh: "归根到底", pinyin: "guīgēn-dàodǐ" },
          { key: "C", textZh: "呼吁", pinyin: "hūyù" },
          { key: "D", textZh: "渗透", pinyin: "shèntòu" },
        ],
        answer: "A",
        answerVi:
          "Học bất kỳ kỹ nghệ chuyên sâu nào cũng đều nên tiến từng bước theo trình tự, xây chắc nền móng, tuyệt đối tránh nóng vội cầu thành.",
        explanation:
          "«循序渐进» (tuần tự tiệm tiến) tạo thế đối lập chuẩn mực với «急于求成» (nóng vội mong đạt kết quả ngay) ở cuối câu.",
        testedWordIds: ["hsk6-002"],
      },
      {
        id: "hsk6-q6",
        number: 6,
        hskLevel: 6,
        section: "reading",
        partTitleZh: "第一部分：选词填空",
        partTitleVi: "Phần 1: Chọn thành ngữ / từ học thuật điền vào chỗ trống",
        kind: "reading-fill",
        points: 25,
        promptZh: "这次国际学术论坛为两国青年学者深化合作提供了重要（   ）。",
        pinyin: "Zhè cì guójì xuéshù lùntán wèi liǎng guó qīngnián xuézhě shēnhuà hézuò tígōng le zhòngyào (   ).",
        options: [
          { key: "A", textZh: "严谨", pinyin: "yánjǐn" },
          { key: "B", textZh: "契机", pinyin: "qìjī" },
          { key: "C", textZh: "洞察", pinyin: "dòngchá" },
          { key: "D", textZh: "赋予", pinyin: "fùyǔ" },
        ],
        answer: "B",
        answerVi:
          "Diễn đàn học thuật quốc tế lần này đã mang lại bước ngoặt cơ hội quan trọng để các học giả trẻ hai nước làm sâu sắc thêm sự hợp tác.",
        explanation:
          "Sau tính từ «重要» làm tân ngữ cho «提供了» cần một danh từ: «提供重要契机» (mở ra cơ hội bước ngoặt quan trọng).",
        testedWordIds: ["hsk6-008"],
      },
      {
        id: "hsk6-q7",
        number: 7,
        hskLevel: 6,
        section: "reading",
        partTitleZh: "第二部分：排列顺序",
        partTitleVi: "Phần 2: Sắp xếp các mệnh đề A, B, C theo trật tự tự nhiên",
        kind: "reading-order",
        points: 25,
        promptZh: "请把下列三句话排列成逻辑严密的一段话：",
        pinyin: "Qǐng bǎ xiàliè sān jù huà páiliè chéng luójí yánmì de yí duàn huà:",
        clauses: [
          { key: "A", textZh: "是因为它们深刻洞察并触及了人类共通的情感", pinyin: "shì yīnwèi tāmen shēnkè dòngchá bìng chùjí le rénlèi gòngtōng de qínggǎn" },
          { key: "B", textZh: "经典文学作品之所以能够跨越时代流传千年", pinyin: "jīngdiǎn wénxué zuòpǐn zhī suǒyǐ nénggòu kuàyuè shídài liúchuán qiānnián" },
          { key: "C", textZh: "从而赋予不同时代的读者源源不断的精神力量", pinyin: "cóng'ér fùyǔ bùtóng shídài de dúzhě yuányuán-búduàn de jīngshén lìliàng" },
        ],
        options: [
          { key: "A", textZh: "B → A → C", pinyin: "B - A - C" },
          { key: "B", textZh: "A → B → C", pinyin: "A - B - C" },
          { key: "C", textZh: "B → C → A", pinyin: "B - C - A" },
          { key: "D", textZh: "C → B → A", pinyin: "C - B - A" },
        ],
        answer: "A",
        answerVi:
          "Sở dĩ các tác phẩm văn học kinh điển có thể vượt thời đại lưu truyền ngàn năm (B), là bởi chúng thấu thị sâu sắc và chạm tới cảm xúc chung của nhân loại (A), từ đó trao cho độc giả các thời đại nguồn sức mạnh tinh thần bất tận (C).",
        explanation:
          "Cấu trúc văn viết kinh điển «之所以…(B)，是因为…(A)，从而…(C)» liên kết ba mệnh đề theo mạch Kết quả → Căn nguyên → Tác động lan tỏa → Thứ tự B → A → C.",
        testedWordIds: ["hsk6-005", "hsk6-007"],
      },
      {
        id: "hsk6-q8",
        number: 8,
        hskLevel: 6,
        section: "reading",
        partTitleZh: "第三部分：阅读理解",
        partTitleVi: "Phần 3: Đọc đoạn văn nghị luận và chọn đáp án đúng",
        kind: "reading-passage",
        points: 25,
        passageZh:
          "在人工智能技术渗透到各行各业的今天，人们常常讨论机器是否会取代人类创造力。归根到底，工具的演进旨在解放重复性劳动，而真正卓越的艺术创作与科学突破，依然离不开人类严谨的求证精神、精益求精的工匠态度以及对生命体验的独特洞察。因此，终身学习与跨界思考已成为现代人不可或缺的核心素养。",
        passagePinyin:
          "Zài réngōng zhìnéng jìshù shèntòu dào gèháng-gèyè de jīntiān, rénmen chángcháng tǎolùn jīqì shìfǒu huì qǔdài rénlèi chuàngzàolì. Guīgēn-dàodǐ, gōngjù de yǎnjìn zhǐzài jiěfàng chóngfùxìng láodòng, ér zhēnzhèng zhuóyuè de yìshù chuàngzuò yǔ kēxué tūpò, yīrán líbukāi rénlèi yánjǐn de qiúzhèng jīngshén, jīngyì-qiújīng de gōngjiàng tàidù yǐjí duì shēngmìng tǐyàn de dútè dòngchá. Yīncǐ, zhōngshēn xuéxí yǔ kuàjiè sīkǎo yǐ chéngwéi xiàndàirén bùkě-huòquē de héxīn sùyǎng.",
        promptZh: "作者对人工智能与人类创造力的核心观点是什么？",
        pinyin: "Zuòzhě duì réngōng zhìnéng yǔ rénlèi chuàngzàolì de héxīn guāndiǎn shì shénme?",
        options: [
          { key: "A", textZh: "机器已经彻底取代了科学家的求证工作", pinyin: "jīqì yǐjīng chèdǐ qǔdài le kēxuéjiā de qiúzhèng gōngzuò" },
          { key: "B", textZh: "卓越创作仍依赖人类的严谨精神与独特洞察", pinyin: "zhuóyuè chuàngzuò réng yīlài rénlèi de yánjǐn jīngshén yǔ dútè dòngchá" },
          { key: "C", textZh: "现代人不再需要终身学习与跨界思考", pinyin: "xiàndàirén bú zài xūyào zhōngshēn xuéxí yǔ kuàjiè sīkǎo" },
          { key: "D", textZh: "人工智能技术尚未进入日常生活领域", pinyin: "réngōng zhìnéng jìshù shàngwèi jìnrù rìcháng shēnghuó lǐngyù" },
        ],
        answer: "B",
        answerVi:
          "Sự sáng tạo kiệt xuất và đột phá khoa học vẫn luôn cần đến tinh thần kiểm chứng nghiêm cẩn, thái độ cầu toàn tinh tế và sự thấu thị độc đáo của con người.",
        explanation:
          "Sau cụm kết luận «归根到底» (suy cho cùng), tác giả khẳng định: «真正卓越的艺术创作与科学突破，依然离不开人类严谨的求证精神、精益求精的工匠态度以及对生命体验的独特洞察» → Đáp án B.",
        testedWordIds: ["hsk6-005", "hsk6-009", "hsk6-011", "hsk6-013", "hsk6-015", "hsk6-017"],
      },
      {
        id: "hsk6-q9",
        number: 9,
        hskLevel: 6,
        section: "writing",
        partTitleZh: "第一部分：连词成句",
        partTitleVi: "Phần 1: Sắp xếp các từ cho sẵn thành câu hoàn chỉnh",
        kind: "writing-scramble",
        points: 25,
        promptZh: "Sắp xếp thành câu sử dụng cấu trúc phủ định kép 非…不可:",
        pinyin: "Yào xiǎng jīngtōng yì mén yǔyán fēi xià kǔ gōngfu bùkě.",
        options: [
          { key: "t1", textZh: "不可", pinyin: "bùkě" },
          { key: "t2", textZh: "非下苦功夫", pinyin: "fēi xià kǔ gōngfu" },
          { key: "t3", textZh: "一门语言", pinyin: "yì mén yǔyán" },
          { key: "t4", textZh: "要想精通", pinyin: "yào xiǎng jīngtōng" },
        ],
        tiles: [
          { id: "t1", textZh: "不可", pinyin: "bùkě" },
          { id: "t2", textZh: "非下苦功夫", pinyin: "fēi xià kǔ gōngfu" },
          { id: "t3", textZh: "一门语言", pinyin: "yì mén yǔyán" },
          { id: "t4", textZh: "要想精通", pinyin: "yào xiǎng jīngtōng" },
        ],
        endingPunctuation: "。",
        answer: "要想精通一门语言非下苦功夫不可。",
        answerPinyin: "Yào xiǎng jīngtōng yì mén yǔyán, fēi xià kǔ gōngfu bùkě.",
        answerVi: "Muốn tinh thông một ngôn ngữ thì nhất định phải dày công khổ luyện.",
        explanation:
          "Vế giả định mục tiêu «要想精通一门语言» đi trước, vế sau dùng cấu trúc phủ định kép nhấn mạnh tuyệt đối «非 + Cụm động từ (下苦功夫) + 不可».",
        testedWordIds: ["hsk6-010"],
      },
      {
        id: "hsk6-q10",
        number: 10,
        hskLevel: 6,
        section: "writing",
        partTitleZh: "第一部分：连词成句",
        partTitleVi: "Phần 1: Sắp xếp các từ cho sẵn thành câu hoàn chỉnh",
        kind: "writing-scramble",
        points: 25,
        promptZh: "Sắp xếp thành câu có sử dụng thành ngữ 举一反三:",
        pinyin: "Zhǎngwò yǔfǎ guīlǜ hòu jiù néng zuòdào jǔyī-fǎnsān.",
        options: [
          { key: "t1", textZh: "举一反三", pinyin: "jǔyī-fǎnsān" },
          { key: "t2", textZh: "就能做到", pinyin: "jiù néng zuòdào" },
          { key: "t3", textZh: "掌握语法规律后", pinyin: "zhǎngwò yǔfǎ guīlǜ hòu" },
        ],
        tiles: [
          { id: "t1", textZh: "举一反三", pinyin: "jǔyī-fǎnsān" },
          { id: "t2", textZh: "就能做到", pinyin: "jiù néng zuòdào" },
          { id: "t3", textZh: "掌握语法规律后", pinyin: "zhǎngwò yǔfǎ guīlǜ hòu" },
        ],
        endingPunctuation: "。",
        answer: "掌握语法规律后就能做到举一反三。",
        answerPinyin: "Zhǎngwò yǔfǎ guīlǜ hòu, jiù néng zuòdào jǔyī-fǎnsān.",
        answerVi: "Sau khi nắm vững quy luật ngữ pháp sẽ có thể học một hiểu mười (suy luận linh hoạt).",
        explanation:
          "Trạng ngữ chỉ thời gian sau khi hoàn thành «掌握语法规律后» đứng đầu, tiếp nối bằng «就能做到 + Thành ngữ (举一反三)».",
        testedWordIds: ["hsk6-003"],
      },
      {
        id: "hsk6-q11",
        number: 11,
        hskLevel: 6,
        section: "writing",
        partTitleZh: "第二部分：造句与写作",
        partTitleVi: "Phần 2: Viết câu học thuật với thành ngữ HSK 6 (AI chấm điểm)",
        kind: "writing-composition",
        points: 25,
        promptZh: "请用指定成语「持之以恒」写一句论述学习或科研精神的话（至少 10 个汉字）：",
        pinyin: "Qǐng yòng zhǐdìng chéngyǔ “chízhī-yǐhéng” xiě yí jù lùnshù xuéxí huò kēyán jīngshén de huà:",
        promptVi:
          "Viết một câu văn nghị luận có sử dụng thành ngữ «持之以恒» (chízhī-yǐhéng — bền bỉ kiên trì không ngừng nghỉ), tối thiểu 10 chữ Hán.",
        options: [],
        targetWord: {
          wordId: "hsk6-010",
          hanzi: "持之以恒",
          pinyin: "chízhī-yǐhéng",
          meaning: "bền bỉ kiên trì không ngừng nghỉ",
          pos: "Thành ngữ",
          hskLevel: 6,
          exampleZh: "唯有持之以恒，方能登峰造极。",
        },
        minChars: 10,
        answer: "唯有持之以恒，方能登峰造极。",
        answerPinyin: "Wéiyǒu chízhī-yǐhéng, fāng néng dēngfēng-zàojí.",
        answerVi: "Chỉ có kiên trì bền bỉ đến cùng mới có thể vươn tới đỉnh cao.",
        explanation:
          "«持之以恒» có thể làm vị ngữ độc lập hoặc làm định ngữ/trạng ngữ («持之以恒地练习», «持之以恒的努力»).",
        testedWordIds: ["hsk6-010"],
      },
      {
        id: "hsk6-q12",
        number: 12,
        hskLevel: 6,
        section: "writing",
        partTitleZh: "第二部分：造句与写作",
        partTitleVi: "Phần 2: Viết câu học thuật với thành ngữ HSK 6 (AI chấm điểm)",
        kind: "writing-composition",
        points: 25,
        promptZh: "请用指定成语「不可或缺」写一句论述文化、阅读或创新的话（至少 12 个汉字）：",
        pinyin: "Qǐng yòng zhǐdìng chéngyǔ “bùkě-huòquē” xiě yí jù lùnshù wénhuà, yuèdú huò chuàngxīn de huà:",
        promptVi:
          "Viết một câu tiếng Trung trang trọng có sử dụng thành ngữ «不可或缺» (bùkě-huòquē — không thể thiếu được), tối thiểu 12 chữ Hán.",
        options: [],
        targetWord: {
          wordId: "hsk6-017",
          hanzi: "不可或缺",
          pinyin: "bùkě-huòquē",
          meaning: "không thể thiếu được",
          pos: "Thành ngữ",
          hskLevel: 6,
          exampleZh: "阅读是我生活中不可或缺的一部分。",
        },
        minChars: 12,
        answer: "阅读是我生活中不可或缺的一部分。",
        answerPinyin: "Yuèdú shì wǒ shēnghuó zhōng bùkě-huòquē de yí bùfen.",
        answerVi: "Đọc sách là một phần không thể thiếu được trong cuộc sống của tôi.",
        explanation:
          "Thành ngữ «不可或缺» thường đóng vai trò định ngữ đi trước «的 + Danh từ» («不可或缺的一部分 / 因素 / 条件»).",
        testedWordIds: ["hsk6-017"],
      },
    ],
  },
];

export function getMockExamByLevel(level: HskLevelNumber): HskMockExam {
  const found = HSK_MOCK_EXAMS.find((exam) => exam.level === level);
  return found ?? HSK_MOCK_EXAMS[0];
}

export function getMockQuestionPoolByLevel(
  level: HskLevelNumber,
): MockExamQuestion[] {
  const baseExam = getMockExamByLevel(level);
  const extras2 = EXTRA_MOCK_QUESTIONS_BY_LEVEL[level] ?? [];
  const extras3 = EXTRA_MOCK_QUESTIONS_SET3_BY_LEVEL[level] ?? [];
  return [...baseExam.questions, ...extras2, ...extras3];
}

export function getExamQuestionSignature(exam: HskMockExam): string {
  return exam.questions
    .map((q) => q.id)
    .slice()
    .sort()
    .join("|");
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const OPTION_KEYS = ["A", "B", "C", "D", "E", "F"];

function shuffleQuestionChoices(q: MockExamQuestion): MockExamQuestion {
  if (
    (q.kind === "listening-mcq" ||
      q.kind === "reading-fill" ||
      q.kind === "reading-passage") &&
    q.options.length >= 2
  ) {
    const correctOpt = q.options.find((o) => o.key === q.answer);
    const shuffled = shuffleArray(q.options).map((opt, idx) => ({
      ...opt,
      key: OPTION_KEYS[idx] ?? opt.key,
    }));
    const newAnswer =
      shuffled.find(
        (opt) =>
          correctOpt &&
          opt.textZh === correctOpt.textZh &&
          opt.pinyin === correctOpt.pinyin,
      )?.key ?? q.answer;
    const updatedExplanation =
      newAnswer !== q.answer
        ? q.explanation
            .replace(
              new RegExp(`(Chọn|đáp án(?: đúng)? là)\\s+${q.answer}\\b`, "g"),
              `$1 ${newAnswer}`,
            )
            .replace(new RegExp(`\\(${q.answer}\\)`, "g"), `(${newAnswer})`)
        : q.explanation;
    return {
      ...q,
      options: shuffled,
      answer: newAnswer,
      explanation: updatedExplanation,
    };
  }

  if (q.kind === "writing-scramble" && q.tiles && q.tiles.length > 1) {
    return {
      ...q,
      tiles: shuffleArray(q.tiles),
    };
  }

  return q;
}

function generateVariantCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `Mã đề #${out}`;
}

export function createRandomizedMockExam(
  level: HskLevelNumber,
  previous?: string | string[],
): HskMockExam {
  const baseExam = getMockExamByLevel(level);
  const pool = getMockQuestionPoolByLevel(level);

  const excludedIds = new Set<string>(
    Array.isArray(previous)
      ? previous
      : typeof previous === "string" && previous.length > 0
        ? previous.split("|")
        : [],
  );

  const pickByKind = (kind: ExamQuestionKind, count: number): MockExamQuestion[] => {
    const allOfKind = pool.filter((q) => q.kind === kind);
    const unseen = allOfKind.filter((q) => !excludedIds.has(q.id));
    if (unseen.length >= count) {
      return shuffleArray(unseen).slice(0, count);
    }
    const pickedUnseen = shuffleArray(unseen);
    const remainder = shuffleArray(
      allOfKind.filter((q) => excludedIds.has(q.id)),
    ).slice(0, Math.max(0, count - pickedUnseen.length));
    return [...pickedUnseen, ...remainder];
  };

  const picked: MockExamQuestion[] = [
    ...pickByKind("listening-tf", 2),
    ...pickByKind("listening-mcq", 2),
    ...pickByKind("reading-fill", 2),
    ...pickByKind("reading-order", 1),
    ...pickByKind("reading-passage", 1),
    ...pickByKind("writing-scramble", 2),
    ...pickByKind("writing-composition", 2),
  ];

  const questions = picked.map((q, index) => ({
    ...shuffleQuestionChoices(q),
    number: index + 1,
  }));

  const variantCode = generateVariantCode();

  return {
    ...baseExam,
    id: `${baseExam.id}-rand-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    variantCode,
    questions,
  };
}

export function normalizeChineseSentence(input: string): string {
  return input
    .trim()
    .replace(/[\s，,。！？!?；;：:“”"‘’'（）()]+/g, "");
}

export function countChineseChars(input: string): number {
  let count = 0;
  for (const ch of input) {
    if (/[\u4e00-\u9fff]/.test(ch)) {
      count += 1;
    }
  }
  return count;
}

export function evaluateMockQuestion(
  question: MockExamQuestion,
  rawAnswer: string | undefined,
  aiGrade?: AiWritingGradeResult,
): QuestionScoreDetail {
  const userAnswer = (rawAnswer ?? "").trim();

  if (
    question.kind === "listening-tf" ||
    question.kind === "listening-mcq" ||
    question.kind === "reading-fill" ||
    question.kind === "reading-order" ||
    question.kind === "reading-passage"
  ) {
    const isCorrect = userAnswer === question.answer;
    return {
      questionId: question.id,
      section: question.section,
      maxPoints: question.points,
      earnedPoints: isCorrect ? question.points : 0,
      isCorrect,
      userAnswer,
    };
  }

  if (question.kind === "writing-scramble") {
    const normalizedUser = normalizeChineseSentence(userAnswer);
    const validCandidates = [
      question.answer,
      ...(question.acceptedAnswers ?? []),
    ].map(normalizeChineseSentence);
    const isCorrect =
      normalizedUser.length > 0 && validCandidates.includes(normalizedUser);
    return {
      questionId: question.id,
      section: question.section,
      maxPoints: question.points,
      earnedPoints: isCorrect ? question.points : 0,
      isCorrect,
      userAnswer,
    };
  }

  // writing-composition
  if (!userAnswer) {
    return {
      questionId: question.id,
      section: question.section,
      maxPoints: question.points,
      earnedPoints: 0,
      isCorrect: false,
      userAnswer: "",
      feedbackVi: "Bạn chưa nhập câu trả lời cho phần viết này.",
    };
  }

  const normalizedUser = normalizeChineseSentence(userAnswer);
  const canonicalMatches = [
    question.answer,
    question.targetWord?.exampleZh ?? "",
  ]
    .filter(Boolean)
    .map(normalizeChineseSentence);

  if (canonicalMatches.includes(normalizedUser)) {
    return {
      questionId: question.id,
      section: question.section,
      maxPoints: question.points,
      earnedPoints: question.points,
      isCorrect: true,
      userAnswer,
      feedbackVi:
        aiGrade?.feedback ??
        `Câu viết chuẩn xác, vận dụng tự nhiên từ mục tiêu «${question.targetWord?.hanzi ?? ""}».`,
    };
  }

  if (aiGrade && typeof aiGrade.score === "number") {
    const clampedAi = Math.min(100, Math.max(0, aiGrade.score));
    const earnedPoints =
      aiGrade.isCorrectUsage && clampedAi >= 90
        ? question.points
        : Math.min(
            question.points,
            Math.max(0, Math.round((clampedAi / 100) * question.points)),
          );
    return {
      questionId: question.id,
      section: question.section,
      maxPoints: question.points,
      earnedPoints,
      isCorrect: aiGrade.isCorrectUsage && clampedAi >= 60,
      userAnswer,
      feedbackVi: aiGrade.feedback,
    };
  }

  const targetHanzi = question.targetWord?.hanzi ?? "";
  const zhChars = countChineseChars(userAnswer);
  const hasEndingPunct = /[。！？!?]$/.test(userAnswer);
  const minChars = question.minChars ?? Math.max(5, targetHanzi.length + 3);

  if (zhChars === 0) {
    return {
      questionId: question.id,
      section: question.section,
      maxPoints: question.points,
      earnedPoints: 0,
      isCorrect: false,
      userAnswer,
      feedbackVi: "Câu trả lời chưa chứa chữ Hán.",
    };
  }

  if (targetHanzi && !userAnswer.includes(targetHanzi)) {
    return {
      questionId: question.id,
      section: question.section,
      maxPoints: question.points,
      earnedPoints: Math.round(question.points * 0.32),
      isCorrect: false,
      userAnswer,
      feedbackVi: `Câu có chữ Hán nhưng chưa đưa từ mục tiêu «${targetHanzi}» vào câu.`,
    };
  }

  if (zhChars < minChars) {
    return {
      questionId: question.id,
      section: question.section,
      maxPoints: question.points,
      earnedPoints: Math.round(question.points * 0.68),
      isCorrect: true,
      userAnswer,
      feedbackVi: `Đã dùng đúng từ «${targetHanzi}», nhưng câu còn hơi ngắn (nên viết từ ${minChars} chữ Hán trở lên).`,
    };
  }

  const earnedPoints = hasEndingPunct
    ? question.points
    : Math.round(question.points * 0.92);

  return {
    questionId: question.id,
    section: question.section,
    maxPoints: question.points,
    earnedPoints,
    isCorrect: true,
    userAnswer,
    feedbackVi: hasEndingPunct
      ? `Tuyệt vời! Bạn đã đặt câu hoàn chỉnh, đúng độ dài và dấu câu với «${targetHanzi}».`
      : `Câu dùng từ «${targetHanzi}» tốt! Nhớ thêm dấu chấm câu tiếng Trung (。/ ？ / ！) ở cuối câu để đạt điểm tối đa.`,
  };
}

export function scoreMockExam(
  exam: HskMockExam,
  answers: Record<string, string>,
  aiGrades?: Record<string, AiWritingGradeResult>,
): MockExamScoreSummary {
  let listeningRaw = 0;
  let readingRaw = 0;
  let writingRaw = 0;
  let correctCount = 0;
  const details: Record<string, QuestionScoreDetail> = {};

  for (const q of exam.questions) {
    const detail = evaluateMockQuestion(q, answers[q.id], aiGrades?.[q.id]);
    details[q.id] = detail;
    if (detail.isCorrect) {
      correctCount += 1;
    }
    if (q.section === "listening") {
      listeningRaw += detail.earnedPoints;
    } else if (q.section === "reading") {
      readingRaw += detail.earnedPoints;
    } else {
      writingRaw += detail.earnedPoints;
    }
  }

  const listeningScore = Math.min(100, Math.max(0, Math.round(listeningRaw)));
  const readingScore = Math.min(100, Math.max(0, Math.round(readingRaw)));
  const writingScore = Math.min(100, Math.max(0, Math.round(writingRaw)));
  const totalScore = listeningScore + readingScore + writingScore;

  return {
    hskLevel: exam.level,
    listeningScore,
    readingScore,
    writingScore,
    totalScore,
    passingScore: exam.passingScore,
    passed: totalScore >= exam.passingScore,
    correctCount,
    totalQuestions: exam.questions.length,
    details,
  };
}
