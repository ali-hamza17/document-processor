import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.models.document import Document, DocumentStatus
from app.models.organization import Organization
from app.models.usage_event import UsageEvent
from app.schemas.document import DocumentResponse, DocumentListResponse
from app.api.deps import get_org_from_jwt_or_api_key
from app.storage import get_storage
from app.workers.tasks import process_document

router = APIRouter(prefix="/documents", tags=["documents"])


def _doc_to_response(doc: Document) -> DocumentResponse:
    return DocumentResponse(
        id=str(doc.id),
        organization_id=str(doc.organization_id),
        original_filename=doc.original_filename,
        mime_type=doc.mime_type,
        file_size_bytes=doc.file_size_bytes,
        page_count=doc.page_count,
        status=doc.status,
        doc_type=doc.doc_type,
        extraction_result=doc.extraction_result,
        error_message=doc.error_message,
        created_at=doc.created_at,
        processed_at=doc.processed_at,
    )


@router.post("/upload", response_model=DocumentResponse, status_code=status.HTTP_202_ACCEPTED)
async def upload_document(
    org: Annotated[Organization, Depends(get_org_from_jwt_or_api_key)],
    db: AsyncSession = Depends(get_db),
    file: UploadFile = File(...),
):
    # Validate MIME type
    if file.content_type not in settings.SUPPORTED_MIME_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {file.content_type}. Supported: {', '.join(settings.SUPPORTED_MIME_TYPES)}",
        )

    # Read and validate size
    data = await file.read()
    max_bytes = settings.MAX_FILE_SIZE_MB * 1024 * 1024
    if len(data) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Max size: {settings.MAX_FILE_SIZE_MB}MB",
        )

    # Create document record
    doc_id = uuid.uuid4()
    storage_rel_path = f"{org.id}/{doc_id}/{file.filename}"

    storage = get_storage()
    storage_path = await storage.save(data, storage_rel_path)

    doc = Document(
        id=doc_id,
        organization_id=org.id,
        filename=file.filename,
        original_filename=file.filename,
        mime_type=file.content_type,
        file_size_bytes=len(data),
        storage_path=storage_path,
        status=DocumentStatus.PENDING,
    )
    db.add(doc)

    # Log upload event
    db.add(UsageEvent(
        organization_id=org.id,
        event_type="upload",
        document_id=doc_id,
    ))
    await db.commit()

    # Queue async processing
    process_document.delay(str(doc_id))

    return _doc_to_response(doc)


@router.get("", response_model=DocumentListResponse)
async def list_documents(
    org: Annotated[Organization, Depends(get_org_from_jwt_or_api_key)],
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: DocumentStatus | None = Query(None),
):
    base_q = select(Document).where(Document.organization_id == org.id)
    if status:
        base_q = base_q.where(Document.status == status)

    total_result = await db.execute(select(func.count()).select_from(base_q.subquery()))
    total = total_result.scalar()

    docs_result = await db.execute(
        base_q.order_by(Document.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    docs = docs_result.scalars().all()

    return DocumentListResponse(
        items=[_doc_to_response(d) for d in docs],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: str,
    org: Annotated[Organization, Depends(get_org_from_jwt_or_api_key)],
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Document).where(
            Document.id == uuid.UUID(document_id),
            Document.organization_id == org.id,
        )
    )
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return _doc_to_response(doc)


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    document_id: str,
    org: Annotated[Organization, Depends(get_org_from_jwt_or_api_key)],
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Document).where(
            Document.id == uuid.UUID(document_id),
            Document.organization_id == org.id,
        )
    )
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    if doc.storage_path:
        storage = get_storage()
        await storage.delete(doc.storage_path)

    await db.delete(doc)
    await db.commit()
