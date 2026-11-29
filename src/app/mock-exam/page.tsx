import type { Metadata } from "next";
import { HskMockExamClient } from "@/components/exam/HskMockExamClient";

export const metadata: Metadata = {
  title: "Thi Thử HSK 1–6 Chuẩn Quốc Tế (Nghe · Đọc · Viết) | Hán Ngữ Lab",
  description:
    "Phòng thi thử HSK 1 đến HSK 6 mô phỏng chuẩn quốc tế thang điểm 300: băng nghe tiếng Trung thực tế, đọc hiểu, sắp xếp câu và giám khảo AI chấm bài viết trực tiếp.",
};

export default function MockExamPage() {
  return <HskMockExamClient />;
}
