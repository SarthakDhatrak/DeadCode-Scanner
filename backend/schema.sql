-- DeadCode Scanner — Supabase Schema
-- Run this in the Supabase SQL Editor: https://supabase.com/dashboard/project/voyrmhbektzpmlkuknlz/sql/new

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  github_id BIGINT UNIQUE NOT NULL,
  username TEXT NOT NULL,
  avatar_url TEXT,
  access_token TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scans table
CREATE TABLE IF NOT EXISTS scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  repo_owner TEXT NOT NULL,
  repo_name TEXT NOT NULL,
  repo_url TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  overall_score INTEGER,
  letter_grade TEXT,
  security_score INTEGER,
  dead_code_score INTEGER,
  architecture_score INTEGER,
  tech_debt_score INTEGER,
  ai_summary TEXT,
  ai_verdict TEXT,
  findings JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Enable RLS but allow all operations via anon key for now
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE scans ENABLE ROW LEVEL SECURITY;

-- Policy: Allow all operations (MVP - restrict later for production)
CREATE POLICY "Allow all on users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on scans" ON scans FOR ALL USING (true) WITH CHECK (true);
