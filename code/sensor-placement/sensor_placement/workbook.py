"""Read rectangular XLSX/CSV inputs without Excel or third-party dependencies."""
from __future__ import annotations

import csv
import posixpath
import re
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

_NS = {"x": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
_OD = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
_PKG = "http://schemas.openxmlformats.org/package/2006/relationships"


def col_index(label: str) -> int:
    """Convert Excel column letters to a 1-based index."""
    label = label.upper()
    if not re.fullmatch(r"[A-Z]+", label):
        raise ValueError(f"Invalid column name: {label}")
    result = 0
    for ch in label:
        result = result * 26 + ord(ch) - 64
    return result


def read_cells(path: str | Path, sheet: str | None = None) -> dict[tuple[int, int], str]:
    """Sparse cell map; XLSX formulas must have cached numeric values."""
    path = Path(path)
    if path.suffix.lower() in {".csv", ".tsv"}:
        if sheet:
            raise ValueError("Sheet selection is only applicable to XLSX")
        with path.open(encoding="utf-8-sig", newline="") as f:
            return {(r, c): v.strip() for r, row in enumerate(csv.reader(
                f, delimiter="\t" if path.suffix.lower() == ".tsv" else ","), 1)
                for c, v in enumerate(row, 1) if v.strip()}
    if path.suffix.lower() != ".xlsx":
        raise ValueError(f"{path}: expected .xlsx, .csv or .tsv")
    with ZipFile(path) as z:
        wb = ET.fromstring(z.read("xl/workbook.xml"))
        rels = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
        targets = {rel.get("Id"): rel.get("Target") for rel in rels.findall(f"{{{_PKG}}}Relationship")}
        sheets = wb.findall("x:sheets/x:sheet", _NS)
        if not sheets:
            raise ValueError(f"{path}: workbook contains no sheets")
        selected = next((s for s in sheets if s.get("name") == sheet), None) if sheet else sheets[0]
        if selected is None:
            raise ValueError(f"{path}: sheet {sheet!r} not found")
        target = targets[selected.get(f"{{{_OD}}}id")]
        name = target.lstrip("/") if target.startswith("/") else posixpath.normpath(posixpath.join("xl", target))
        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            strings = ET.fromstring(z.read("xl/sharedStrings.xml"))
            shared = ["".join(t.text or "" for t in si.findall(".//x:t", _NS))
                      for si in strings.findall("x:si", _NS)]
        result = {}
        # Stream rows so even a large prediction workbook need not retain an XML tree.
        with z.open(name) as file:
            for _, row in ET.iterparse(file, events=("end",)):
                if row.tag != f"{{{_NS['x']}}}row":
                    continue
                for cell in row.findall("x:c", _NS):
                    addr = cell.get("r", "")
                    match = re.fullmatch(r"([A-Z]+)(\d+)", addr)
                    if not match:
                        continue
                    kind = cell.get("t")
                    raw = cell.findtext("x:v", default="", namespaces=_NS)
                    if kind == "s":
                        raw = shared[int(raw)]
                    elif kind == "inlineStr":
                        raw = "".join(t.text or "" for t in cell.findall(".//x:t", _NS))
                    elif kind == "e":
                        raise ValueError(f"{path}:{addr}: Excel error {raw}")
                    elif not raw and cell.find("x:f", _NS) is not None:
                        raise ValueError(f"{path}:{addr}: formula has no cached value; recalculate and save workbook")
                    if raw.strip():
                        result[int(match[2]), col_index(match[1])] = raw.strip()
                row.clear()
        return result


def row_numbers(spec: str | None) -> list[int]:
    if spec in (None, "", "none"):
        return []
    match = re.fullmatch(r"(\d+):(\d+)", spec)
    if not match:
        raise ValueError(f"Expected an inclusive row range, e.g. 6:13, got {spec!r}")
    lo, hi = map(int, match.groups())
    if lo < 1 or hi < lo or (hi - lo + 1) % 2:
        raise ValueError(f"Uncertainty rows must contain pairs (lower/upper or mean/std): {spec}")
    return list(range(lo, hi + 1))


def columns(spec: str) -> list[int]:
    match = re.fullmatch(r"([A-Za-z]+):([A-Za-z]+)", spec)
    if not match:
        raise ValueError(f"Expected Excel column block such as A:M, got {spec!r}")
    lo, hi = (col_index(x) for x in match.groups())
    if lo > hi:
        raise ValueError(f"Reversed column block: {spec}")
    return list(range(lo, hi + 1))
