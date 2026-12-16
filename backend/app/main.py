from fastapi.middleware.cors import CORSMiddleware
from app.api.status import router as status_router
from app.api.department import router as departments_router
from app.api.issues import router as issues_router
from app.api.auth import router as auth_router
from fastapi import FastAPI, status
from pydantic import BaseModel, Field
from typing import Literal
from uuid import UUID, uuid4
from datetime import datetime, timezone


app = FastAPI(
    title="CivicPulse AI",
    description="An AI-powered civic infrastructure monitoring and resolution platform.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(issues_router)
app.include_router(auth_router)
app.include_router(departments_router)
app.include_router(status_router)

# Temporary storage (PostgreSQL will replace this later)
reports_db = []


# Citizen complaint input schema
class ReportCreate(BaseModel):
    category: Literal[
        "road_damage",
        "garbage",
        "water_leakage",
        "streetlight",
        "drainage",
        "other"
    ]

    description: str = Field(min_length=10, max_length=2000)
    location: str = Field(min_length=3, max_length=300)


# Report response schema
class Report(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    category: str
    description: str
    location: str
    status: str = "submitted"
    priority: str = "medium"
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to CivicPulse AI!",
        "status": "Running"
    }


# Health check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "project": "CivicPulse AI"
    }


# Create a new complaint
@app.post(
    "/reports",
    response_model=Report,
    status_code=status.HTTP_201_CREATED
)
def create_report(report_data: ReportCreate):

    new_report = Report(**report_data.model_dump())

    reports_db.append(new_report)

    return new_report


# Get all complaints
@app.get("/reports", response_model=list[Report])
def get_reports():

    return reports_db
