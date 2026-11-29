import type { HskLevelNumber } from "./types";

export interface HskPdfAudioSet {
  setNumber: number;
  label: string;
  pdfUrl: string;
  audioUrl: string;
}

export interface HskLevelPdfResource {
  level: HskLevelNumber;
  pageUrl: string;
  tests: HskPdfAudioSet[];
}

export const THATS_MANDARIN_ARCHIVE_URL = "https://www.thatsmandarin.com/hsk/";

export const HSK_PDF_AUDIO_RESOURCES: Record<
  HskLevelNumber,
  HskLevelPdfResource
> = {
  1: {
    level: 1,
    pageUrl:
      "https://www.thatsmandarin.com/hsk-level-1-downloadable-hsk-practice-test/",
    tests: [
      {
        setNumber: 1,
        label: "Đề 1 (HSK 1)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK1.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK1.mp3",
      },
      {
        setNumber: 2,
        label: "Đề 2 (HSK 1)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK1-2.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK1-2.mp3",
      },
      {
        setNumber: 3,
        label: "Đề 3 (HSK 1)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK1-3.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK1-3.mp3",
      },
    ],
  },
  2: {
    level: 2,
    pageUrl: "https://www.thatsmandarin.com/hsk-level-2-hsk-test-download/",
    tests: [
      {
        setNumber: 1,
        label: "Đề 1 (HSK 2)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK2.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK2.mp3",
      },
      {
        setNumber: 2,
        label: "Đề 2 (HSK 2)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK2-2.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK2-2.mp3",
      },
      {
        setNumber: 3,
        label: "Đề 3 (HSK 2)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/H212-3.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/H2K2-3.mp3",
      },
    ],
  },
  3: {
    level: 3,
    pageUrl:
      "https://www.thatsmandarin.com/hsk-level-3-downloadable-hsk-test/",
    tests: [
      {
        setNumber: 1,
        label: "Đề 1 (HSK 3)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK3.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK3.mp3",
      },
      {
        setNumber: 2,
        label: "Đề 2 (HSK 3)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK3-2.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK3-2.mp3",
      },
      {
        setNumber: 3,
        label: "Đề 3 (HSK 3)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK3-3.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK3-3.mp3",
      },
    ],
  },
  4: {
    level: 4,
    pageUrl:
      "https://www.thatsmandarin.com/hsk-level-4-hsk-practice-test/",
    tests: [
      {
        setNumber: 1,
        label: "Đề 1 (HSK 4)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK4.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK4.mp3",
      },
      {
        setNumber: 2,
        label: "Đề 2 (HSK 4)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK4-2.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK4-2.mp3",
      },
      {
        setNumber: 3,
        label: "Đề 3 (HSK 4)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK4-3.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK4-3.mp3",
      },
    ],
  },
  5: {
    level: 5,
    pageUrl: "https://www.thatsmandarin.com/hsk-level-5-hsk-test-downloads/",
    tests: [
      {
        setNumber: 1,
        label: "Đề 1 (HSK 5)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK5.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK5.mp3",
      },
      {
        setNumber: 2,
        label: "Đề 2 (HSK 5)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK5-2.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK5-2.mp3",
      },
      {
        setNumber: 3,
        label: "Đề 3 (HSK 5)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK5-3.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK5-3.mp3",
      },
    ],
  },
  6: {
    level: 6,
    pageUrl:
      "https://www.thatsmandarin.com/hsk-level-6-hsk-practice-test/",
    tests: [
      {
        setNumber: 1,
        label: "Đề 1 (HSK 6)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK6.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK6.mp3",
      },
      {
        setNumber: 2,
        label: "Đề 2 (HSK 6)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK6-2.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK6-2.mp3",
      },
      {
        setNumber: 3,
        label: "Đề 3 (HSK 6)",
        pdfUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK6-3.pdf",
        audioUrl:
          "https://www.thatsmandarin.com/wp-content/uploads/2017/07/HSK6-3.mp3",
      },
    ],
  },
};
