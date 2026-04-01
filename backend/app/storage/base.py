from abc import ABC, abstractmethod


class BaseStorage(ABC):
    @abstractmethod
    async def save(self, data: bytes, path: str) -> str:
        """Save data to storage. Returns the storage path."""
        ...

    @abstractmethod
    async def get_local_path(self, storage_path: str) -> str:
        """Return a local filesystem path usable for processing.
        For local storage this is the same path. For S3, this downloads to a temp file."""
        ...

    @abstractmethod
    async def delete(self, storage_path: str) -> None:
        """Delete a stored file."""
        ...
