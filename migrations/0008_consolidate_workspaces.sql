-- Workspace content is a JSON document owned by the application, so it is stored once, as a document.
-- This replaces the tables that repeated parts of it. See "Database schema" in docs/architecture.md.

CREATE TABLE workspaces (
  -- Derived by the server from the account, kind and browser workspace label.
  id uuid PRIMARY KEY,
  owner_user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('advisor', 'factory')),
  snapshot jsonb NOT NULL CHECK (jsonb_typeof(snapshot) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX workspaces_owner_idx ON workspaces (owner_user_id);

-- One chat document per workspace. A chat can be saved before its workspace, so there is no foreign key to workspaces.
CREATE TABLE workspace_conversations (
  workspace_id uuid PRIMARY KEY,
  owner_user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('advisor', 'factory')),
  history jsonb NOT NULL CHECK (jsonb_typeof(history) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX workspace_conversations_owner_idx ON workspace_conversations (owner_user_id);

-- Append-only history that the current snapshot cannot show: AI runs and journey steps.
CREATE TABLE workspace_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces (id) ON DELETE CASCADE,
  -- Free text, so that a new kind of event needs no migration.
  event_type text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX workspace_events_latest_idx ON workspace_events (workspace_id, event_type, created_at DESC);

-- Keep saved work. Rows without a known owner cannot be reached by any account and are left behind.
INSERT INTO workspaces (id, owner_user_id, kind, snapshot, created_at, updated_at)
SELECT saved.id, owned.owner_user_id, saved.kind, saved.snapshot, owned.created_at, saved.updated_at
FROM advisor_workspace_snapshots saved
JOIN (
  SELECT id, 'advisor' AS kind, owner_user_id, created_at FROM advisor_workspaces
  UNION ALL
  SELECT id, 'factory', owner_user_id, created_at FROM dark_factory_workspaces
) owned ON owned.id = saved.id AND owned.kind = saved.kind
WHERE jsonb_typeof(saved.snapshot) = 'object';

INSERT INTO workspace_conversations (workspace_id, owner_user_id, kind, history, created_at, updated_at)
SELECT DISTINCT ON (saved.workspace_id) saved.workspace_id, thread.owner_user_id, saved.kind, saved.history, thread.created_at, saved.updated_at
FROM advisor_conversation_histories saved
JOIN advisor_chat_threads thread ON split_part(thread.id, ':', 1) = saved.workspace_id::text AND thread.experience = saved.kind
WHERE jsonb_typeof(saved.history) = 'object'
ORDER BY saved.workspace_id, thread.created_at;

-- No CASCADE: an unexpected dependent object should stop the migration rather than disappear.
DROP TABLE
  adr_decisions, architecture_selections, capability_assessments, memory_decisions, tech_stack_decisions,
  use_case_research_sources, use_cases, generation_runs, journey_events, workspace_settings,
  advisor_workspaces, organization_members, organizations,
  advisor_chat_turns, advisor_chat_threads,
  dark_factory_events, dark_factory_jev_runs, dark_factory_workspaces,
  advisor_workspace_snapshots, advisor_conversation_histories;
DROP TYPE adr_status, generation_status, journey_mode, priority_rating, use_case_kind, workspace_status;
