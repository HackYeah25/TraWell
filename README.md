# TraWell

An AI travel companion that gets to know how you like to travel, suggests destinations, plans the trip with live data, and helps a group of friends agree on where to go.

Built in 24 hours by a five-person team at HackYeah 2025 (4–5 October 2025).

![TraWell landing page](docs/hero.png)

## What it does

- **Conversational profiling.** Instead of sliders and forms, a chat agent asks a few questions, validates the answers and stores a structured traveller profile (pace, budget sensitivity, interests, constraints).
- **Destination brainstorm.** A second agent uses the profile to propose destinations; you rate them (1–3 stars) and the conversation narrows down from there. Suggestions come with photos from Google Places.
- **Trip planning.** For a chosen destination the planning agent streams a plan over WebSocket and pulls in flights and hotels (Amadeus), a weather forecast (WeatherAPI) and points of interest.
- **Group brainstorm.** Several people join one conversation; a moderator agent compares their profiles, points out conflicts (budget, pace, climate) and proposes options that fit everyone.
- **Trips and gallery.** Saved projects, trips and a shared trip gallery in a mobile-first web app.

## How it works

```mermaid
flowchart LR
  UI[React + Vite SPA] -- REST + WebSocket --> API[FastAPI]
  API --> P[Profiling agent]
  API --> B[Brainstorm agent]
  API --> PL[Planning agent]
  API --> G[Group moderator agent]
  P & B & PL & G --> LLM[OpenAI via LangChain]
  PL --> EXT[Amadeus / WeatherAPI / Google Places]
  API --> DB[(Supabase Postgres)]
```

- Each stage of the journey (profiling, brainstorm, planning, group) is a separate LangChain agent with its own YAML prompt file in `backend/app/prompts/`, so prompts were tuned without touching code.
- Answers are streamed token by token over WebSocket endpoints (`/api/profiling/ws/…`, `/api/brainstorm/ws/…`, `/api/planning/ws/…`, `/api/brainstorm/group/ws/…`).
- A context manager puts the user profile first in every prompt and trims or summarises older messages to stay within the token budget.
- Supabase (Postgres) stores profiles, conversations, recommendations and group sessions; schema and migrations are in `backend/supabase/`.
- Auth uses JWT (python-jose + bcrypt) on top of the stored profiles.

## Tech stack

- **Backend:** Python 3.11, FastAPI, LangChain, OpenAI models, Supabase (Postgres), httpx, Pydantic
- **Frontend:** React 18, TypeScript, Vite, TanStack Query, Zustand, Tailwind CSS, shadcn/ui
- **Landing page:** React + Vite with a small Express server
- **Integrations:** Amadeus Self-Service API, WeatherAPI, Google Places API

## Run it locally

You need your own keys: Supabase project (URL + anon key), OpenAI, and optionally Amadeus, WeatherAPI and Google Maps.

Backend:

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # fill in SUPABASE_URL, SUPABASE_KEY, OPENAI_API_KEY, SECRET_KEY
# create tables: run supabase_schema.sql and supabase/migrations/*.sql in your Supabase project
uvicorn app.main:app --reload --port 8000   # API docs at http://localhost:8000/docs
```

Frontend:

```bash
cd frontend
npm install
cp .env.example .env            # VITE_API_BASE_URL, VITE_WS_URL
npm run dev                     # http://localhost:5173
```

Landing page:

```bash
cd landing
npm install
npm run dev                     # http://localhost:5000
```

## Project structure

```
backend/    FastAPI app: agents/, api/, prompts/ (YAML), services/ (Amadeus, weather, places, Supabase), supabase/ (schema, migrations)
frontend/   React app: pages/ (onboarding, project, trip, gallery, live chat), api/hooks/ (REST + WebSocket hooks)
landing/    Marketing landing page shown at the hackathon
docs/       Screenshots (backend architecture notes are in backend/docs and backend/*.md)
```

## Team

Built together with [Aberratio](https://github.com/Aberratio), [AnnaGerlich](https://github.com/AnnaGerlich), [borcenty](https://github.com/borcenty) and [PaulTony7](https://github.com/PaulTony7). The original hackathon repositories were split into frontend, backend and landing; this repository is a cleaned-up snapshot of their final state with a single fresh history.

## Status

Hackathon prototype, not maintained. External API keys and the original Supabase project are not included.

More of my work: [madejski.ai](https://madejski.ai)
