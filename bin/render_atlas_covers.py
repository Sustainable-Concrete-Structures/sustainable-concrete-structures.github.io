"""Create actual title-page previews for the rights-reviewed Atlas publications."""
from pathlib import Path
from subprocess import run

ROOT = Path(__file__).resolve().parents[1]
ATLAS = ROOT / "assets/tools/uhpfrc-map/documentation"
COVERS = ATLAS / "covers"
DOCUMENTS = {
    "astra-82022-fr": ATLAS / "files/astra-82022-fr.pdf",
    "astra-82022-de": ATLAS / "files/astra-82022-de.pdf",
    "bertola-2021-review": ATLAS / "files/bertola-2021-swiss-uhpfrc-review.pdf",
    "swiss-bridge-network": ROOT / "assets/papers/open-access/swiss-bridge-network.pdf",
}

def main():
    COVERS.mkdir(parents=True, exist_ok=True)
    for cover, source in DOCUMENTS.items():
        if not source.is_file():
            raise FileNotFoundError(source)
        output = COVERS / cover
        run(["pdftoppm", "-f", "1", "-l", "1", "-scale-to", "640",
             "-jpeg", "-jpegopt", "quality=82,optimize=y", "-singlefile",
             str(source), str(output)], check=True)
        if not output.with_suffix(".jpg").is_file():
            raise RuntimeError(f"Missing cover preview: {cover}")
        print(f"Rendered {cover} title-page preview", flush=True)

if __name__ == "__main__":
    main()
