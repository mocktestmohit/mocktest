-- 002_admin_and_pdf_extraction.sql
-- Admin RBAC, PDF Extraction Jobs, Draft Passages & Draft Questions

-- 1. Admin Users & RBAC
DO $$ BEGIN
  CREATE TYPE admin_role AS ENUM ('SUPER_ADMIN', 'CONTENT_EDITOR', 'COUNSELLOR');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role admin_role NOT NULL DEFAULT 'CONTENT_EDITOR',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  mfa_enrolled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. PDF Extraction Jobs
DO $$ BEGIN
  CREATE TYPE extraction_status AS ENUM (
    'PENDING',
    'PROCESSING',
    'COMPLETED',
    'FAILED',
    'CANCELLED'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS pdf_extraction_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mock_test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES admin_users(id),
  question_pdf_path TEXT NOT NULL,
  solution_pdf_path TEXT,
  status extraction_status NOT NULL DEFAULT 'PENDING',
  total_pages INT NOT NULL DEFAULT 0,
  processed_pages INT NOT NULL DEFAULT 0,
  progress_pct INT NOT NULL DEFAULT 0,
  retry_count INT NOT NULL DEFAULT 0,
  max_retries INT NOT NULL DEFAULT 3,
  error_message TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Extracted Draft Passages
CREATE TABLE IF NOT EXISTS draft_passages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES pdf_extraction_jobs(id) ON DELETE CASCADE,
  passage_key TEXT NOT NULL,
  title TEXT,
  content_md TEXT NOT NULL,
  image_url TEXT,
  source_page INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Extracted Draft Questions
CREATE TABLE IF NOT EXISTS draft_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES pdf_extraction_jobs(id) ON DELETE CASCADE,
  mock_test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  question_number INT NOT NULL,
  section_id UUID REFERENCES exam_sections(id) ON DELETE SET NULL,
  section_name TEXT,
  type TEXT NOT NULL DEFAULT 'SINGLE_CORRECT'
    CHECK (type IN ('SINGLE_CORRECT', 'MULTIPLE_CORRECT', 'NUMERICAL')),
  draft_passage_id UUID REFERENCES draft_passages(id) ON DELETE SET NULL,
  prompt_md TEXT NOT NULL DEFAULT '',
  prompt_image_url TEXT,
  options_json JSONB,
  correct_answer_json JSONB,
  explanation_md TEXT,
  explanation_image_url TEXT,
  marks_positive NUMERIC(5,2) NOT NULL DEFAULT 4,
  marks_negative NUMERIC(5,2) NOT NULL DEFAULT 1,
  source_page INT NOT NULL DEFAULT 1,
  order_index INT NOT NULL DEFAULT 0,
  flags JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_reviewed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_draft_questions_job_id ON draft_questions(job_id);
CREATE INDEX IF NOT EXISTS idx_draft_questions_mock_test_id ON draft_questions(mock_test_id);
CREATE INDEX IF NOT EXISTS idx_pdf_extraction_jobs_mock_test_id ON pdf_extraction_jobs(mock_test_id);

-- 5. Enable RLS on new tables
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE pdf_extraction_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE draft_passages ENABLE ROW LEVEL SECURITY;
ALTER TABLE draft_questions ENABLE ROW LEVEL SECURITY;

-- 6. Storage buckets (idempotent)
INSERT INTO storage.buckets (id, name, public)
VALUES ('admin-pdfs', 'admin-pdfs', FALSE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('question-assets', 'question-assets', TRUE)
ON CONFLICT (id) DO NOTHING;
