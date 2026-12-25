ALTER TABLE "workspace_settings" ADD COLUMN "snapshot" jsonb DEFAULT '{}'::jsonb NOT NULL;
