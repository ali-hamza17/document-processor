import json
from openai import AsyncOpenAI

from app.core.config import settings

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

SYSTEM_PROMPT = """You are an expert document analyst. Extract structured insights from any document.
Return a valid JSON object with these fields:
{
  "title": string,
  "document_type": string,
  "language": string,
  "summary": string,
  "key_topics": [string],
  "entities": {
    "people": [string],
    "organizations": [string],
    "locations": [string],
    "dates": [string],
    "products": [string]
  },
  "action_items": [string],
  "key_facts": [string],
  "sentiment": "positive" | "negative" | "neutral" | "mixed",
  "reading_time_minutes": number,
  "word_count": number | null
}
- summary: 2-4 sentences capturing the document's purpose and key content
- key_topics: up to 8 main topics or themes
- action_items: any tasks, next steps, or calls to action found in the document
- key_facts: the most important individual facts or data points (up to 10)
Return ONLY the JSON object, no explanation."""


async def extract_general(text: str) -> dict:
    word_count = len(text.split())
    reading_time = max(1, round(word_count / 200))

    response = await client.chat.completions.create(
        model=settings.OPENAI_MODEL,
        max_tokens=2000,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Extract insights from this document (word count ~{word_count}):\n\n{text[:10000]}"},
        ],
    )

    result = json.loads(response.choices[0].message.content)
    result.setdefault("reading_time_minutes", reading_time)
    result.setdefault("word_count", word_count)
    return result
