from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import auth, profile, admin, market, scheduler, technical
from app.database.connection import engine
from app.models.base import Base
from app.scheduler.main_scheduler import start_scheduler, stop_scheduler
from contextlib import asynccontextmanager

# Automatically create database tables if they don't exist
Base.metadata.create_all(bind=engine)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    start_scheduler()
    yield
    # Shutdown
    stop_scheduler()

app = FastAPI(
    title="AI Stock Analysis Indonesia - Backend API",
    description="REST API for authentication, user management, and market data.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(admin.router)
app.include_router(market.router)
app.include_router(scheduler.router)
app.include_router(technical.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to AI Stock Analysis Indonesia - Backend API"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

