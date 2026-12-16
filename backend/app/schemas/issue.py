
from pydantic import BaseModel
from datetime import datetime
from typing import Optional


# Schema for submitting a new civic issue
class IssueCreate(BaseModel):
    title: str
    description: str
    category: str
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None


# Schema for returning issue details
class IssueResponse(BaseModel):
    id: int
    title: str
    description: str
    category: str
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: str
    priority: str
    reported_by: int
    department_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True
