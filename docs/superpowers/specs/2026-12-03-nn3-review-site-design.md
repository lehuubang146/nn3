# Thiết kế Website Ôn Tập Nhật Ngữ 3 (NN3)

**Ngày:** 2026-12-03  
**Nguồn dữ liệu duy nhất:** `De_cuong_NN3_day_du_cau_hoi_4_lua_chon_to_dam_dap_an.docx` (300 câu hỏi + 10 bài đọc)  
**Triển khai:** GitHub Pages tại `https://lehuubang146.github.io/nn3/` (Repo: `https://github.com/lehuubang146/nn3`)

---

## 1. Mục tiêu & Nguyên tắc cốt lõi

1. **Chính xác 100% theo tài liệu gốc:** Không thêm bớt bất kỳ từ nào từ bên ngoài. Giữ nguyên toàn bộ câu hỏi, 4 lựa chọn A–D (câu 1–270), đáp án tô đậm trong file gốc, danh sách mảnh ghép câu 271–300 (không tự tạo A–D), và 10 bài đọc hiểu.
2. **Ảnh chụp màn hình gốc ẩn mặc định:** Render từng trang của file `.docx` gốc thông qua Microsoft Word -> PDF -> PNG. Ảnh gốc **không bao giờ tự động hiển thị**; chỉ khi người dùng bấm nút **"Xem ảnh gốc (Trang X)"** ở từng câu hỏi hoặc bài đọc thì Modal/Drawer mới mở ảnh trang gốc tương ứng.
3. **Trải nghiệm ôn tập đầy đủ 3 chế độ:**
   - **Luyện tập (Practice):** Chọn đáp án A–D có chấm điểm ngay (câu 1–270), bấm ghép mảnh từ (câu 271–300), lọc theo Phần 1–7, trộn đề, lưu tiến độ và ôn lại các câu làm sai qua `localStorage`.
   - **Ôn nhanh (Review Sheet):** Hiển thị toàn bộ danh sách câu hỏi theo phần, công tắc Ẩn/Hiện đáp án đúng, tìm kiếm theo số câu hoặc từ khóa tiếng Nhật.
   - **Bài đọc (Reading 1–10):** Đọc 10 bài đọc hiểu với cỡ chữ tùy chỉnh (Nhỏ / Vừa / Lớn) và nút mở ảnh gốc từng bài.

---

## 2. Kiến trúc hệ thống & Tech Stack

- **Framework:** Vite + React 19 + TypeScript (SPA tĩnh, phù hợp hoàn toàn với GitHub Pages).
- **UI & Styling:** Tailwind CSS v4 + shadcn/ui (Radix UI primitives: Dialog, Tabs) + `@phosphor-icons/react` (1 bộ icon đồng nhất, `strokeWidth` chuẩn).
- **Typography:** `Noto Sans JP` (hiển thị Kanji/Kana sắc nét) + `Plus Jakarta Sans` (tiếng Việt & UI) + `JetBrains Mono` (số câu, trang).
- **Palette & Visual Direction:** Editorial Japanese Study Surface — nền giấy ấm sáng `#FAFAF8`, bề mặt thẻ `#FFFFFF`, viền mảnh `#E5E5E0`, chữ chính `#18181B`, 1 màu nhấn chủ đạo Indigo `#1E3A5F` (khóa nhất quán toàn trang), trạng thái đúng `#15803D` / sai `#B91C1C`.
- **GitHub Pages Config:** `vite.config.ts` cấu hình `base: '/nn3/'`, mọi đường dẫn ảnh trang gốc dùng `${import.meta.env.BASE_URL}source-pages/page-XX.png`. Kèm `.github/workflows/deploy.yml` tự động build & deploy khi push lên `main`.

---

## 3. Pipeline Trích Xuất Dữ Liệu & Render Ảnh Gốc

### 3.1. Render ảnh trang gốc (`scripts/render_source_pages.py`)
1. Dùng `win32com.client` (Microsoft Word COM) chuyển `De_cuong_NN3_day_du_cau_hoi_4_lua_chon_to_dam_dap_an.docx` sang file PDF tạm (giữ 100% font, khoảng trắng, tô đậm, layout gốc).
2. Dùng `pymupdf` (`fitz`) render từng trang PDF ở độ phân giải cao thành `public/source-pages/page-01.png`, `page-02.png`, ...
3. Quét text từng trang PDF để lập bảng ánh xạ chính xác `Câu 1..300 -> pageNumber` và `Bài đọc 1..10 -> pageNumber`.

### 3.2. Trích xuất XML & Kiểm chứng (`scripts/extract_docx.py`)
- Đọc trực tiếp `word/document.xml`, tách chuẩn theo `<w:p>` và `<w:br/>` (xử lý đặc biệt các đoạn có line-break như `Câu 271`–`Câu 300` và `Câu 300` nối liền `Bài đọc 1`).
- Tách riêng dòng furigana (nếu có) và dòng nội dung chính, không làm mất ký tự nào.
- Phát hiện đáp án đúng của Câu 1–270 bằng cờ tô đậm `<w:b>` trên các dòng `A.`, `B.`, `C.`, `D.`.
- Xuất ra `src/data/nn3-data.json` gồm:
  - `meta`: tiêu đề, học kỳ, ghi chú gốc từ đầu tài liệu.
  - `sections`: 7 phần (`PHẦN 1 – TỪ VỰNG` ... `PHẦN 7 – SẮP XẾP CÂU (271–300)`).
  - `questions`: 300 object (`id`, `number`, `sectionId`, `type: 'mcq' | 'reorder'`, `prompt`, `furiganaLines?`, `options?`, `correctOption?`, `tokens?`, `pageNumber`).
  - `readings`: 10 object (`id`, `number`, `title`, `paragraphs`, `pageNumber`).
- **Script kiểm chứng (`scripts/verify_data.py`):** Tự động kiểm tra:
  - Đủ 300 câu (1..300), không thiếu/trùng số câu.
  - Câu 1–270: mỗi câu có đủ 4 lựa chọn A, B, C, D và đúng 1 đáp án tô đậm.
  - Câu 271–300: giữ nguyên mảnh từ `/`, không có lựa chọn A–D giả.
  - Đủ 10 bài đọc (1..10), mỗi mục đều có `pageNumber` hợp lệ trỏ tới file ảnh PNG tồn tại thực tế.

---

## 4. Trạng thái UI & Kiểm thử

- **4 trạng thái UI chuẩn:** Loading skeleton khi tải dữ liệu/ảnh, Empty state (ví dụ khi lọc "Câu làm sai" chưa có dữ liệu), Error state (kèm nút thử lại khi ảnh gốc tải lỗi), Responsive Desktop & Mobile.
- **Kiểm thử:**
  - Unit tests bằng Vitest cho data integrity, logic chấm điểm trắc nghiệm, logic ghép câu 271–300, và bộ lọc tiến độ.
  - Build check (`npm run build`) xác nhận TypeScript clean và bundle chạy đúng với `base: '/nn3/'`.
