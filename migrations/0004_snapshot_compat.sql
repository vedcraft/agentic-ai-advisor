CREATE TABLE IF NOT EXISTS advisor_workspace_snapshots (id uuid PRIMARY KEY, kind text NOT NULL, snapshot jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS advisor_conversation_histories (workspace_id uuid NOT NULL, kind text NOT NULL, history jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (workspace_id, kind));
