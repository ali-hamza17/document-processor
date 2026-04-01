import aiofiles

from app.processors.base import BaseProcessor, ProcessedDocument


class TextProcessor(BaseProcessor):
    SUPPORTED_MIME_TYPES = {"text/plain", "text/markdown"}

    async def extract(self, file_path: str) -> ProcessedDocument:
        async with aiofiles.open(file_path, "r", encoding="utf-8", errors="replace") as f:
            content = await f.read()

        lines = content.splitlines()
        # Estimate pages: ~50 lines per page
        page_count = max(1, len(lines) // 50)

        return ProcessedDocument(
            text=content.strip(),
            page_count=page_count,
            metadata={"source": "text", "line_count": len(lines)},
        )
