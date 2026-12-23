from pydantic import BaseModel, Field, field_validator, model_validator
from datetime import datetime
from typing import Optional


VALID_CATEGORIES = {
    "road_damage",
    "garbage",
    "water_leakage",
    "streetlight",
    "drainage",
    "other"
}


class IssueCreate(BaseModel):
    title: str = Field(min_length=5, max_length=150)
    description: str = Field(min_length=10, max_length=2000)
    category: str
    location: str = Field(min_length=3, max_length=200)
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)
    image_url: Optional[str] = Field(default=None, max_length=500)

    @field_validator("title", "description", "location")
    @classmethod
    def clean_text(cls, value: str) -> str:
        value = " ".join(value.split())
        if not value:
            raise ValueError("This field cannot be empty")
        return value

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        value = value.strip().lower()
        if value not in VALID_CATEGORIES:
            raise ValueError("Invalid issue category")
        return value

    @model_validator(mode="after")
    def validate_coordinates(self):
        if (self.latitude is None) != (self.longitude is None):
            raise ValueError(
                "Latitude and longitude must be provided together"
            )
        return self


class IssueResponse(BaseModel):
    id: int
    title: str
    description: str
    category: str
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image_url: Optional[str] = None
    status: str
    priority: str
    reported_by: int
    department_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True