"""Prints textbook pages by the number printed on the page, so a drop can be written from the real text and cite it.

Setup, once:   pip install pypdfium2
               Put the PDFs in a folder called sources (git ignores it), named tyler.pdf, payne.pdf and decarlo.pdf.
Use:           python3 tools/pages.py payne 168 174
               python3 tools/pages.py tyler find "goodness of fit"

The PDFs have a few pages before page 1, so the file's own page count runs ahead: by 8 in Tyler and Payne, by 26 in DeCarlo.
Pages with little text are flagged. They're usually a photo, a chart or a title, so open the PDF and look."""
import re, sys
from pathlib import Path

AHEAD = {"tyler": 8, "payne": 8, "decarlo": 26}

def main():
    if len(sys.argv) < 4 or sys.argv[1] not in AHEAD:
        sys.exit(__doc__)
    from pypdfium2 import PdfDocument
    book, a, b = sys.argv[1:4]
    path = Path(__file__).resolve().parent.parent / "sources" / f"{book}.pdf"
    if not path.exists():
        sys.exit(f"Put the PDF at {path}")
    pages, ahead = PdfDocument(path), AHEAD[book]
    text = lambda n: re.sub(r"[ \t]+", " ", pages[n + ahead - 1].get_textpage().get_text_range().replace("\r", "")).strip()
    if a == "find":
        want = re.compile(re.escape(b).replace(r"\ ", r"\s+"), re.I)
        for n in range(1, len(pages) - ahead + 1):
            t = text(n)
            m = want.search(t)
            if m:
                print(f"page {n}: ...{' '.join(t[max(0, m.start() - 60):m.end() + 60].split())}...")
        return
    for n in range(int(a), min(int(b), len(pages) - ahead) + 1):
        t = text(n)
        print(f"\n===== {book}, page {n} =====\n{t}")
        if len(t) < 200:
            print("[Little text here. Open the PDF and look at this page.]")

main()
