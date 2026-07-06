# AI Stock Analysis Indonesia - Phase 1

This is a multi-service AI-driven stock analysis web application built specifically for the Indonesian market.

## Architecture

- **Frontend**: Next.js 15 (App Router), Tailwind CSS, shadcn/ui.
- **Backend**: FastAPI, SQLAlchemy, Supabase PostgreSQL, JWT Auth.
- **AI Engine**: FastAPI, Pandas, Scikit-learn, APScheduler.

## Requirements

- Node.js 18+
- Python 3.10+
- Supabase PostgreSQL Database

## Local Development

You need to run three separate terminals for local development since Docker is not used.

### 1. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 2. Backend
```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. AI Engine
```bash
cd ai-engine
python -m venv venv
# Windows
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```
