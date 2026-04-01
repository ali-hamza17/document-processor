from app.extractors.classifier import classify_document
from app.extractors.invoice import extract_invoice
from app.extractors.contract import extract_contract
from app.extractors.general import extract_general
from app.models.document import DocumentType


async def run_extraction_pipeline(text: str) -> tuple[DocumentType, dict]:
    """
    Full extraction pipeline:
    1. Classify the document type
    2. Route to the appropriate extractor
    3. Return (doc_type, structured_result)
    """
    doc_type = await classify_document(text)

    if doc_type == DocumentType.INVOICE:
        result = await extract_invoice(text)
    elif doc_type == DocumentType.CONTRACT:
        result = await extract_contract(text)
    else:
        result = await extract_general(text)
        doc_type = DocumentType.GENERAL

    return doc_type, result
