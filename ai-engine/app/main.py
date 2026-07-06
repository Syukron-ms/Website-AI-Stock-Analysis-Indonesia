from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import technical

app = FastAPI(
    title="AI Stock Analysis Indonesia - AI Engine",
    description="Engine for technical analysis and AI scoring.",
    version="1.0.0"
)

app.include_router(technical.router)

# CORS configuration
origins = [
    "http://localhost:3000",
    "http://localhost:8000" # Backend
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to AI Stock Analysis Indonesia - AI Engine API"}

@app.get("/health")
def health_check():
    return {
        "service": "AI Engine",
        "status": "healthy",
        "version": "1.0.0"
    }

@app.get("/version")
def get_version():
    return {
        "service": "AI Engine",
        "version": "1.0.0"
    }
