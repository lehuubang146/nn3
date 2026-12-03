import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(r"d:\NHAT_NGU_3")
DOCX_PATH = ROOT / "De_cuong_NN3_day_du_cau_hoi_4_lua_chon_to_dam_dap_an.docx"
PAGE_MAP_PATH = ROOT / "scripts" / "page_map.json"
OUT_JSON_PATH = ROOT / "data" / "nn3-data.js"

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"


def parse_paragraph(p: ET.Element) -> tuple[str, bool]:
    """Return (full_text, is_bold_option)."""
    parts: list[str] = []
    has_bold = False
    for r in p.findall(f".//{W}r"):
        t = "".join(x.text or "" for x in r.findall(f".//{W}t"))
        if not t:
            continue
        rPr = r.find(f"{W}rPr")
        if rPr is not None:
            b = rPr.find(f"{W}b")
            if b is not None and b.attrib.get(f"{W}val", "1") not in ("0", "false"):
                has_bold = True
        parts.append(t)
    return "".join(parts).strip(), has_bold


def main() -> None:
    page_map = json.loads(PAGE_MAP_PATH.read_text(encoding="utf-8"))
    q_pages: dict[str, int] = page_map["questions"]
    r_pages: dict[str, int] = page_map["readings"]

    with zipfile.ZipFile(DOCX_PATH) as z:
        root = ET.fromstring(z.read("word/document.xml"))

    raw_paras = [parse_paragraph(p) for p in root.findall(f".//{W}p")]
    paras = [(t, b) for t, b in raw_paras if t]

    meta_title = paras[0][0]
    meta_subtitle = paras[1][0]
    meta_note = paras[2][0]

    sections: list[dict] = []
    questions: list[dict] = []
    readings: list[dict] = []

    current_section: dict | None = None
    current_q: dict | None = None

    section_re = re.compile(r"^PHẦN\s+(\d+)\s*[–-]\s*(.+)$")
    question_re = re.compile(r"^Câu\s+(\d+)\.\s*(.*)$")
    option_re = re.compile(r"^([ABCD])\.\s*(.*)$")

    def flush_question() -> None:
        nonlocal current_q
        if current_q is not None:
            questions.append(current_q)
            current_q = None

    for text, is_bold in paras[3:]:
        sec_m = section_re.match(text)
        if sec_m:
            flush_question()
            sec_num = int(sec_m.group(1))
            current_section = {
                "id": f"part-{sec_num}",
                "number": sec_num,
                "title": text,
                "note": None,
            }
            sections.append(current_section)
            continue

        # Section 7 note line
        if current_section and current_section["number"] == 7 and text.startswith("Đề gốc chỉ cung cấp"):
            current_section["note"] = text
            continue

        # Check if Câu 300 + Bài đọc 1..10 are combined in one paragraph
        if text.startswith("Câu 300.") and "Bài đọc 1" in text:
            flush_question()
            idx_bd = text.index("Bài đọc 1")
            c300_text = text[:idx_bd].strip()
            bd_blob = text[idx_bd:].strip()

            q_m = question_re.match(c300_text)
            assert q_m, f"Failed to match Câu 300 in: {c300_text}"
            q_num = int(q_m.group(1))
            prompt_body = q_m.group(2).strip()
            tokens = [tok.strip() for tok in prompt_body.split("/") if tok.strip()]
            questions.append({
                "id": f"q-{q_num}",
                "number": q_num,
                "sectionId": current_section["id"] if current_section else "part-7",
                "type": "reorder",
                "prompt": prompt_body,
                "tokens": tokens,
                "pageNumber": q_pages[str(q_num)],
            })

            # Split Bài đọc 1..10
            bd_blob_clean = bd_blob
            end_marker = "HẾT"
            footer = None
            if end_marker in bd_blob_clean:
                end_idx = bd_blob_clean.rfind(end_marker)
                footer = bd_blob_clean[end_idx:].strip()
                bd_blob_clean = bd_blob_clean[:end_idx].strip()

            parts = re.split(r"(?=Bài đọc \d+\b)", bd_blob_clean)
            for part in parts:
                part = part.strip()
                if not part:
                    continue
                rm = re.match(r"^(Bài đọc (\d+))\s+(.*)$", part, re.DOTALL)
                if not rm:
                    continue
                r_title = rm.group(1)
                r_num = int(rm.group(2))
                r_body = rm.group(3).strip()
                readings.append({
                    "id": f"reading-{r_num}",
                    "number": r_num,
                    "title": r_title,
                    "content": r_body,
                    "pageNumber": r_pages[str(r_num)],
                })
            continue

        q_m = question_re.match(text)
        if q_m:
            flush_question()
            q_num = int(q_m.group(1))
            prompt_body = q_m.group(2).strip()
            sec_id = current_section["id"] if current_section else "part-1"
            if q_num >= 271:
                tokens = [tok.strip() for tok in prompt_body.split("/") if tok.strip()]
                current_q = {
                    "id": f"q-{q_num}",
                    "number": q_num,
                    "sectionId": sec_id,
                    "type": "reorder",
                    "prompt": prompt_body,
                    "tokens": tokens,
                    "pageNumber": q_pages[str(q_num)],
                }
            else:
                current_q = {
                    "id": f"q-{q_num}",
                    "number": q_num,
                    "sectionId": sec_id,
                    "type": "mcq",
                    "prompt": prompt_body,
                    "options": [],
                    "correctOption": None,
                    "pageNumber": q_pages[str(q_num)],
                }
            continue

        opt_m = option_re.match(text)
        if opt_m and current_q is not None and current_q["type"] == "mcq":
            label = opt_m.group(1)
            opt_text = opt_m.group(2).strip()
            current_q["options"].append({"label": label, "text": opt_text})
            if is_bold:
                current_q["correctOption"] = label
            continue

        # Fallback: if a question prompt wrapped onto another line
        if current_q is not None and current_q["type"] == "mcq" and len(current_q["options"]) == 0:
            current_q["prompt"] = (current_q["prompt"] + " " + text).strip()

    flush_question()

    data = {
        "meta": {
            "title": meta_title,
            "subtitle": meta_subtitle,
            "note": meta_note,
            "totalPages": page_map["totalPages"],
        },
        "sections": sections,
        "questions": questions,
        "readings": readings,
    }

    OUT_JSON_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON_PATH.write_text(
        "window.NN3_DATA = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"Extracted {len(sections)} sections, {len(questions)} questions, {len(readings)} readings -> {OUT_JSON_PATH}")


if __name__ == "__main__":
    main()
