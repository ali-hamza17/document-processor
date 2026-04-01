from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass
class ProcessedDocument:
    text: str
    page_count: int
    metadata: dict


class BaseProcessor(ABC):
    @abstractmethod
    async def extract(self, file_path: str) -> ProcessedDocument:
        """Extract text and metadata from a file."""
        ...

    @classmethod
    def supports(cls, mime_type: str) -> bool:
        return mime_type in cls.SUPPORTED_MIME_TYPES
