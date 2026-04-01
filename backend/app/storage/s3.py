import asyncio
import tempfile
from pathlib import Path

import boto3
from botocore.exceptions import ClientError

from app.core.config import settings
from app.storage.base import BaseStorage


class S3Storage(BaseStorage):
    def __init__(self):
        kwargs = {
            "aws_access_key_id": settings.AWS_ACCESS_KEY_ID,
            "aws_secret_access_key": settings.AWS_SECRET_ACCESS_KEY,
            "region_name": settings.AWS_REGION,
        }
        if settings.S3_ENDPOINT_URL:
            kwargs["endpoint_url"] = settings.S3_ENDPOINT_URL

        self._client = boto3.client("s3", **kwargs)
        self.bucket = settings.S3_BUCKET

    async def save(self, data: bytes, path: str) -> str:
        await asyncio.to_thread(
            self._client.put_object,
            Bucket=self.bucket,
            Key=path,
            Body=data,
        )
        return path  # S3 key as storage path

    async def get_local_path(self, storage_path: str) -> str:
        suffix = Path(storage_path).suffix
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
        await asyncio.to_thread(
            self._client.download_file,
            self.bucket,
            storage_path,
            tmp.name,
        )
        return tmp.name

    async def delete(self, storage_path: str) -> None:
        await asyncio.to_thread(
            self._client.delete_object,
            Bucket=self.bucket,
            Key=storage_path,
        )
