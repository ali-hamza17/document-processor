from app.core.config import settings
from app.storage.base import BaseStorage


def get_storage() -> BaseStorage:
    if settings.STORAGE_BACKEND == "s3":
        from app.storage.s3 import S3Storage
        return S3Storage()
    from app.storage.local import LocalStorage
    return LocalStorage()
