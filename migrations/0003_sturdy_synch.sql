ALTER TABLE "advisor_chat_threads" ADD COLUMN "experience" varchar(40) DEFAULT 'advisor' NOT NULL;
--> statement-breakpoint
CREATE TABLE "dark_factory_workspaces" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_user_id" uuid NOT NULL,
	"organization_name" varchar(200) DEFAULT 'Your Enterprise' NOT NULL,
	"name" varchar(200) DEFAULT 'Enterprise Dark Factory' NOT NULL,
	"status" "workspace_status" DEFAULT 'active' NOT NULL,
	"current_step" integer DEFAULT 1 NOT NULL,
	"snapshot" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dark_factory_jev_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"stage" varchar(80) NOT NULL,
	"model_id" varchar(200),
	"input_snapshot" jsonb NOT NULL,
	"output" jsonb NOT NULL,
	"trace" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dark_factory_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"event_type" varchar(80) NOT NULL,
	"payload" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "dark_factory_workspaces" ADD CONSTRAINT "dark_factory_workspaces_owner_user_id_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "dark_factory_jev_runs" ADD CONSTRAINT "dark_factory_jev_runs_workspace_id_dark_factory_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."dark_factory_workspaces"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "dark_factory_events" ADD CONSTRAINT "dark_factory_events_workspace_id_dark_factory_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."dark_factory_workspaces"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "dark_factory_events" ADD CONSTRAINT "dark_factory_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "dark_factory_workspaces_owner_updated_idx" ON "dark_factory_workspaces" USING btree ("owner_user_id","updated_at");
--> statement-breakpoint
CREATE INDEX "dark_factory_jev_runs_workspace_created_idx" ON "dark_factory_jev_runs" USING btree ("workspace_id","created_at");
--> statement-breakpoint
CREATE INDEX "dark_factory_events_workspace_created_idx" ON "dark_factory_events" USING btree ("workspace_id","created_at");
