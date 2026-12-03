import json
import os
import re
import sys
import tempfile
from pathlib import Path

import pymupdf
import win32com.client

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(r"d:\NHAT_NGU_3")
DOCX_PATH = ROOT / "De_cuong_NN3_day_du_cau_hoi_4_lua_chon_to_dam_dap_an.docx"
OUT_IMG_DIR = ROOT / "public" / "source-pages"
OUT_MAP_PATH = ROOT / "scripts" / "page_map.json"


def convert_docx_to_pdf(docx_path: Path, pdf_path: Path) -> None:
    word = win32com.client.DispatchEx("Word.Application")
    word.Visible = False
    word.DisplayAlerts = 0
    try:
        doc = word.Documents.Open(str(docx_path), ReadOnly=True)
        try:
            # 17 = wdFormatPDF
            doc.SaveAs(str(pdf_path), FileFormat=17)
        finally:
            doc.Close(False)
    finally:
        word.Quit()


def render_and_map(pdf_path: Path) -> dict:
    OUT_IMG_DIR.mkdir(parents=True, exist_ok=True)
    for old_png in OUT_IMG_DIR.glob("page-*.png"):
        old_png.unlink()

    pdf = pymupdf.open(str(pdf_path))
    total_pages = len(pdf)
    matrix = pymupdf.Matrix(2.0, 2.0)

    questions_map: dict[str, int] = {}
    readings_map: dict[str, int] = {}

    q_pattern = re.compile(r"Câu\s+(\d+)\.")
    r_pattern = re.compile(r"Bài\s+đọc\s+(\d+)")

    for page_idx in range(total_pages):
        page_num = page_idx + 1
        page = pdf[page_idx]
        pix = page.get_pixmap(matrix=matrix, alpha=False)
        out_file = OUT_IMG_DIR / f"page-{page_num:02d}.png"
        pix.save(str(out_file))

        text = page.get_text("text")
        for m in q_pattern.finditer(text):
            q_num = m.group(1)
            if q_num not in questions_map:
                questions_map[q_num] = page_num
        for m in r_pattern.finditer(text):
            r_num = m.group(1)
            if r_num not in readings_map:
                readings_map[r_num] = page_num

    pdf.close()
    return {
        "totalPages": total_pages,
        "questions": questions_map,
        "readings": readings_map,
    }


def main() -> None:
    with tempfile.TemporaryDirectory() as tmpdir:
        pdf_path = Path(tmpdir) / "source.pdf"
        print("Converting .docx to PDF via Microsoft Word...")
        convert_docx_to_pdf(DOCX_PATH, pdf_path)
        print("Rendering PDF pages to PNG and mapping questions...")
        page_map = render_and_map(pdf_path)

    OUT_MAP_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_MAP_PATH.write_text(json.dumps(page_map, ensure_ascii=False, indent=2), encoding="utf-8")

    q_count = len(page_map["questions"])
    r_count = len(page_map["readings"])
    print(f"Done! Total pages: {page_map['totalPages']}, Questions mapped: {q_count}/300, Readings mapped: {r_count}/10")

    missing_q = [str(i) for i in range(1, 301) if str(i) not in page_map["questions"]]
    missing_r = [str(i) for i in range(1, 11) if str(i) not in page_map["readings"]]
    if missing_q or missing_r:
        print(f"WARNING: Missing questions: {missing_q}, Missing readings: {missing_r}")
        sys.exit(1)


if __name__ == "__main__":
    main()
