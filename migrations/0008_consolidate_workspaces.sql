-- Workspace content is a JSON document owned by the application, so it is stored once, as a document.
-- This replaces the tables that repeated parts of it. See "Database schema" in docs/architecture.md.
-- The old tables are only read here. A later migration drops them, once this release is verified.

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

-- Keep saved work. A snapshot with no owner row is not copied; it stays in the old table.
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

-- Keep the history. Event names and IDs match what writeWorkspace records, so a later save adds no duplicate.
INSERT INTO workspace_events (workspace_id, event_type, payload, created_at)
SELECT past.workspace_id, 'journey_step_changed', jsonb_build_object('step', past.step, 'completed', past.completed), past.event_at
FROM journey_events past
JOIN workspaces w ON w.id = past.workspace_id AND w.kind = 'advisor';

INSERT INTO workspace_events (workspace_id, event_type, payload, created_at)
SELECT past.workspace_id, past.event_type, past.payload, past.created_at
FROM dark_factory_events past
JOIN workspaces w ON w.id = past.workspace_id AND w.kind = 'factory';

INSERT INTO workspace_events (id, workspace_id, event_type, payload, created_at)
SELECT md5(run.workspace_id::text || ':recommendation_generated:' || md5(jsonb_build_array(
    coalesce(run.input_snapshot -> 'useCases', '[]'::jsonb), coalesce(run.input_snapshot ->> 'recommendationNarrative', ''))::text))::uuid,
  run.workspace_id, 'recommendation_generated', jsonb_build_object('snapshot', jsonb_build_object('advisor', run.input_snapshot)), run.created_at
FROM generation_runs run
JOIN workspaces w ON w.id = run.workspace_id AND w.kind = 'advisor'
ORDER BY run.created_at
ON CONFLICT (id) DO NOTHING;

INSERT INTO workspace_events (id, workspace_id, event_type, payload, created_at)
SELECT md5(run.workspace_id::text || ':charter_assessed:' || md5(run.output::text))::uuid,
  run.workspace_id, 'charter_assessed', jsonb_build_object('snapshot', run.input_snapshot), run.created_at
FROM dark_factory_jev_runs run
JOIN workspaces w ON w.id = run.workspace_id AND w.kind = 'factory'
WHERE run.stage = 'charter'
ORDER BY run.created_at
ON CONFLICT (id) DO NOTHING;
