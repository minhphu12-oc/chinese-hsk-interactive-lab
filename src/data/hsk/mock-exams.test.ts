import { describe, expect, it } from "vitest";
import { getWordById, type HskLevelNumber } from "./index";
import {
  HSK_MOCK_EXAMS,
  createRandomizedMockExam,
  evaluateMockQuestion,
  getExamQuestionSignature,
  getMockExamByLevel,
  getMockQuestionPoolByLevel,
  normalizeChineseSentence,
  scoreMockExam,
} from "./mock-exams";

describe("Official HSK 1–6 Mock Exams dataset & 300-point scoring engine", () => {
  const EXPECTED_LEVELS: HskLevelNumber[] = [1, 2, 3, 4, 5, 6];

  it("includes complete mock exams for all 6 HSK levels (HSK 1 through HSK 6)", () => {
    expect(HSK_MOCK_EXAMS).toHaveLength(6);
    const levels = HSK_MOCK_EXAMS.map((exam) => exam.level);
    expect(levels).toEqual(EXPECTED_LEVELS);

    for (const level of EXPECTED_LEVELS) {
      const exam = getMockExamByLevel(level);
      expect(exam.level).toBe(level);
      expect(exam.totalPoints).toBe(300);
      expect(exam.passingScore).toBe(180);
      expect(exam.durationMinutes).toBeGreaterThanOrEqual(20);
      expect(exam.questions.length).toBeGreaterThanOrEqual(12);
    }
  });

  it("enforces 100/100/100 section point allocation and authentic Hanban question types on every level", () => {
    for (const exam of HSK_MOCK_EXAMS) {
      const listeningQs = exam.questions.filter((q) => q.section === "listening");
      const readingQs = exam.questions.filter((q) => q.section === "reading");
      const writingQs = exam.questions.filter((q) => q.section === "writing");

      expect(listeningQs.length).toBeGreaterThanOrEqual(4);
      expect(readingQs.length).toBeGreaterThanOrEqual(4);
      expect(writingQs.length).toBeGreaterThanOrEqual(4);

      const sumPoints = (items: typeof exam.questions) =>
        items.reduce((acc, q) => acc + q.points, 0);

      expect(sumPoints(listeningQs)).toBe(100);
      expect(sumPoints(readingQs)).toBe(100);
      expect(sumPoints(writingQs)).toBe(100);

      const kinds = new Set(exam.questions.map((q) => q.kind));
      expect(kinds.has("listening-tf")).toBe(true);
      expect(kinds.has("listening-mcq")).toBe(true);
      expect(kinds.has("reading-fill")).toBe(true);
      expect(kinds.has("reading-order")).toBe(true);
      expect(kinds.has("reading-passage")).toBe(true);
      expect(kinds.has("writing-scramble")).toBe(true);
      expect(kinds.has("writing-composition")).toBe(true);
    }
  });

  it("validates answer keys, audio scripts, scramble tiles, target words, and Vietnamese explanations", () => {
    const seenIds = new Set<string>();

    for (const exam of HSK_MOCK_EXAMS) {
      for (const q of exam.questions) {
        expect(seenIds.has(q.id)).toBe(false);
        seenIds.add(q.id);

        expect(q.promptZh.trim().length).toBeGreaterThan(0);
        expect(q.pinyin.trim().length).toBeGreaterThan(0);
        expect(q.answer.trim().length).toBeGreaterThan(0);
        expect(q.answerVi.trim().length).toBeGreaterThan(0);
        expect(q.explanation.trim().length).toBeGreaterThan(15);
        expect(q.testedWordIds.length).toBeGreaterThan(0);

        for (const wordId of q.testedWordIds) {
          const vocab = getWordById(wordId);
          expect(vocab, `Missing wordId ${wordId} in question ${q.id}`).toBeDefined();
        }

        if (q.section === "listening") {
          expect(q.audioScriptZh?.trim().length).toBeGreaterThan(4);
        }

        if (
          q.kind === "listening-tf" ||
          q.kind === "listening-mcq" ||
          q.kind === "reading-fill" ||
          q.kind === "reading-order" ||
          q.kind === "reading-passage"
        ) {
          const optionKeys = q.options.map((opt) => opt.key);
          expect(optionKeys).toContain(q.answer);
        }

        if (q.kind === "reading-order") {
          expect(q.clauses).toHaveLength(3);
        }

        if (q.kind === "reading-passage") {
          expect(q.passageZh?.trim().length).toBeGreaterThan(15);
        }

        if (q.kind === "writing-scramble") {
          expect(q.tiles?.length).toBeGreaterThanOrEqual(3);
          const joinedTiles = normalizeChineseSentence(
            (q.tiles ?? []).map((t) => t.textZh).join(""),
          );
          const sortedTileChars = Array.from(joinedTiles).sort().join("");
          const sortedAnswerChars = Array.from(normalizeChineseSentence(q.answer))
            .sort()
            .join("");
          expect(sortedTileChars).toBe(sortedAnswerChars);
        }

        if (q.kind === "writing-composition") {
          expect(q.targetWord).toBeDefined();
          expect(q.answer.includes(q.targetWord!.hanzi)).toBe(true);
          expect(getWordById(q.targetWord!.wordId)?.hanzi).toBe(
            q.targetWord!.hanzi,
          );
        }
      }
    }
  });

  it("computes 300-point scores accurately and enforces the >= 180 passing threshold", () => {
    for (const exam of HSK_MOCK_EXAMS) {
      // 1. Perfect attempt => 100 + 100 + 100 = 300, passed = true
      const perfectAnswers: Record<string, string> = {};
      for (const q of exam.questions) {
        perfectAnswers[q.id] = q.answer;
      }
      const perfect = scoreMockExam(exam, perfectAnswers);
      expect(perfect.listeningScore).toBe(100);
      expect(perfect.readingScore).toBe(100);
      expect(perfect.writingScore).toBe(100);
      expect(perfect.totalScore).toBe(
        perfect.listeningScore + perfect.readingScore + perfect.writingScore,
      );
      expect(perfect.totalScore).toBe(300);
      expect(perfect.passed).toBe(true);
      expect(perfect.correctCount).toBe(exam.questions.length);

      // 2. Empty attempt => 0 / 300, passed = false
      const empty = scoreMockExam(exam, {});
      expect(empty.listeningScore).toBe(0);
      expect(empty.readingScore).toBe(0);
      expect(empty.writingScore).toBe(0);
      expect(empty.totalScore).toBe(0);
      expect(empty.passed).toBe(false);
    }

    // 3. Exact threshold verification around 180 points on HSK 3
    const hsk3 = getMockExamByLevel(3);
    const sevenCorrectAnswers: Record<string, string> = {};
    // 7 questions * 25 pts = 175 pts (< 180 => fail)
    for (const q of hsk3.questions.slice(0, 7)) {
      sevenCorrectAnswers[q.id] = q.answer;
    }
    const almostPass = scoreMockExam(hsk3, sevenCorrectAnswers);
    expect(almostPass.totalScore).toBe(175);
    expect(
      almostPass.listeningScore + almostPass.readingScore + almostPass.writingScore,
    ).toBe(almostPass.totalScore);
    expect(almostPass.passed).toBe(false);

    // 8 questions * 25 pts = 200 pts (>= 180 => pass)
    const eightCorrectAnswers = {
      ...sevenCorrectAnswers,
      [hsk3.questions[7].id]: hsk3.questions[7].answer,
    };
    const clearPass = scoreMockExam(hsk3, eightCorrectAnswers);
    expect(clearPass.totalScore).toBe(200);
    expect(
      clearPass.listeningScore + clearPass.readingScore + clearPass.writingScore,
    ).toBe(clearPass.totalScore);
    expect(clearPass.passed).toBe(true);

    // Exact 180 score using AI writing grade (7 * 25 = 175 + 5 writing pts = 180 => pass!)
    const writingCompQ = hsk3.questions.find(
      (q) => q.kind === "writing-composition",
    )!;
    const exact180 = scoreMockExam(
      hsk3,
      { ...sevenCorrectAnswers, [writingCompQ.id]: "我习惯学习。" },
      {
        [writingCompQ.id]: {
          score: 20, // 20% of 25 pts = 5 pts -> 175 + 5 = 180!
          isCorrectUsage: false,
          correctedSentence: writingCompQ.answer,
          correctedPinyin: writingCompQ.answerPinyin ?? "",
          vietnameseMeaning: writingCompQ.answerVi,
          feedback: "Câu quá ngắn.",
          grammarTip: "Mở rộng câu.",
        },
      },
    );
    expect(exact180.totalScore).toBe(180);
    expect(exact180.passed).toBe(true);
  });

  it("grades word-scramble alternative orders and writing compositions fairly", () => {
    const hsk1 = getMockExamByLevel(1);
    const scrambleQ = hsk1.questions.find((q) => q.id === "hsk1-q9")!;
    // Without trailing period + accepted alternative order
    const altResult = evaluateMockQuestion(scrambleQ, "我明天上午去商店买水果");
    expect(altResult.isCorrect).toBe(true);
    expect(altResult.earnedPoints).toBe(25);

    const compQ = hsk1.questions.find((q) => q.id === "hsk1-q11")!;
    const customSentence = evaluateMockQuestion(
      compQ,
      "我有很多中国朋友，他们都很热情。",
    );
    expect(customSentence.isCorrect).toBe(true);
    expect(customSentence.earnedPoints).toBe(25);

    const missingTarget = evaluateMockQuestion(compQ, "我今天去学校学习汉语。");
    expect(missingTarget.isCorrect).toBe(false);
    expect(missingTarget.earnedPoints).toBeLessThan(15);
  });

  it("expands every HSK level pool to 36+ questions and generates zero-overlap randomized 300-point exams", () => {
    const seenPoolIds = new Set<string>();

    for (const level of EXPECTED_LEVELS) {
      const pool = getMockQuestionPoolByLevel(level);
      expect(pool.length).toBeGreaterThanOrEqual(36);

      for (const q of pool) {
        expect(seenPoolIds.has(q.id)).toBe(false);
        seenPoolIds.add(q.id);
        for (const wordId of q.testedWordIds) {
          expect(getWordById(wordId), `Missing wordId ${wordId} in ${q.id}`).toBeDefined();
        }
        if (q.kind === "writing-scramble") {
          const joinedTiles = normalizeChineseSentence(
            (q.tiles ?? []).map((t) => t.textZh).join(""),
          );
          const sortedTiles = Array.from(joinedTiles).sort().join("");
          const sortedAnswer = Array.from(normalizeChineseSentence(q.answer))
            .sort()
            .join("");
          expect(sortedTiles).toBe(sortedAnswer);
        }
        if (q.kind === "writing-composition") {
          expect(q.targetWord).toBeDefined();
          expect(q.answer.includes(q.targetWord!.hanzi)).toBe(true);
          expect(getWordById(q.targetWord!.wordId)?.hanzi).toBe(
            q.targetWord!.hanzi,
          );
        }
      }

      const firstDraw = createRandomizedMockExam(level);
      const secondDraw = createRandomizedMockExam(
        level,
        firstDraw.questions.map((q) => q.id),
      );
      expect(firstDraw.questions).toHaveLength(12);
      expect(secondDraw.questions).toHaveLength(12);
      expect(firstDraw.variantCode).toBeDefined();
      expect(secondDraw.variantCode).toBeDefined();
      expect(getExamQuestionSignature(secondDraw)).not.toBe(
        getExamQuestionSignature(firstDraw),
      );

      const firstIds = new Set(firstDraw.questions.map((q) => q.id));
      const overlapCount = secondDraw.questions.filter((q) =>
        firstIds.has(q.id),
      ).length;
      expect(overlapCount).toBe(0);

      for (const drawn of [firstDraw, secondDraw]) {
        const perfect: Record<string, string> = {};
        for (const q of drawn.questions) {
          perfect[q.id] = q.answer;
        }
        const summary = scoreMockExam(drawn, perfect);
        expect(summary.listeningScore).toBe(100);
        expect(summary.readingScore).toBe(100);
        expect(summary.writingScore).toBe(100);
        expect(summary.totalScore).toBe(300);
      }
    }
  });
});
