import asyncio
import uuid
from datetime import datetime, timezone

from sqlalchemy import select

from app.workers.celery_app import celery_app
from app.core.database import AsyncSessionLocal
from app.models.document import Document, DocumentStatus
from app.models.usage_event import UsageEvent
from app.processors import get_processor
from app.extractors.pipeline import run_extraction_pipeline
from app.storage import get_storage


def run_async(coro):
    loop = asyncio.new_event_loop()
    try:
        return loop.run_until_complete(coro)
    finally:
        loop.close()


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def process_document(self, document_id: str):
    """Process a document: extract text → classify → extract structured data."""
    run_async(_process_document_async(document_id))


async def _process_document_async(document_id: str):
    async with AsyncSessionLocal() as db:
        # Load document
        result = await db.execute(
            select(Document).where(Document.id == uuid.UUID(document_id))
        )
        doc = result.scalar_one_or_none()
        if not doc:
            return

        # Mark as processing
        doc.status = DocumentStatus.PROCESSING
        await db.commit()

        try:
            storage = get_storage()
            local_path = await storage.get_local_path(doc.storage_path)

            # Extract text
            processor = get_processor(doc.mime_type)
            processed = await processor.extract(local_path)

            doc.raw_text = processed.text
            doc.page_count = processed.page_count

            # Run AI extraction pipeline
            doc_type, extraction_result = await run_extraction_pipeline(processed.text)

            doc.doc_type = doc_type
            doc.extraction_result = extraction_result
            doc.status = DocumentStatus.DONE
            doc.processed_at = datetime.now(timezone.utc)

            # Log usage event
            usage = UsageEvent(
                organization_id=doc.organization_id,
                event_type="process",
                document_id=doc.id,
                pages_processed=doc.page_count or 1,
            )
            db.add(usage)
            await db.commit()

        except Exception as exc:
            doc.status = DocumentStatus.FAILED
            doc.error_message = str(exc)[:1000]
            await db.commit()
            raise
