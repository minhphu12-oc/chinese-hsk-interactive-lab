export function AiDataNotice() {
  return (
    <p className="rounded-xl border border-[var(--border)] bg-[var(--bg-muted)] px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--fg-muted)]">
      Nội dung bạn gửi và bản thu âm (nếu có) sẽ được gửi đến Google Gemini để xử lý. Với gói miễn phí, Google có thể dùng nội dung để cải thiện sản phẩm; vui lòng không gửi thông tin cá nhân. {" "}
      <a
        href="https://ai.google.dev/gemini-api/docs/pricing"
        target="_blank"
        rel="noreferrer"
        className="font-medium text-[var(--vermilion)] underline underline-offset-2"
      >
        Xem cách Google xử lý dữ liệu
      </a>
    </p>
  );
}
