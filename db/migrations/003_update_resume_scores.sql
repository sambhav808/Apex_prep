ALTER TABLE resume_scores DROP COLUMN IF EXISTS score;
ALTER TABLE resume_scores DROP COLUMN IF EXISTS keywords;
ALTER TABLE resume_scores DROP COLUMN IF EXISTS suggestions;
ALTER TABLE resume_scores ADD COLUMN IF NOT EXISTS analysis JSONB;
