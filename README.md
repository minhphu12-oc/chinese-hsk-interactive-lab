# Hán Ngữ Lab (汉语实验室)

> Không gian tự học tiếng Trung từ HSK 1 đến HSK 6: học từ vựng, nghe phát âm, luyện viết chữ Hán và theo dõi tiến độ.

🌐 **Dùng thử trực tiếp:** [chinese-hsk-interactive-lab.vercel.app](https://chinese-hsk-interactive-lab.vercel.app/)

Ứng dụng chạy trên trình duyệt, không cần cài đặt. Có thể học ngay; tạo tài khoản bằng tên đăng nhập để đồng bộ tiến độ qua các thiết bị khi máy chủ đã cấu hình cơ sở dữ liệu.

## Tính năng

- **Lộ trình HSK 1–6:** bài học theo chủ đề với chữ Hán, pinyin, nghĩa tiếng Việt, từ loại, bộ thủ, ghi chú ngữ pháp và câu ví dụ.
- **Nghe tiếng Trung:** phát âm từ vựng và câu ví dụ bằng nút nghe; có tốc độ thường và chậm (1.0x, 0.7x). Phần nghe hiểu cũng có trong bài thi thử HSK.
- **Luyện viết:** xem thứ tự nét chữ Hán và thực hành viết trên ô chữ Mễ (米字格).
- **Ôn tập SRS:** lịch ôn lặp lại ngắt quãng, từ đến hạn, mục tiêu hằng ngày, chuỗi học tập và biểu đồ hoạt động.
- **Bài tập từ vựng:** ôn nghĩa, luyện đặt câu và lưu câu đã làm vào sổ tay.
- **Thi thử HSK:** đề cho cấp độ 1–6 gồm nghe hiểu, đọc hiểu và phần viết; xem kết quả, giải thích và lịch sử bài thi.
- **Trợ lý AI:** hỏi đáp trong bài học, hỗ trợ bài tập câu và một số nội dung bài thi. Các tính năng AI cần khóa Gemini của máy chủ hoặc khóa riêng do người dùng cung cấp trong ứng dụng.
- **Tài khoản tên đăng nhập:** lưu và đồng bộ tiến độ học giữa các thiết bị nếu đã cấu hình Neon Postgres.

Ứng dụng hiện tập trung vào nghe mẫu và nghe hiểu; không có thu âm, chấm phát âm hay hội thoại luyện nói.

## Tài khoản và dữ liệu

Đăng nhập chỉ cần tên người dùng, không có mật khẩu. Vì vậy, bất kỳ ai biết tên đều có thể truy cập tài khoản đó; không dùng tên chứa thông tin riêng tư hoặc nội dung cần bảo vệ. Tiến độ được lưu cục bộ trên trình duyệt và đồng bộ lên máy chủ khi `DATABASE_URL` được cấu hình.

Các yêu cầu đến tính năng AI gửi nội dung cần xử lý tới Gemini. Nếu dùng khóa AI do máy chủ cấu hình, khóa đó được giữ ở phía máy chủ; nếu nhập khóa cá nhân, khóa được lưu theo cơ chế cài đặt của ứng dụng trên thiết bị. Gemini có thể áp dụng điều khoản và giới hạn sử dụng riêng cho tài khoản/gói của người dùng.

## Chạy trên máy cá nhân

Yêu cầu Node.js phiên bản tương thích với Next.js 16 và npm.

```bash
git clone https://github.com/minhphu12-oc/chinese-hsk-interactive-lab.git
cd chinese-hsk-interactive-lab
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

### Cấu hình tùy chọn

Tạo `.env.local` từ `.env.example`:

```env
GEMINI_API_KEY=
DATABASE_URL=
```

- `GEMINI_API_KEY`: khóa Gemini phía máy chủ để bật các tính năng AI. Không đưa khóa thật lên GitHub hoặc mã giao diện công khai.
- `DATABASE_URL`: chuỗi kết nối Neon Postgres để bật tài khoản và đồng bộ tiến độ. Nếu không cấu hình, tiến độ chỉ nằm trên trình duyệt hiện tại.

## Build và các lệnh

```bash
npm run dev       # chạy môi trường phát triển
npm run build     # tạo bản production
npm start         # chạy bản production đã build
npm run lint      # kiểm tra quy tắc mã nguồn
npm test          # chạy bộ kiểm thử Vitest
```

## Công nghệ

- Next.js 16, React 19, TypeScript
- Tailwind CSS 4
- Neon Postgres cho tài khoản và đồng bộ tiến độ
- Gemini API cho các tính năng AI tùy chọn
- Triển khai trên Vercel

## Repo

[GitHub: minhphu12-oc/chinese-hsk-interactive-lab](https://github.com/minhphu12-oc/chinese-hsk-interactive-lab)
