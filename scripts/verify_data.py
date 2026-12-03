import json
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(r"d:\NHAT_NGU_3")
DATA_PATH = ROOT / "src" / "data" / "nn3-data.json"
IMG_DIR = ROOT / "public" / "source-pages"


def main() -> None:
    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    errors: list[str] = []

    sections = data.get("sections", [])
    questions = data.get("questions", [])
    readings = data.get("readings", [])

    if len(sections) != 7:
        errors.append(f"Expected 7 sections, got {len(sections)}")

    if len(questions) != 300:
        errors.append(f"Expected 300 questions, got {len(questions)}")

    seen_nums = set()
    for q in questions:
        num = q["number"]
        if num in seen_nums:
            errors.append(f"Duplicate question number {num}")
        seen_nums.add(num)

        page_num = q.get("pageNumber")
        if not isinstance(page_num, int) or not (IMG_DIR / f"page-{page_num:02d}.png").exists():
            errors.append(f"Q{num}: missing or invalid pageNumber {page_num}")

        if not q.get("prompt"):
            errors.append(f"Q{num}: empty prompt")

        if num <= 270:
            if q["type"] != "mcq":
                errors.append(f"Q{num}: expected mcq")
            opts = q.get("options", [])
            labels = [o["label"] for o in opts]
            if labels != ["A", "B", "C", "D"]:
                errors.append(f"Q{num}: invalid option labels {labels}")
            if any(not o["text"] for o in opts):
                errors.append(f"Q{num}: empty option text")
            if q.get("correctOption") not in ("A", "B", "C", "D"):
                errors.append(f"Q{num}: missing bolded correctOption ({q.get('correctOption')})")
        else:
            if q["type"] != "reorder":
                errors.append(f"Q{num}: expected reorder")
            if "options" in q:
                errors.append(f"Q{num}: reorder question must not have options")
            if not q.get("tokens"):
                errors.append(f"Q{num}: empty tokens")

    missing_nums = [i for i in range(1, 301) if i not in seen_nums]
    if missing_nums:
        errors.append(f"Missing question numbers: {missing_nums}")

    if len(readings) != 10:
        errors.append(f"Expected 10 readings, got {len(readings)}")
    for idx, r in enumerate(readings, start=1):
        if r["number"] != idx:
            errors.append(f"Reading {idx}: unexpected number {r['number']}")
        if not r.get("content"):
            errors.append(f"Reading {idx}: empty content")
        page_num = r.get("pageNumber")
        if not isinstance(page_num, int) or not (IMG_DIR / f"page-{page_num:02d}.png").exists():
            errors.append(f"Reading {idx}: missing or invalid pageNumber {page_num}")

    if errors:
        print("FAIL:")
        for e in errors[:30]:
            print(" -", e)
        print(f"Total errors: {len(errors)}")
        sys.exit(1)

    print("PASS: All 300 questions (1-270 MCQ with bolded answers, 271-300 reorder), 7 sections, and 10 reading passages verified with valid source page PNGs.")


if __name__ == "__main__":
    main()
