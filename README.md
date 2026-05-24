# DrukFlow AI

**AI-Powered Hydropower Forecasting for Bhutan**

DrukFlow AI is a production-grade hydropower forecasting and analytics platform that uses machine learning (Random Forest) to predict hydropower generation from hydrological inputs such as rainfall, riverflow, and seasonal patterns.

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | Next.js 15, TypeScript, Tailwind CSS, Shadcn UI, Framer Motion, Recharts |
| Backend    | FastAPI (Python 3.11+)                  |
| ML         | scikit-learn, Random Forest             |
| Deployment | Vercel (frontend), Render (backend)     |

---

## Project Structure

```
drukflow-ai/
├── frontend/          # Next.js 15 app
│   └── src/
│       ├── app/       # App Router pages
│       ├── components/# Reusable UI components
│       ├── hooks/     # Custom React hooks
│       ├── lib/       # Third-party config (shadcn, etc.)
│       ├── services/  # API service layer
│       ├── types/     # TypeScript interfaces
│       ├── utils/     # Helper functions
│       └── constants/ # App-wide constants
│
└── backend/           # FastAPI application
    ├── app/
    │   ├── api/       # Route handlers
    │   ├── core/      # Config, settings
    │   ├── models/    # DB/domain models
    │   ├── schemas/   # Pydantic schemas
    │   ├── services/  # Business logic
    │   └── utils/     # Helpers
    ├── ml/
    │   ├── models/    # Trained .pkl files
    │   ├── pipelines/ # Preprocessing pipelines
    │   └── training/  # Training scripts
    ├── data/
    │   ├── raw/       # Raw CSV/Excel data
    │   └── processed/ # Cleaned datasets
    ├── scripts/       # Utility scripts
    └── tests/         # Pytest test suite
```

---

## Quick Start

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

---

## Environment Variables

### Frontend (`frontend/.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Backend (`backend/.env`)
```
MODEL_PATH=ml/models/random_forest.pkl
PIPELINE_PATH=ml/pipelines/preprocessor.pkl
CORS_ORIGINS=http://localhost:3000
```

---

## Deployment

- **Frontend**: Deploy `frontend/` to [Vercel](https://vercel.com)
- **Backend**: Deploy `backend/` to [Render](https://render.com) as a Python web service

---

## License

MIT — Built for Bhutan's energy future.
