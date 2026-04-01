import asyncio
from pathlib import Path

from app.processors.base import BaseProcessor, ProcessedDocument


class PdfProcessor(BaseProcessor):
    SUPPORTED_MIME_TYPES = {"application/pdf"}

    async def extract(self, file_path: str) -> ProcessedDocument:
        return await asyncio.to_thread(self._extract_sync, file_path)

    def _extract_sync(self, file_path: str) -> ProcessedDocument:
        import pdfplumber

        pages_text = []
        metadata = {}

        with pdfplumber.open(file_path) as pdf:
            metadata = pdf.metadata or {}
            for page in pdf.pages:
                text = page.extract_text() or ""
                # Also extract tables as text
                tables = page.extract_tables()
                for table in tables:
                    for row in table:
                        cleaned = [cell or "" for cell in row]
                        pages_text.append("\t".join(cleaned))
                pages_text.append(text)
            page_count = len(pdf.pages)

        full_text = "\n".join(pages_text).strip()

        # Fallback to OCR if text extraction yielded little
        if len(full_text) < 50:
            return self._ocr_fallback(file_path, page_count, metadata)

        return ProcessedDocument(
            text=full_text,
            page_count=page_count,
            metadata={"source": "pdfplumber", **{k: str(v) for k, v in metadata.items()}},
        )

    def _ocr_fallback(self, file_path: str, page_count: int, metadata: dict) -> ProcessedDocument:
        from pdf2image import convert_from_path
        import pytesseract

        images = convert_from_path(file_path, dpi=300)
        texts = [pytesseract.image_to_string(img) for img in images]
        return ProcessedDocument(
            text="\n".join(texts).strip(),
            page_count=len(images) or page_count,
            metadata={"source": "ocr_fallback", **{k: str(v) for k, v in metadata.items()}},
        )
