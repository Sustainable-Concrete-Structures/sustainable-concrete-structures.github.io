"""Materialize only rights-reviewed, byte-for-byte copies listed in the Atlas archive."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

ARCHIVE = Path(__file__).resolve().parents[1] / "assets/tools/uhpfrc-map/documentation"

def materialize(item):
    slug, doc = item
    if not re.fullmatch(r"[a-z0-9-]+", slug) or not re.fullmatch(r"[0-9a-f]{64}", doc["sha256"]):
        raise ValueError(f"Invalid archive entry: {slug}")
    if not all(doc.get(field) for field in ("rights", "rightsSource", "creator", "title", "sources")):
        raise ValueError(f"Missing publication or redistribution evidence: {slug}")
    target = ARCHIVE / "files" / (slug + ".pdf")
    if target.is_file() and sha256(target.read_bytes()).hexdigest() == doc["sha256"]:
        return
    target.parent.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=target.parent) as tmp:
        download = Path(tmp) / "document.pdf"
        for url in doc["sources"]:
            if not url.startswith("https://"):
                continue
            result = subprocess.run(["curl", "--fail", "--silent", "--show-error", "--location",
                                     "--proto", "=https", "--proto-redir", "=https", "--retry", "1",
                                     "--max-time", "65", "--max-filesize", "120000000",
                                     "--output", str(download), url], check=False)
            if result.returncode:
                continue
            data = download.read_bytes()
            if data.startswith(b"%PDF-") and sha256(data).hexdigest() == doc["sha256"]:
                download.replace(target)
                print(f"Archived {slug}", flush=True)
                return
    raise RuntimeError(f"No source returned the reviewed bytes for {slug}")

def main():
    items = json.loads((ARCHIVE / "archive.json").read_text(encoding="utf-8"))
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(materialize, items.items()))

if __name__ == "__main__":
    main()
