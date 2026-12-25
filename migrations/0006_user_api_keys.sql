-- Opt-in, encrypted API keys. Holds ciphertext only; the encryption key stays in the server environment.
-- No foreign key to users: that row is created only when a workspace is first saved. Account deletion clears this table.
CREATE TABLE IF NOT EXISTS user_api_keys (
  user_id uuid NOT NULL,
  connection varchar(20) NOT NULL,
  ciphertext text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, connection)
);
