-- Initial Schema for Mock Test & Lead Generation Platform

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Exam Categories & Exams
CREATE TABLE IF NOT EXISTS exam_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  display_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES exam_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT NOT NULL,
  overview_md TEXT NOT NULL,
  eligibility_md TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS exam_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  version INT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'VERIFIED')),
  pattern_last_verified_at DATE,
  official_source_url TEXT,
  total_duration_sec INT NOT NULL,
  sectional_time_lock BOOLEAN NOT NULL DEFAULT FALSE,
  allow_section_switch BOOLEAN NOT NULL DEFAULT TRUE,
  calculator_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  instructions_md TEXT NOT NULL,
  rules_md TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS exam_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID NOT NULL REFERENCES exam_templates(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  order_index INT NOT NULL DEFAULT 0,
  duration_sec INT,
  question_count INT NOT NULL,
  attempt_any_n INT
);

-- 2. Question Bank & Mock Tests
CREATE TABLE IF NOT EXISTS passages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT,
  content_md TEXT NOT NULL,
  image_url TEXT
);

CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  section_id UUID REFERENCES exam_sections(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('SINGLE_CORRECT', 'MULTIPLE_CORRECT', 'NUMERICAL', 'PASSAGE')),
  passage_id UUID REFERENCES passages(id) ON DELETE SET NULL,
  prompt_md TEXT NOT NULL,
  image_url TEXT,
  options_json JSONB,
  correct_answer_json JSONB NOT NULL,
  explanation_md TEXT,
  marks_positive NUMERIC(5,2) NOT NULL DEFAULT 4,
  marks_negative NUMERIC(5,2) NOT NULL DEFAULT 1,
  marks_partial NUMERIC(5,2) NOT NULL DEFAULT 0,
  difficulty TEXT DEFAULT 'MEDIUM' CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mock_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  template_id UUID NOT NULL REFERENCES exam_templates(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  violation_mode TEXT NOT NULL DEFAULT 'CANCEL_ON_FIRST' CHECK (violation_mode IN ('CANCEL_ON_FIRST', 'WARNINGS_BEFORE_CANCEL')),
  max_warnings INT NOT NULL DEFAULT 0,
  is_free BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mock_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mock_test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  section_id UUID NOT NULL REFERENCES exam_sections(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  order_index INT NOT NULL
);

-- 3. Lead Capture, OTP & Consent
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  mobile TEXT NOT NULL UNIQUE,
  mobile_verified_at TIMESTAMPTZ,
  email TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  target_exam_id UUID REFERENCES exams(id) ON DELETE SET NULL,
  dob DATE NOT NULL,
  is_minor BOOLEAN NOT NULL DEFAULT FALSE,
  parent_consent_at TIMESTAMPTZ,
  counselling_consent BOOLEAN NOT NULL DEFAULT FALSE,
  consent_text TEXT NOT NULL,
  consent_version TEXT NOT NULL,
  consent_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  consent_withdrawn_at TIMESTAMPTZ,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'CONTACTED', 'INTERESTED', 'CONVERTED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS otp_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mobile TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  attempts INT NOT NULL DEFAULT 0,
  verified_at TIMESTAMPTZ,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Exam Attempts, Anti-Cheating & Results
CREATE TABLE IF NOT EXISTS test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mock_test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('IN_PROGRESS', 'SUBMITTED', 'CANCELLED', 'EXPIRED')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  server_end_at TIMESTAMPTZ NOT NULL,
  submitted_at TIMESTAMPTZ,
  cancelled_reason TEXT,
  active_session_token TEXT NOT NULL,
  current_section_id UUID REFERENCES exam_sections(id),
  total_score NUMERIC(7,2),
  max_score NUMERIC(7,2),
  accuracy_pct NUMERIC(5,2),
  percentile NUMERIC(5,2),
  rank INT
);

CREATE TABLE IF NOT EXISTS attempt_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'NOT_VISITED' CHECK (status IN ('NOT_VISITED', 'NOT_ANSWERED', 'ANSWERED', 'MARKED_FOR_REVIEW', 'ANSWERED_AND_MARKED')),
  response_json JSONB,
  time_spent_sec INT NOT NULL DEFAULT 0,
  is_correct BOOLEAN,
  marks_awarded NUMERIC(5,2),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(attempt_id, question_id)
);

CREATE TABLE IF NOT EXISTS attempt_violations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
  violation_type TEXT NOT NULL CHECK (violation_type IN ('TAB_SWITCH', 'BLUR', 'FULLSCREEN_EXIT', 'MULTI_SESSION')),
  device_info TEXT,
  user_agent TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Admin, Analytics & Webhooks
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'COUNSELOR' CHECK (role IN ('SUPER_ADMIN', 'CONTENT_ADMIN', 'COUNSELOR')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  mock_test_id UUID REFERENCES mock_tests(id) ON DELETE SET NULL,
  metadata_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS crm_webhooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  url TEXT NOT NULL,
  secret TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  events TEXT[] NOT NULL DEFAULT ARRAY['LEAD_CREATED', 'TEST_COMPLETED']
);

-- Enable Row-Level Security (RLS)
ALTER TABLE exam_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempt_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempt_violations ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Public read policies for catalog
CREATE POLICY "Public read categories" ON exam_categories FOR SELECT USING (true);
CREATE POLICY "Public read active exams" ON exams FOR SELECT USING (is_active = true);
CREATE POLICY "Public read templates" ON exam_templates FOR SELECT USING (true);
CREATE POLICY "Public read sections" ON exam_sections FOR SELECT USING (true);
CREATE POLICY "Public read published mocks" ON mock_tests FOR SELECT USING (is_published = true);
