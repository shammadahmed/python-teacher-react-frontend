# PyTeacher React frontend

A plain React + Vite frontend for the existing FastAPI Python Teacher backend.

## Run locally

```bash
npm install
cp .env.example .env.local
# Set VITE_API_BASE_URL to your public Railway backend URL in .env.local
npm run dev
```

## Deploy to Vercel

1. Push this `frontend` folder to GitHub (or deploy the folder as the project root).
2. Import the repository/project in Vercel.
3. Set the **Root Directory** to `frontend` if the frontend is inside a larger repository.
4. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
5. Add environment variable `VITE_API_BASE_URL` with your Railway backend's public base URL, e.g. `https://your-service.up.railway.app` (no trailing slash).
6. Deploy or redeploy after setting the variable.

The frontend calls `GET /health` and `POST /ask` on that base URL. The API response expected from `/ask` is `{ "answer": "..." }`.

## Backend CORS requirement

Because the browser calls Railway directly from the Vercel domain, the FastAPI backend must allow your Vercel origin. Add this to `backend/app.py` immediately after creating `app` (replace the example with your actual Vercel domain):

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-project.vercel.app"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)
```

Redeploy the backend after making that change. For Vercel preview deployments, add the specific preview origins too, or configure a carefully restricted origin policy.
