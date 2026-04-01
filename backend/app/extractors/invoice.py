import json
from openai import AsyncOpenAI

from app.core.config import settings

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

SYSTEM_PROMPT = """You are an expert invoice data extractor. Extract structured data from invoice/receipt text.
Return a valid JSON object with these fields (use null for missing values):
{
  "vendor": {
    "name": string,
    "address": string | null,
    "email": string | null,
    "phone": string | null,
    "tax_id": string | null
  },
  "bill_to": {
    "name": string | null,
    "address": string | null
  },
  "invoice_number": string | null,
  "invoice_date": string | null,
  "due_date": string | null,
  "currency": string,
  "line_items": [
    {
      "description": string,
      "quantity": number | null,
      "unit_price": number | null,
      "amount": number
    }
  ],
  "subtotal": number | null,
  "tax_amount": number | null,
  "tax_rate": string | null,
  "discount": number | null,
  "total": number | null,
  "payment_terms": string | null,
  "payment_method": string | null,
  "notes": string | null,
  "summary": string
}
Return ONLY the JSON object, no explanation."""


async def extract_invoice(text: str) -> dict:
    response = await client.chat.completions.create(
        model=settings.OPENAI_MODEL,
        max_tokens=2000,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Extract invoice data from:\n\n{text[:8000]}"},
        ],
    )
    return json.loads(response.choices[0].message.content)
