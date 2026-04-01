"""Processor unit tests."""
import pytest
from pathlib import Path

from app.processors import get_processor
from app.processors.text import TextProcessor


@pytest.mark.asyncio
async def test_text_processor(tmp_path):
    f = tmp_path / "test.txt"
    f.write_text("Hello world\n" * 100)
    proc = TextProcessor()
    result = await proc.extract(str(f))
    assert "Hello world" in result.text
    assert result.page_count >= 1


def test_get_processor_pdf():
    proc = get_processor("application/pdf")
    assert proc.__class__.__name__ == "PdfProcessor"


def test_get_processor_unknown():
    with pytest.raises(ValueError):
        get_processor("application/unknown")
