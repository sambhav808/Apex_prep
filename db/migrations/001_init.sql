-- Enable extensions if available (optional)
-- CREATE EXTENSION IF NOT EXISTS vector; -- optional, not required here

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interview_results (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role TEXT,
  question TEXT NOT NULL,
  answer_text TEXT,
  transcript TEXT,
  scores JSONB,
  sentiment TEXT,
  overall_score NUMERIC,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_interview_user ON interview_results(user_id);

CREATE TABLE IF NOT EXISTS resume_scores (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role TEXT,
  resume_text TEXT,
  score NUMERIC,
  keywords TEXT[],
  suggestions JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_resume_user ON resume_scores(user_id);

CREATE TABLE IF NOT EXISTS job_listings (
  id UUID PRIMARY KEY,
  title TEXT NOT NULL,
  company TEXT,
  location TEXT,
  description TEXT,
  skills TEXT[],
  embedding JSONB,
  url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_job_title ON job_listings USING GIN (to_tsvector('english', title));
CREATE INDEX IF NOT EXISTS idx_job_skills ON job_listings USING GIN (skills);

CREATE TABLE IF NOT EXISTS badges (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  badge_code TEXT NOT NULL,
  level INT DEFAULT 1,
  earned_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_badges_user ON badges(user_id);

-- Seed a few example jobs (fixed UUIDs to avoid extension requirements)
INSERT INTO job_listings (id, title, company, location, description, skills, embedding, url)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Software Engineer', 'TechCorp', 'Remote', 'Build web apps', ARRAY['javascript','react','node'], '[]'::jsonb, 'https://example.com/job/1'),
  ('22222222-2222-2222-2222-222222222222', 'Data Analyst', 'DataWorks', 'Remote', 'Analyze data and build dashboards', ARRAY['sql','python','analytics'], '[]'::jsonb, 'https://example.com/job/2')
ON CONFLICT DO NOTHING;
