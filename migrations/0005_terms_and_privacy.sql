-- No foreign keys to users: these rows must outlive account data deletion.
CREATE TABLE IF NOT EXISTS terms_acceptances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  email varchar(320),
  terms_version varchar(40) NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS terms_acceptances_active_unique ON terms_acceptances (user_id, terms_version) WHERE revoked_at IS NULL;
CREATE TABLE IF NOT EXISTS data_deletion_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  completed boolean NOT NULL,
  requested_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS user_memory_scopes (
  user_id uuid NOT NULL,
  memory_user_id varchar(64) NOT NULL,
  -- 'server' for the deployment's Mem0 key, otherwise a fingerprint of the user's own key.
  key_id varchar(64) NOT NULL,
  PRIMARY KEY (user_id, memory_user_id, key_id)
);
