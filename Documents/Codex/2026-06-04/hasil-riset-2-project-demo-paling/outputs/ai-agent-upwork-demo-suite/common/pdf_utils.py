from __future__ import annotations

from io import BytesIO
from pathlib import Path


class PdfParserUnavailable(RuntimeError):
    pass


def read_text_file(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def extract_text_from_upload(uploaded_file) -> str:
    file_name = uploaded_file.name.lower()
    data = uploaded_file.getvalue()

    if file_name.endswith(".txt") or file_name.endswith(".md") or file_name.endswith(".csv"):
        return data.decode("utf-8", errors="replace")

    if file_name.endswith(".pdf"):
        return extract_pdf_text(data)

    raise ValueError("Unsupported file type. Upload .pdf, .txt, .md, or .csv.")


def extract_pdf_text(pdf_bytes: bytes) -> str:
    try:
        from pypdf import PdfReader  # type: ignore
    except ImportError:
        try:
            from PyPDF2 import PdfReader  # type: ignore
        except ImportError as exc:
            raise PdfParserUnavailable(
                "PDF parser is not installed. Run: python3 -m pip install pypdf"
            ) from exc

    reader = PdfReader(BytesIO(pdf_bytes))
    pages: list[str] = []
    for page in reader.pages:
        pages.append(page.extract_text() or "")
    text = "\n".join(pages).strip()
    if not text:
        raise ValueError("No readable text found in this PDF.")
    return text

