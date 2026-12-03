# NN3 Review Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Xây dựng website ôn tập Nhật Ngữ 3 chính xác 100% theo file `De_cuong_NN3_day_du_cau_hoi_4_lua_chon_to_dam_dap_an.docx`, hỗ trợ 3 chế độ (Luyện tập, Ôn nhanh, Bài đọc), ẩn ảnh chụp trang gốc cho tới khi người dùng bấm xem, và sẵn sàng deploy lên GitHub Pages (`https://lehuubang146.github.io/nn3/`).

**Architecture:** Pipeline Python đọc trực tiếp XML của `.docx` và dùng Microsoft Word + PyMuPDF render từng trang thành ảnh PNG trong `public/source-pages/`, xuất dữ liệu chuẩn hóa + số trang ra `src/data/nn3-data.json` kèm script kiểm chứng tự động. Frontend dùng Vite + React + TypeScript + Tailwind CSS v4 + Radix UI primitives, cấu hình `base: '/nn3/'` và GitHub Actions workflow.

**Tech Stack:** Python 3.14 (`win32com.client`, `pymupdf`), Node 24, Vite, React, TypeScript, Tailwind CSS v4, `@radix-ui/react-dialog`, `@radix-ui/react-tabs`, `@phosphor-icons/react`, Vitest.

## Global Constraints

- Dữ liệu hiển thị phải khớp 100% nguyên văn file `De_cuong_NN3_day_du_cau_hoi_4_lua_chon_to_dam_dap_an.docx`, không thêm bớt từ bên ngoài.
- Ảnh chụp trang gốc luôn ẩn mặc định; chỉ hiển thị trong Modal/Drawer khi người dùng bấm nút xem ảnh gốc.
- `vite.config.ts` phải đặt `base: '/nn3/'` và mọi đường dẫn ảnh trong `public/` phải dùng `import.meta.env.BASE_URL`.
- Không dùng emoji thay icon; sử dụng `@phosphor-icons/react` đồng nhất.

---

### Task 1: Render ảnh trang gốc từ `.docx` và lập bảng ánh xạ số trang

**Files:**
- Create: `scripts/render_source_pages.py`
- Output: `public/source-pages/page-*.png` and `scripts/page_map.json`

- [ ] **Step 1: Kiểm tra thư viện PDF->PNG có sẵn (`fitz`/PyMuPDF) hoặc cài đặt nếu thiếu**
  Run: `python -c "import win32com.client, fitz; print('OK')"`
- [ ] **Step 2: Viết `scripts/render_source_pages.py`**
  - Dùng `Word.Application` export `De_cuong_NN3_day_du_cau_hoi_4_lua_chon_to_dam_dap_an.docx` ra PDF tạm.
  - Dùng `fitz` (PyMuPDF) render từng trang PDF thành `public/source-pages/page-01.png`, `page-02.png`, ... ở zoom `2.0`.
  - Quét text từng trang PDF để ghi `scripts/page_map.json` ánh xạ `"Câu 1."` .. `"Câu 300."` và `"Bài đọc 1"` .. `"Bài đọc 10"` sang `pageNumber`.
- [ ] **Step 3: Chạy `python scripts/render_source_pages.py` và kiểm tra kết quả**
  Expected: Tạo đủ file `public/source-pages/page-*.png` và `scripts/page_map.json` ánh xạ đủ 300 câu + 10 bài đọc.

---

### Task 2: Trích xuất dữ liệu `.docx` thành JSON & Script kiểm chứng 100% nguyên văn

**Files:**
- Create: `scripts/extract_docx.py`
- Create: `scripts/verify_data.py`
- Output: `src/data/nn3-data.json`

- [ ] **Step 1: Viết `scripts/extract_docx.py`**
  - Parse `word/document.xml`, xử lý chính xác `<w:br/>` bên trong `<w:p>` để tách rạch ròi `Câu 271`–`Câu 300` (gồm dòng furigana phụ nếu có và dòng mảnh từ `/`) và tách `Câu 300` khỏi `Bài đọc 1`.
  - Nhận diện đáp án đúng câu 1–270 qua `<w:b>` trên các lựa chọn `A.`, `B.`, `C.`, `D.`.
  - Ghép `pageNumber` từ `scripts/page_map.json` và xuất ra `src/data/nn3-data.json`.
- [ ] **Step 2: Viết `scripts/verify_data.py`**
  - Kiểm tra đủ 7 phần, đủ 300 câu (1..300), đủ 10 bài đọc (1..10).
  - Kiểm tra mọi câu 1–270 có đúng 4 lựa chọn A/B/C/D và đúng 1 `correctOption`.
  - Kiểm tra mọi câu 271–300 có `type == "reorder"` và `tokens.length > 0`, không có `options`.
  - Kiểm tra mọi `pageNumber` đều trỏ tới file `public/source-pages/page-XX.png` tồn tại.
