# Hán Ngữ Lab (汉语实验室) — Lộ Trình Tự Học Tiếng Trung HSK 1 → HSK 6

Ứng dụng web tự học tiếng Trung thiết kế theo phong cách tối giản, tập trung cao độ, tích hợp đầy đủ lộ trình từ **HSK 1 đến HSK 6**, phát âm 2 tốc độ, luyện viết nét chữ Hán trên ô chữ Mễ (米字格), thuật toán lặp lại ngắt quãng **SM-2**, giữ chuỗi **Daily Streak** và trợ lý **Gemini AI**.

## Tính năng nổi bật

- **Lộ trình 6 cấp độ HSK 1 → HSK 6:** Đầy đủ 150 từ HSK 1 (10 bài học chủ đề) cùng hệ thống bài học thực hành chuyên sâu cho HSK 2, HSK 3, HSK 4, HSK 5 và HSK 6 kèm Pinyin, Âm Hán Việt, Từ loại, Bộ thủ, Mẹo chiết tự, Câu ví dụ song ngữ và Điểm ngữ pháp.
- **Audio phát âm 2 tốc độ (`1.0x` & `0.7x`):** Nghe rõ thanh điệu từng từ và từng câu ví dụ kèm hiệu ứng sóng âm trực quan.
- **Phòng luyện viết chữ Hán (`HanziWriter`):** Xem hoạt ảnh thứ tự nét bút chuẩn (đánh dấu màu đỏ chu sa cho bộ thủ) và tự tô/viết kiểm tra trực tiếp bằng chuột hoặc màn hình cảm ứng trên lưới ô chữ Mễ.
- **Trợ lý AI (`@google/genai`):**
  - **Hỏi đáp Ngữ pháp & Từ vựng (`/api/ai/chat`)** theo đúng ngữ cảnh bài học.
  - **Chấm điểm Nói & Thanh điệu (`/api/ai/grade-speech`)** từ micro thu âm đa phương thức.
  - **Chấm điểm Đặt câu tiếng Trung (`/api/ai/grade-vocab`)** và lưu nhật ký câu đã sửa.
- **Lưu trữ tiến độ bền vững 3 lớp (Không mất dữ liệu khi thoát web):**
  1. Lưu tức thì vào `localStorage` + gửi `navigator.sendBeacon` khi đóng tab.
  2. Tự động đồng bộ xuống tệp JSON phía máy chủ (`data/user-progress.json` qua `/api/progress`).
  3. Cho phép Xuất / Nhập tệp sao lưu `.json` cá nhân bất cứ lúc nào.

## Khởi chạy trên máy cá nhân

```bash
npm install
cp .env.example .env.local # (Tùy chọn) Thêm GEMINI_API_KEY để bật AI đám mây
npm run dev
```

Mở trình duyệt tại `http://localhost:3000` (hoặc cấu hình khóa Gemini trực tiếp tại nút `⚙ AI & Sao lưu` trên thanh đầu trang).

## Kiểm thử & Build

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```
