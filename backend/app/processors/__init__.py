from app.processors.pdf import PdfProcessor
from app.processors.docx import DocxProcessor
from app.processors.text import TextProcessor
from app.processors.image import ImageProcessor
from app.processors.base import BaseProcessor, ProcessedDocument

_PROCESSORS: list[type[BaseProcessor]] = [
    PdfProcessor,
    DocxProcessor,
    TextProcessor,
    ImageProcessor,
]


def get_processor(mime_type: str) -> BaseProcessor:
    for cls in _PROCESSORS:
        if mime_type in cls.SUPPORTED_MIME_TYPES:
            return cls()
    raise ValueError(f"No processor available for MIME type: {mime_type}")
