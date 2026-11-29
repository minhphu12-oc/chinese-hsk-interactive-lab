# Hán Ngữ Lab (汉语实验室) — Lộ Trình Tự Học Tiếng Trung HSK 1 → HSK 6

## Dùng trực tiếp trên web

🌐 **[Mở Hán Ngữ Lab](https://chinese-hsk-interactive-lab.vercel.app)** — không cần cài đặt.

Tiến độ học được lưu riêng trong trình duyệt và thiết bị bạn đang dùng. Để chuyển dữ liệu sang thiết bị khác, hãy dùng chức năng Sao lưu / Nhập dữ liệu trong ứng dụng.

Ứng dụng web tự học tiếng Trung thiết kế theo phong cách tối giản, tập trung cao độ, tích hợp đầy đủ lộ trình từ **HSK 1 đến HSK 6**, giọng đọc **Neural Mandarin TTS** 2 tốc độ, luyện viết nét chữ Hán trên ô chữ Mễ (米字格), **Phòng Luyện Giao Tiếp AI (Zero-Setup)**, **Phòng Thi Thử HSK Chuẩn Quốc Tế 3 Kỹ Năng**, thuật toán lặp lại ngắt quãng **SM-2** và giữ chuỗi **Daily Streak**.

## Tính năng nổi bật

- **Lộ trình 6 cấp độ HSK 1 → HSK 6:** Đầy đủ 150 từ HSK 1 (10 bài học chủ đề) cùng hệ thống bài học thực hành chuyên sâu cho HSK 2, HSK 3, HSK 4, HSK 5 và HSK 6 kèm Pinyin, Âm Hán Việt, Từ loại, Bộ thủ, Mẹo chiết tự, Câu ví dụ song ngữ và Điểm ngữ pháp.
- **Giọng đọc Neural Mandarin TTS 2 tốc độ (`1.0x` & `0.7x` qua `/api/tts`):** Truyền phát trực tiếp âm thanh tiếng Trung phổ thông tự nhiên (`audio/mpeg`) kết hợp bộ đệm LRU tốc độ cao (< 5ms cho từ lặp lại), hoạt động ổn định trên mọi trình duyệt kể cả khi máy tính không cài đặt gói giọng đọc `zh-CN`.
- **Phòng Luyện Giao Tiếp & Phản Xạ Nói AI (`/speaking` — Mở web dùng ngay):**
  - 6 bối cảnh đóng vai thực tế trải dài từ **HSK 1 → HSK 6** (*Làm quen ở Bắc Kinh, Gọi món Trung Hoa, Tàu cao tốc & Du lịch, Phỏng vấn công nghệ, Cân bằng kỷ nguyên số, Tranh biện văn hóa & Thành ngữ*).
  - Tự động phát giọng đối thoại của AI, thu âm trực tiếp kèm biểu đồ sóng âm Web Audio API, chấm điểm phát âm & biến điệu (`3+3`, `一`, `不`), sửa câu tự nhiên và gợi ý 3 hướng trả lời tiếp theo.
- **Phòng Thi Thử HSK Chuẩn Quốc Tế 3 Kỹ Năng (`/mock-exam`):**
  - Đề thi mô phỏng cấu trúc Hanban đầy đủ cho cả **6 cấp độ HSK 1 → HSK 6** bấm giờ thực tế: **一、听力 (Nghe hiểu — 100đ)** · **二、阅读 (Đọc hiểu — 100đ)** · **三、书写 (Sắp xếp từ `连词成句` & Viết câu chấm điểm AI — 100đ)**.
  - Xuất phiếu báo điểm chính thức **HSK 成绩报告单** trên thang 300 điểm (Đạt ≥ 180), xem lại đáp án từng câu kèm giải thích ngữ pháp tiếng Việt và lưu lịch sử thi vĩnh viễn vào Sổ tay.
- **Phòng luyện viết chữ Hán (`HanziWriter`):** Xem hoạt ảnh thứ tự nét bút chuẩn (đánh dấu màu đỏ chu sa cho bộ thủ) và tự tô/viết kiểm tra trực tiếp trên lưới ô chữ Mễ.
- **Hệ thống AI Tích hợp sẵn 100% (Zero-Setup):**
  - Toàn bộ tính năng **Hội thoại nhập vai (`/api/ai/speaking-partner`)**, **Hỏi đáp Ngữ pháp (`/api/ai/chat`)**, **Chấm phát âm (`/api/ai/grade-speech`)** và **Chấm đặt câu (`/api/ai/grade-vocab`)** hoạt động ngay lập tức khi mở web mà không yêu cầu người dùng nhập API Key (tự động nâng cấp lên `@google/genai` nếu máy chủ có cấu hình `GEMINI_API_KEY`).
- **Tài khoản và đồng bộ tiến độ:** Có thể tạo tài khoản hoặc đăng nhập chỉ bằng tên để lưu từ vựng SRS, chuỗi Streak, sổ tay và lịch sử thi trên máy chủ, rồi tiếp tục học ở thiết bị khác. Không có mật khẩu: ai biết tên đăng nhập có thể vào tài khoản đó. Khi chưa cấu hình `DATABASE_URL`, tiến độ vẫn được lưu trên trình duyệt hiện tại; hỗ trợ xuất / nhập tệp sao lưu `.json`.

## Khởi chạy trên máy cá nhân

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:3000` để học từ vựng, nghe phát âm, luyện giao tiếp và thi thử HSK. Chấm phát âm từ bản thu cần `GEMINI_API_KEY` trong `.env.local` hoặc khóa cá nhân trong phần cài đặt; khi chưa kết nối được Gemini, ứng dụng sẽ không đưa ra điểm phát âm giả. Các chức năng đối chiếu văn bản được ghi rõ là không đánh giá giọng nói.

## Kiểm thử & Build

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```
