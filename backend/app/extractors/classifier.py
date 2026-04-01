from openai import AsyncOpenAI

from app.core.config import settings
from app.models.document import DocumentType

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

SYSTEM_PROMPT = """You are a document classifier. Analyze the provided document text and classify it into exactly one of these types:
- invoice: A bill, invoice, purchase order, receipt, or similar financial/commercial document
- contract: A legal agreement, contract, NDA, terms of service, lease, or similar binding document
- general: Any other document (report, article, memo, letter, resume, etc.)

Respond with ONLY the single lowercase type word. No explanation."""


async def classify_document(text: str) -> DocumentType:
    sample = text[:3000] if len(text) > 3000 else text

    response = await client.chat.completions.create(
        model=settings.OPENAI_MODEL,
        max_tokens=10,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Classify this document:\n\n{sample}"},
        ],
    )

    label = response.choices[0].message.content.strip().lower()
    mapping = {
        "invoice": DocumentType.INVOICE,
        "contract": DocumentType.CONTRACT,
        "general": DocumentType.GENERAL,
    }
    return mapping.get(label, DocumentType.GENERAL)
