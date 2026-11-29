import type { Metadata } from "next";
import Link from "next/link";
import { SpeakingPartnerLab } from "@/components/ai/SpeakingPartnerLab";

export const metadata: Metadata = {
  title: "Phòng Luyện Giao Tiếp & Phản Xạ Nói AI (HSK 1 → HSK 6) — Hán Ngữ Lab",
  description:
    "Luyện phản xạ nghe nói tiếng Trung thực chiến theo 6 bối cảnh nhập vai HSK 1 đến HSK 6 với giọng đọc Neural Mandarin tự nhiên, chấm điểm phát âm & sửa câu tức thì.",
};

export default function SpeakingStudioPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--jade)]/30 bg-[var(--jade-soft)] px-3 py-1 text-xs font-semibold text-[var(--jade)]">
            <span>🎙 AI Speaking Studio · Tích hợp sẵn 100% — Mở trang là đối thoại ngay</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
            Phòng Luyện Giao Tiếp & Phản Xạ Nói AI — HSK 1 → HSK 6
          </h1>
          <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
            Nhập vai trực tiếp trong 6 bối cảnh giao tiếp đời thực từ Bắc Kinh, Thượng Hải đến diễn đàn học thuật. Nghe giọng đọc chuẩn bản xứ 2 tốc độ, thu âm trực tiếp hoặc chọn gợi ý phản xạ và nhận chỉnh sửa câu tự nhiên ngay sau từng lượt nói.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/mock-exam"
            className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold transition hover:border-[var(--vermilion)]"
          >
            📝 Thi thử HSK 3 Kỹ năng
          </Link>
          <Link
            href="/notebook"
            className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold transition hover:border-[var(--vermilion)]"
          >
            📓 Sổ tay câu đã lưu
          </Link>
        </div>
      </div>

      <SpeakingPartnerLab />
    </div>
  );
}
