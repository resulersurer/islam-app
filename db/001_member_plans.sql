CREATE SCHEMA IF NOT EXISTS niyet;

CREATE TABLE IF NOT EXISTS niyet.member_plans (
  user_id text PRIMARY KEY,
  revision integer NOT NULL CHECK (revision > 0),
  plan jsonb NOT NULL CHECK (jsonb_typeof(plan) = 'object'),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS niyet.saved_mutations (
  user_id text NOT NULL REFERENCES niyet.member_plans(user_id) ON DELETE CASCADE,
  mutation_id uuid NOT NULL,
  PRIMARY KEY (user_id, mutation_id)
);

REVOKE ALL ON SCHEMA niyet FROM PUBLIC;
REVOKE ALL ON TABLE niyet.member_plans FROM PUBLIC;
REVOKE ALL ON TABLE niyet.saved_mutations FROM PUBLIC;
