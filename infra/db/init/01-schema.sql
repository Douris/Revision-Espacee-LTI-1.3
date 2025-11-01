-- Schema initial conforme à la spec §3.5
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255),
  lti_issuer VARCHAR(255),
  lti_client_id VARCHAR(255),
  lti_key_set_url TEXT,
  data_region VARCHAR(50),
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE(lti_client_id)
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  lti_user_id VARCHAR(255),
  email VARCHAR(255),
  name VARCHAR(255),
  role VARCHAR(50),
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE(org_id, lti_user_id)
);

CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  lti_course_id VARCHAR(255),
  title VARCHAR(255),
  description TEXT,
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE(org_id, lti_course_id)
);

CREATE TABLE IF NOT EXISTS modules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  title VARCHAR(255),
  description TEXT,
  competencies TEXT,
  difficulty_level INT,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_id UUID REFERENCES modules(id) ON DELETE CASCADE,
  question_text TEXT,
  question_type VARCHAR(50),
  options JSONB,
  correct_answer VARCHAR(255),
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_question_state (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  ease_factor FLOAT DEFAULT 2.5,
  interval INT DEFAULT 1,
  repetition_count INT DEFAULT 0,
  last_review TIMESTAMP,
  next_review TIMESTAMP,
  updated_at TIMESTAMP DEFAULT now(),
  UNIQUE(user_id, question_id)
);

CREATE TABLE IF NOT EXISTS answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  quality_rating INT,
  time_spent INT,
  answered_at TIMESTAMP DEFAULT now(),
  xapi_event_id VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS review_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  module_id UUID REFERENCES modules(id) ON DELETE CASCADE,
  started_at TIMESTAMP DEFAULT now(),
  ended_at TIMESTAMP,
  questions_count INT,
  correct_count INT,
  score FLOAT
);

CREATE TABLE IF NOT EXISTS module_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_id UUID REFERENCES modules(id) ON DELETE CASCADE,
  min_mastery_threshold FLOAT DEFAULT 0.8,
  recert_interval_days INT DEFAULT 90,
  initial_ease_factor FLOAT DEFAULT 2.5
);

CREATE INDEX IF NOT EXISTS idx_uqs_next_review ON user_question_state (user_id, next_review);
CREATE INDEX IF NOT EXISTS idx_answers_user_time ON answers (user_id, answered_at);
