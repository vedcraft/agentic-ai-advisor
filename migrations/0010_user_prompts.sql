-- Prompts a user has changed. No row means the system default in src/services/prompts.ts, so new users always start from the defaults.
-- No foreign key to users: that row is created only when a workspace is first saved. Account deletion clears this table.
CREATE TABLE IF NOT EXISTS user_prompts (
  user_id uuid NOT NULL,
  prompt_id varchar(40) NOT NULL,
  template text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, prompt_id)
);
