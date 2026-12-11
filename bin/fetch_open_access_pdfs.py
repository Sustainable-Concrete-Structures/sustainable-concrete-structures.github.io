#!/usr/bin/env python3
"""Fetch only the versioned, explicitly licensed public PDF sources in the site manifest.
A failed publisher or repository request must not prevent website publication.
Downloaded articles are served unmodified; the viewer falls back to the original
public source whenever a local copy is unavailable.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlparse
import json
import re
import tempfile

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "_data/open_access_pdfs.json"
DEST = ROOT / "assets/papers/open-access"
RESULT = ROOT / "_data/paper_pdf_availability.json"
LIMIT = 25 * 1024 * 1024
TIMEOUT = 15
DEST.mkdir(parents=True, exist_ok=True)


def valid_pdf(path):
    if not path.is_file() or not (1000 <= path.stat().st_size <= LIMIT):
        return False
    with path.open("rb") as f:
        first = f.read(1024)
        f.seek(max(0, path.stat().st_size - 65536))
        return b"%PDF-" in first and b"%%EOF" in f.read()


def fetch(item):
    slug, entry = item
    if not re.fullmatch(r"[a-z0-9-]+", slug):
        raise ValueError("Invalid paper slug")
    if entry["license"] not in {"CC BY 4.0", "CC BY-NC-ND 4.0"}:
        raise ValueError("Unexpected redistribution license")
    target = DEST / (slug + ".pdf")
    local = "/assets/papers/open-access/" + slug + ".pdf"
    sources = entry["sources"]
    record = {"source": sources[0], "local": None}
    if valid_pdf(target):
        print(f"{slug}: cached valid PDF", flush=True)
        return slug, {**record, "local": local}
    if target.exists():
        target.unlink()
    for source in sources:
        host = urlparse(source).hostname
        if urlparse(source).scheme != "https":
            continue
        tmp = None
        try:
            req = Request(source, headers={"User-Agent": "SustainableConcreteStructuresLab/1.0 (open-access article archive)", "Accept": "application/pdf,*/*;q=0.1"})
            with urlopen(req, timeout=TIMEOUT) as response:
                if urlparse(response.geturl()).scheme != "https":
                    raise ValueError("Non-HTTPS redirect")
                with tempfile.NamedTemporaryFile(dir=DEST, delete=False) as f:
                    tmp = Path(f.name)
                    count = 0
                    while True:
                        chunk = response.read(65536)
                        if not chunk:
                            break
                        count += len(chunk)
                        if count > LIMIT:
                            raise ValueError("PDF size limit exceeded")
                        f.write(chunk)
            if not valid_pdf(tmp):
                raise ValueError("Response is not a complete PDF")
            tmp.replace(target)
            print(f"{slug}: {count:,} bytes from {host}", flush=True)
            return slug, {"source": source, "local": local}
        except Exception as exc:
            print(f"{slug}: {host} — {type(exc).__name__}; trying next public source", flush=True)
        finally:
            if tmp is not None and tmp.exists():
                tmp.unlink()
    print(f"{slug}: no local copy; using public source link", flush=True)
    return slug, record


def main():
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    with ThreadPoolExecutor(max_workers=6) as workers:
        results = dict(workers.map(fetch, manifest.items()))
    RESULT.write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
    print(f"Local PDFs: {sum(bool(v['local']) for v in results.values())}/{len(results)}", flush=True)


if __name__ == "__main__":
    main()
    from archive_atlas_pdfs import main as archive_atlas_documents
    archive_atlas_documents()
