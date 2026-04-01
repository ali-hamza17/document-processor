import json
from openai import AsyncOpenAI

from app.core.config import settings

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

SYSTEM_PROMPT = """You are an expert contract analyst. Extract structured data from legal contract text.
Return a valid JSON object with these fields (use null for missing values):
{
  "contract_title": string | null,
  "contract_type": string,
  "parties": [
    {
      "role": string,
      "name": string,
      "address": string | null
    }
  ],
  "effective_date": string | null,
  "expiry_date": string | null,
  "governing_law": string | null,
  "jurisdiction": string | null,
  "obligations": [
    {
      "party": string,
      "obligation": string
    }
  ],
  "payment_terms": {
    "amount": string | null,
    "currency": string | null,
    "schedule": string | null
  } | null,
  "termination_conditions": [string],
  "risk_flags": [
    {
      "severity": "high" | "medium" | "low",
      "description": string
    }
  ],
  "key_clauses": [
    {
      "name": string,
      "summary": string
    }
  ],
  "summary": string,
  "word_count": number | null
}
Risk flags should identify unusual clauses, one-sided terms, missing standard protections, or potential legal issues.
Return ONLY the JSON object, no explanation."""


async def extract_contract(text: str) -> dict:
    response = await client.chat.completions.create(
        model=settings.OPENAI_MODEL,
        max_tokens=3000,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Extract contract data from:\n\n{text[:12000]}"},
        ],
    )
    return json.loads(response.choices[0].message.content)
