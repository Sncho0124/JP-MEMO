#!/usr/bin/env python3
"""Prepare stage-2 content materials from local vocab/readings bundle.

No third-party dependencies are required.
- Parse .xlsx (OOXML) -> JSON vocab list + simple stats
- Parse .docx (OOXML) -> plain text paragraphs
"""

from __future__ import annotations

import json
import re
import zipfile
import xml.etree.ElementTree as ET
from collections import Counter
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, Iterable, List, Optional

ROOT = Path(__file__).resolve().parents[1]
BUNDLE_DIR = ROOT / "docs" / "japanese_3500_vocab_bundle"
XLSX_PATH = BUNDLE_DIR / "japanese_vocab_3500_pure_words.xlsx"
DOCX_PATH = BUNDLE_DIR / "japanese_readings_companion.docx"
OUTPUT_DIR = ROOT / "data" / "content_prep"

XLSX_NS = {
    "a": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}
DOCX_NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


@dataclass
class VocabRow:
    index: int
    jp: str
    pos: str
    topic: str
    zh: str


def _read_shared_strings(zf: zipfile.ZipFile) -> List[str]:
    if "xl/sharedStrings.xml" not in zf.namelist():
        return []
    root = ET.fromstring(zf.read("xl/sharedStrings.xml"))
    items: List[str] = []
    for si in root.findall("a:si", XLSX_NS):
        text = "".join((t.text or "") for t in si.findall(".//a:t", XLSX_NS))
        items.append(text)
    return items


def _xlsx_cell_value(cell: ET.Element, shared: List[str]) -> str:
    cell_type = cell.attrib.get("t")
    value_node = cell.find("a:v", XLSX_NS)

    if value_node is None:
        inline_node = cell.find("a:is", XLSX_NS)
        if inline_node is None:
            return ""
        return "".join((t.text or "") for t in inline_node.findall(".//a:t", XLSX_NS))

    raw = value_node.text or ""
    if cell_type == "s":
        idx = int(raw)
        return shared[idx] if idx < len(shared) else raw
    return raw


def _sheet_rows(zf: zipfile.ZipFile, sheet_name: str) -> List[List[str]]:
    workbook = ET.fromstring(zf.read("xl/workbook.xml"))
    rels = ET.fromstring(zf.read("xl/_rels/workbook.xml.rels"))
    rel_map: Dict[str, str] = {rel.attrib["Id"]: rel.attrib["Target"] for rel in rels}

    target_path: Optional[str] = None
    for sheet in workbook.findall("a:sheets/a:sheet", XLSX_NS):
        if sheet.attrib.get("name") != sheet_name:
            continue
        rel_id = sheet.attrib[
            "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
        ]
        target = rel_map[rel_id]
        if target.startswith("/"):
            target = target[1:]
        elif not target.startswith("xl/"):
            target = f"xl/{target}"
        target_path = target
        break

    if not target_path:
        raise ValueError(f"Sheet not found: {sheet_name}")

    shared = _read_shared_strings(zf)
    sheet_xml = ET.fromstring(zf.read(target_path))
    rows: List[List[str]] = []
    for row in sheet_xml.findall(".//a:sheetData/a:row", XLSX_NS):
        row_values = [_xlsx_cell_value(cell, shared) for cell in row.findall("a:c", XLSX_NS)]
        rows.append(row_values)
    return rows


def load_vocab_rows(xlsx_path: Path) -> List[VocabRow]:
    with zipfile.ZipFile(xlsx_path) as zf:
        rows = _sheet_rows(zf, "纯单词3500")

    if not rows:
        return []

    header = rows[0]
    expected = ["序号", "日文词条", "词性", "主题", "中文义项"]
    if header[:5] != expected:
        raise ValueError(f"Unexpected header: {header[:5]} != {expected}")

    result: List[VocabRow] = []
    for raw in rows[1:]:
        if len(raw) < 5:
            continue
        idx_text, jp, pos, topic, zh = (raw + [""] * 5)[:5]
        if not jp.strip():
            continue
        try:
            idx = int(float(idx_text))
        except ValueError:
            continue
        result.append(
            VocabRow(
                index=idx,
                jp=jp.strip(),
                pos=pos.strip(),
                topic=topic.strip(),
                zh=zh.strip(),
            )
        )
    return result


