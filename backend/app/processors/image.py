import asyncio

from app.processors.base import BaseProcessor, ProcessedDocument


class ImageProcessor(BaseProcessor):
    SUPPORTED_MIME_TYPES = {"image/png", "image/jpeg", "image/tiff"}

    async def extract(self, file_path: str) -> ProcessedDocument:
        return await asyncio.to_thread(self._extract_sync, file_path)

    def _extract_sync(self, file_path: str) -> ProcessedDocument:
        from PIL import Image
        import pytesseract

        img = Image.open(file_path)
        text = pytesseract.image_to_string(img)

        return ProcessedDocument(
            text=text.strip(),
            page_count=1,
            metadata={"source": "pytesseract", "image_size": f"{img.width}x{img.height}"},
        )
