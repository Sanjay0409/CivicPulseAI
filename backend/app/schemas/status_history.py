
from pydantic import BaseModel
from datetime import datetime
from typing import Optional


# Schema for updating an issue status
class StatusUpdate(BaseModel):
    new_status: str
    remarks: Optional[str] = None


# Schema for displaying status history
class StatusHistoryResponse(BaseModel):
    id: int
    issue_id: int
    old_status: Optional[str] = None
    new_status: str
    changed_by: int
    remarks: Optional[str] = None
    changed_at: datetime

    class Config:
        from_attributes = True