- [ ] **Step 3: Chạy `python scripts/extract_docx.py && python scripts/verify_data.py`**
  Expected: `PASS: All 300 questions and 10 reading passages verified.`

---

### Task 3: Khởi tạo dự án Vite + React + TypeScript + Tailwind CSS v4 + Vitest

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css`
- Create: `src/types/nn3.ts`

- [ ] **Step 1: Khởi tạo package & cài dependencies**
  - `react`, `react-dom`, `@radix-ui/react-dialog`, `@radix-ui/react-tabs`, `@phosphor-icons/react`, `clsx`, `tailwind-merge`
  - DevDependencies: `vite`, `@vitejs/plugin-react`, `typescript`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`
- [ ] **Step 2: Cấu hình `vite.config.ts` với `base: '/nn3/'`** và font `Noto Sans JP` + `Plus Jakarta Sans` + `JetBrains Mono` trong `index.html` / `src/index.css`.
- [ ] **Step 3: Định nghĩa `src/types/nn3.ts`** khớp schema của `src/data/nn3-data.json`.

---

### Task 4: Viết logic cốt lõi & Unit Tests (TDD)

**Files:**
- Create: `src/lib/study.ts`
- Create: `src/lib/study.test.ts`

- [ ] **Step 1: Viết failing tests trong `src/lib/study.test.ts`**
  - Test tải dữ liệu `nn3-data.json`: đủ 300 câu, 7 phần, 10 bài đọc.
  - Test hàm lọc câu hỏi theo `sectionId`, `onlyWrong`, và từ khóa tìm kiếm.
  - Test hàm định dạng đường dẫn ảnh trang gốc (`getSourcePageUrl(pageNumber, baseUrl)`).
  - Test hàm tính thống kê tiến độ (số câu đã làm, số câu đúng, tỷ lệ %).
- [ ] **Step 2: Chạy `npx vitest run` để xác nhận fail trước khi viết code**
- [ ] **Step 3: Implement `src/lib/study.ts` và chạy lại `npx vitest run`**
  Expected: All tests PASS.

---

### Task 5: Xây dựng các UI Components (6-Pillar UI + Impeccable Craft)

**Files:**
- Create: `src/components/SourcePageModal.tsx` (Modal xem ảnh chụp gốc — chỉ render `<img>` khi `open === true`, có zoom, nút tải lại khi lỗi)
- Create: `src/components/PracticeMode.tsx` (Chế độ luyện tập: chọn phần, trộn đề, ôn câu sai, thẻ câu hỏi A–D & ghép từ 271–300, nút "Xem ảnh gốc")
- Create: `src/components/ReviewSheetMode.tsx` (Chế độ ôn nhanh toàn bộ đề: tìm kiếm, công tắc Ẩn/Hiện đáp án, nút "Xem ảnh gốc")
- Create: `src/components/ReadingMode.tsx` (Chế độ 10 bài đọc hiểu: chọn bài, chỉnh cỡ chữ, nút "Xem ảnh gốc")
- Modify: `src/App.tsx` (Layout chính, header điều hướng 3 tab, KPI tiến độ gọn nhẹ, persistence qua `localStorage`)

- [ ] **Step 1: Xây dựng `SourcePageModal.tsx`** đảm bảo ảnh chỉ load khi user bấm mở.
- [ ] **Step 2: Xây dựng `PracticeMode.tsx`, `ReviewSheetMode.tsx`, `ReadingMode.tsx`** với đủ 4 trạng thái (Loading, Empty, Error, Responsive).
- [ ] **Step 3: Kết nối trong `src/App.tsx`** và kiểm tra `npm run build` + `npx vitest run`.

---

### Task 6: Cấu hình GitHub Actions Deploy & Kiểm thử thực tế trên trình duyệt

**Files:**
- Create: `.github/workflows/deploy.yml`
- Create: `.gitignore`

- [ ] **Step 1: Tạo `.github/workflows/deploy.yml`** build Vite (`npm ci && npm run build`) và deploy `dist/` lên GitHub Pages (`actions/deploy-pages@v4`).
- [ ] **Step 2: Chạy `npm run build` và `npx vitest run`** xác nhận không lỗi.
- [ ] **Step 3: Khởi động dev server và kiểm tra trực quan bằng browser subagent** (desktop + mobile, kiểm tra ảnh gốc ẩn mặc định và mở đúng trang khi bấm, kiểm tra font tiếng Nhật, nút bấm, đáp án).
- [ ] **Step 4: Khởi tạo Git, commit toàn bộ và push lên `https://github.com/lehuubang146/nn3`**.
