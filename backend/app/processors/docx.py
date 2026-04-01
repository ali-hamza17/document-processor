import asyncio

from app.processors.base import BaseProcessor, ProcessedDocument


class DocxProcessor(BaseProcessor):
    SUPPORTED_MIME_TYPES = {
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/msword",
    }

    async def extract(self, file_path: str) -> ProcessedDocument:
        return await asyncio.to_thread(self._extract_sync, file_path)

    def _extract_sync(self, file_path: str) -> ProcessedDocument:
        from docx import Document

        doc = Document(file_path)
        parts = []

        # Extract paragraphs
        for para in doc.paragraphs:
            if para.text.strip():
                parts.append(para.text)

        # Extract tables
        for table in doc.tables:
            for row in table.rows:
                cells = [cell.text.strip() for cell in row.cells]
                parts.append("\t".join(cells))

        # Core properties as metadata
        core = doc.core_properties
        metadata = {
            "author": core.author or "",
            "title": core.title or "",
            "subject": core.subject or "",
        }

        # Estimate page count from paragraph count (rough)
        estimated_pages = max(1, len(doc.paragraphs) // 40)

        return ProcessedDocument(
            text="\n".join(parts).strip(),
            page_count=estimated_pages,
            metadata={"source": "python-docx", **metadata},
        )
