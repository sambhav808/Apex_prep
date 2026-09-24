# Apex Prep: AI-Powered All-in-One Interview and Career Advancement Platform

Monorepo structure
- backend/ — Node.js + Express API (JWT auth, AI analysis, job recommender)
- frontend/ — Next.js + Tailwind client (app directory)
- db/migrations/ — SQL migration scripts

Quick start
1) Database
- Ensure PostgreSQL is running and create a database (e.g., apex_prep).
- Copy backend/.env.example to backend/.env and set DATABASE_URL and JWT_SECRET (and AI keys).
- Run migrations:
  - PowerShell: cd backend; npm install; npm run migrate

2) Backend
- PowerShell: cd backend; npm run dev
- Server: http://localhost:5000 (health: /health)

3) Frontend
- PowerShell: cd frontend; npm install; npm run dev
- App: http://localhost:3000
- Copy frontend/.env.local.example to frontend/.env.local if needed.

AI providers
- Set AI_PROVIDER=openai and OPENAI_API_KEY, or AI_PROVIDER=gemini and GEMINI_API_KEY in backend/.env.

Core API endpoints (prefix: /api)
- Auth: POST /auth/signup, POST /auth/login
- Interview: POST /interview/questions?role=ROLE, POST /interview/answer
- Resume: POST /resume/analyze (JSON { text, role } or multipart with file "resume")
- Jobs: GET /jobs, POST /jobs/recommendations (JSON { profileText? })
- Feedback: GET /feedback/summary, GET /feedback/badges

Database schema (tables)
- users, interview_results, resume_scores, job_listings, badges

Notes
- Voice input uses the browser Web Speech API in the frontend (Chrome recommended).
- Embeddings are stored as JSON in job_listings.embedding; for pgvector, adapt schema and queries.
- This is a functional baseline; extend validations, error handling, and admin features as needed.