def load_docx_paragraphs(docx_path: Path) -> List[str]:
    with zipfile.ZipFile(docx_path) as zf:
        xml_data = zf.read("word/document.xml")
    root = ET.fromstring(xml_data)

    paragraphs: List[str] = []
    for p in root.findall(".//w:p", DOCX_NS):
        text = "".join((t.text or "") for t in p.findall(".//w:t", DOCX_NS)).strip()
        if text:
            paragraphs.append(re.sub(r"\s+", " ", text))
    return paragraphs


def split_reading_lessons(paragraphs: List[str]) -> List[Dict[str, str]]:
    lessons: List[Dict[str, str]] = []
    current: Optional[Dict[str, str]] = None
    heading_re = re.compile(r"^(\d+)\.\s*(.+)$")

    for line in paragraphs:
        m = heading_re.match(line)
        if m:
            if current:
                current["body"] = current["body"].strip()
                lessons.append(current)
            current = {
                "id": int(m.group(1)),
                "title": m.group(2).strip(),
                "body": "",
            }
            continue

        if current is None:
            continue
        current["body"] = f"{current['body']} {line}".strip()

    if current:
        current["body"] = current["body"].strip()
        lessons.append(current)

    return lessons


def write_outputs(vocabs: List[VocabRow], paragraphs: List[str]) -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    vocab_json_path = OUTPUT_DIR / "vocab_3500.json"
    readings_txt_path = OUTPUT_DIR / "readings_companion.txt"
    lessons_json_path = OUTPUT_DIR / "readings_lessons.json"
    summary_path = OUTPUT_DIR / "material_summary.json"

    vocab_payload = [
        {
            "index": row.index,
            "jp": row.jp,
            "pos": row.pos,
            "topic": row.topic,
            "zh": row.zh,
        }
        for row in vocabs
    ]
    vocab_json_path.write_text(
        json.dumps(vocab_payload, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    readings_txt_path.write_text("\n".join(paragraphs) + "\n", encoding="utf-8")
    lessons = split_reading_lessons(paragraphs)
    lessons_json_path.write_text(
        json.dumps(lessons, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    pos_counter = Counter(row.pos for row in vocabs)
    topic_counter = Counter(row.topic for row in vocabs)
    summary = {
        "vocab_count": len(vocabs),
        "readings_paragraph_count": len(paragraphs),
        "reading_lesson_count": len(lessons),
        "top_pos": pos_counter.most_common(20),
        "top_topics": topic_counter.most_common(20),
        "source": {
            "xlsx": str(XLSX_PATH.relative_to(ROOT)),
            "docx": str(DOCX_PATH.relative_to(ROOT)),
        },
        "outputs": {
            "vocab": str(vocab_json_path.relative_to(ROOT)),
            "readings": str(readings_txt_path.relative_to(ROOT)),
            "reading_lessons": str(lessons_json_path.relative_to(ROOT)),
            "summary": str(summary_path.relative_to(ROOT)),
        },
    }
    summary_path.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")


def main() -> None:
    if not XLSX_PATH.exists():
        raise FileNotFoundError(f"Missing file: {XLSX_PATH}")
    if not DOCX_PATH.exists():
        raise FileNotFoundError(f"Missing file: {DOCX_PATH}")

    vocabs = load_vocab_rows(XLSX_PATH)
    paragraphs = load_docx_paragraphs(DOCX_PATH)
    write_outputs(vocabs, paragraphs)

    print(f"Prepared vocab rows: {len(vocabs)}")
    print(f"Prepared reading paragraphs: {len(paragraphs)}")
    print(f"Output directory: {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
