import aiofiles
from pathlib import Path

from app.core.config import settings
from app.storage.base import BaseStorage


class LocalStorage(BaseStorage):
    def __init__(self):
        self.base_dir = Path(settings.LOCAL_UPLOAD_DIR)
        self.base_dir.mkdir(parents=True, exist_ok=True)

    async def save(self, data: bytes, path: str) -> str:
        full_path = self.base_dir / path
        full_path.parent.mkdir(parents=True, exist_ok=True)
        async with aiofiles.open(full_path, "wb") as f:
            await f.write(data)
        return str(full_path)

    async def get_local_path(self, storage_path: str) -> str:
        return storage_path

    async def delete(self, storage_path: str) -> None:
        path = Path(storage_path)
        if path.exists():
            path.unlink()
