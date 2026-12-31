-- 003_student_accounts_series_payments.sql
-- Student Accounts, Test Series, Sequential Unlocking, Razorpay Payments, Coupons & Audit Logs

-- 1. Link leads to auth.users & support deletion requests
ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS deletion_requested_at TIMESTAMPTZ;

-- 2. Student Profiles
CREATE TABLE IF NOT EXISTS student_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  lead_id UUID UNIQUE REFERENCES leads(id) ON DELETE SET NULL,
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
  consent_version TEXT NOT NULL DEFAULT 'v1.0',
  consent_withdrawn_at TIMESTAMPTZ,
  deletion_requested_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Question Topics for topic-wise analysis
ALTER TABLE questions
  ADD COLUMN IF NOT EXISTS topic TEXT;

ALTER TABLE draft_questions
  ADD COLUMN IF NOT EXISTS topic TEXT;

-- 4. Test Series & Mock Ordering (1..10)
CREATE TABLE IF NOT EXISTS test_series (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  is_free BOOLEAN NOT NULL DEFAULT TRUE,
  price_paise INT NOT NULL DEFAULT 0,
  offer_price_paise INT,
  validity_days INT NOT NULL DEFAULT 365,
  default_max_reattempts INT NOT NULL DEFAULT 1,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS test_series_mocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  series_id UUID NOT NULL REFERENCES test_series(id) ON DELETE CASCADE,
  mock_test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  sequence_order INT NOT NULL CHECK (sequence_order BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(series_id, sequence_order),
  UNIQUE(series_id, mock_test_id)
);

-- 5. Coupons & Orders (Razorpay)
CREATE TABLE IF NOT EXISTS coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('PERCENT', 'FLAT_PAISE')),
  discount_value INT NOT NULL CHECK (discount_value > 0),
  max_uses INT,
  used_count INT NOT NULL DEFAULT 0,
  valid_from TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  series_id UUID NOT NULL REFERENCES test_series(id) ON DELETE RESTRICT,
  coupon_id UUID REFERENCES coupons(id) ON DELETE SET NULL,
  amount_paise INT NOT NULL,
  discount_paise INT NOT NULL DEFAULT 0,
  final_amount_paise INT NOT NULL,
  razorpay_order_id TEXT UNIQUE,
  razorpay_payment_id TEXT UNIQUE,
  razorpay_signature TEXT,
  status TEXT NOT NULL DEFAULT 'CREATED' CHECK (status IN ('CREATED', 'PENDING', 'PAID', 'FAILED', 'REFUNDED')),
  invoice_number TEXT UNIQUE,
  failure_reason TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Student Enrolments & Re-attempt Requests
CREATE TABLE IF NOT EXISTS student_enrolments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  series_id UUID NOT NULL REFERENCES test_series(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  price_paid_paise INT NOT NULL DEFAULT 0,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'EXPIRED', 'REVOKED')),
  UNIQUE(student_id, series_id)
);

CREATE TABLE IF NOT EXISTS reattempt_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  enrolment_id UUID NOT NULL REFERENCES student_enrolments(id) ON DELETE CASCADE,
  mock_test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  reviewed_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Extend test_attempts for student_id, series_id, practice retakes, and single active session
ALTER TABLE test_attempts
  ADD COLUMN IF NOT EXISTS student_id UUID REFERENCES student_profiles(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS series_id UUID REFERENCES test_series(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_practice BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS time_taken_sec INT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_attempt_per_student
  ON test_attempts(student_id)
  WHERE status = 'IN_PROGRESS' AND student_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_test_attempts_student_mock
  ON test_attempts(student_id, mock_test_id, status);

-- 8. Admin Audit Logs
CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id UUID NOT NULL,
  details_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Row-Level Security (RLS)
ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_series ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_series_mocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_enrolments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reattempt_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Public catalog read policies
CREATE POLICY "Public read published series" ON test_series
  FOR SELECT USING (is_published = TRUE);

CREATE POLICY "Public read series mocks" ON test_series_mocks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM test_series ts
      WHERE ts.id = test_series_mocks.series_id AND ts.is_published = TRUE
    )
  );

-- Student-owned data policies
CREATE POLICY "Students read own profile" ON student_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Students update own profile" ON student_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Students read own orders" ON orders
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students read own enrolments" ON student_enrolments
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students read own reattempt requests" ON reattempt_requests
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students create own reattempt requests" ON reattempt_requests
  FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students read own attempts" ON test_attempts
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students read own responses" ON attempt_responses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM test_attempts ta
      WHERE ta.id = attempt_responses.attempt_id AND ta.student_id = auth.uid()
    )
  );
