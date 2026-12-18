
import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.status import router as status_router
from app.api.department import router as departments_router
from app.api.issues import router as issues_router
from app.api.auth import router as auth_router

from app.core.database import Base, engine
from app.models import User, Issue, Department, StatusHistory

load_dotenv()

origins = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_URL",
        "http://localhost:5173"
    ).split(",")
    if origin.strip()
]

app = FastAPI(
    title="CivicPulse AI",
    description="An AI-powered civic infrastructure monitoring and resolution platform.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def create_database_tables():
    Base.metadata.create_all(bind=engine)

app.include_router(issues_router)
app.include_router(auth_router)
app.include_router(departments_router)
app.include_router(status_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to CivicPulse AI!",
        "status": "Running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "project": "CivicPulse AI"
    }
