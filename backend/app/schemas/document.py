from datetime import datetime
from typing import Any
from pydantic import BaseModel

from app.models.document import DocumentStatus, DocumentType


class DocumentResponse(BaseModel):
    id: str
    organization_id: str
    original_filename: str
    mime_type: str
    file_size_bytes: int
    page_count: int | None
    status: DocumentStatus
    doc_type: DocumentType | None
    extraction_result: dict[str, Any] | None
    error_message: str | None
    created_at: datetime
    processed_at: datetime | None

    class Config:
        from_attributes = True


class DocumentListResponse(BaseModel):
    items: list[DocumentResponse]
    total: int
    page: int
    page_size: int
