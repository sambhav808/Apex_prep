# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

Project overview
- Monorepo with backend (Node.js/Express), frontend (Next.js/Tailwind), and SQL migrations under db/.
- Backend exposes REST APIs for auth, mock interviews, resume analysis, jobs, and feedback; uses PostgreSQL via pg; AI provider is pluggable (OpenAI or Gemini).

Common commands
Setup
- Backend: cd backend; npm install; copy .env.example to .env and set DATABASE_URL, JWT_SECRET, and AI keys; run migrations: npm run migrate
- Frontend: cd frontend; npm install; copy .env.local.example to .env.local (optional)

Development
- Backend (dev): cd backend; npm run dev (http://localhost:5000)
- Frontend (dev): cd frontend; npm run dev (http://localhost:3000)

APIs (prefix /api)
- Auth: POST /auth/signup, POST /auth/login
- Interview: POST /interview/questions?role=ROLE, POST /interview/answer
- Resume: POST /resume/analyze (JSON { text, role } or multipart with file "resume")
- Jobs: GET /jobs, POST /jobs/recommendations
- Feedback: GET /feedback/summary, GET /feedback/badges

Environment and database
- Prefer DATABASE_URL; otherwise set PGUSER/PGPASSWORD/PGHOST/PGDATABASE/PGPORT. Use backend/.env.example as reference.
- AI: set AI_PROVIDER=openai or gemini plus corresponding API key.

High-level architecture
- Backend: backend/src
  - server.js wires middleware, health, and mounts route modules.
  - routes/: auth, interview, resume, jobs, feedback.
  - services/ai/: provider-agnostic facade with OpenAI and Gemini implementations; services/jobs/recommender for embeddings + cosine similarity.
  - db/: pool.js (pg Pool), migrate.js (applies db/migrations/001_init.sql).
  - utils/scoring.js aggregates sub-scores.
- Frontend: frontend/app (Next.js app dir)
  - Pages: /login, / (dashboard), /mock-interview, /resume-analyzer, /jobs, /reports.
  - hooks/useSpeechToText for voice input; lib/api.js for API calls.
- Database: db/migrations/001_init.sql defines users, interview_results, resume_scores, job_listings, badges.

Tool-specific rules and docs
- No CLAUDE.md, Cursor rules (.cursor/ or .cursorrules), or GitHub Copilot instructions file detected in this repository at the time of writing.
