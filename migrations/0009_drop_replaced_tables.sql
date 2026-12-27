-- Drop the tables and types replaced by 0008, which copied their data into the workspace tables.
-- This cannot be undone.

-- No CASCADE: an unexpected dependent object should stop the migration rather than disappear.
DROP TABLE
  adr_decisions, architecture_selections, capability_assessments, memory_decisions, tech_stack_decisions,
  use_case_research_sources, use_cases, generation_runs, journey_events, workspace_settings,
  advisor_workspaces, organization_members, organizations,
  advisor_chat_turns, advisor_chat_threads,
  dark_factory_events, dark_factory_jev_runs, dark_factory_workspaces,
  advisor_workspace_snapshots, advisor_conversation_histories;
DROP TYPE adr_status, generation_status, journey_mode, priority_rating, use_case_kind, workspace_status;
