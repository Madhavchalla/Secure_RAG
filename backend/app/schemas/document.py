from datetime import datetime, timezone
from typing import Optional, List
from pydantic import BaseModel, Field, field_serializer


def _to_utc_iso(dt: Optional[datetime]) -> Optional[str]:
    if dt is None:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.isoformat()


class DocumentPermissionCreate(BaseModel):
    role: Optional[str] = None  # 'admin', 'user', or custom role
    user_id: Optional[int] = None
    can_read: bool = True


class DocumentPermissionResponse(BaseModel):
    id: int
    document_id: int
    role: Optional[str] = None
    user_id: Optional[int] = None
    can_read: bool
    created_at: datetime

    @field_serializer("created_at")
    def serialize_created_at(self, dt: datetime, _info):
        return _to_utc_iso(dt)

    class Config:
        from_attributes = True


class DocumentUpdate(BaseModel):
    sensitivity_level: Optional[str] = Field(None, pattern="^(LOW|MEDIUM|HIGH)$")
    status: Optional[str] = Field(None, pattern="^(ACTIVE|QUARANTINED|ARCHIVED)$")


class DocumentResponse(BaseModel):
    id: int
    filename: str
    file_size: int
    mime_type: str
    sensitivity_level: str
    owner_id: int
    status: str
    security_flags: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    permissions: List[DocumentPermissionResponse] = []

    @field_serializer("created_at")
    def serialize_created_at(self, dt: datetime, _info):
        return _to_utc_iso(dt)

    @field_serializer("updated_at")
    def serialize_updated_at(self, dt: datetime, _info):
        return _to_utc_iso(dt)

    class Config:
        from_attributes = True


class DocumentChunkResponse(BaseModel):
    id: int
    document_id: int
    chunk_index: int
    page_number: int
    content_preview: Optional[str] = None
    chroma_id: str

    class Config:
        from_attributes = True
