CREATE TYPE "public"."adr_status" AS ENUM('Decided', 'Proposed', 'Open');--> statement-breakpoint
CREATE TYPE "public"."generation_status" AS ENUM('pending', 'running', 'succeeded', 'failed', 'fallback');--> statement-breakpoint
CREATE TYPE "public"."journey_mode" AS ENUM('guided', 'workspace');--> statement-breakpoint
CREATE TYPE "public"."priority_rating" AS ENUM('Low', 'Medium', 'High');--> statement-breakpoint
CREATE TYPE "public"."use_case_kind" AS ENUM('cost', 'revenue');--> statement-breakpoint
CREATE TYPE "public"."workspace_status" AS ENUM('active', 'archived');--> statement-breakpoint
CREATE TABLE "adr_decisions" (
	"workspace_id" uuid NOT NULL,
	"adr_number" varchar(16) NOT NULL,
	"option_index" integer NOT NULL,
	"status" "adr_status" DEFAULT 'Decided' NOT NULL,
	"rationale" text,
	"decision_snapshot" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "adr_decisions_workspace_id_adr_number_pk" PRIMARY KEY("workspace_id","adr_number")
);
--> statement-breakpoint
CREATE TABLE "advisor_workspaces" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"owner_user_id" uuid NOT NULL,
	"name" varchar(200) DEFAULT 'Agentic AI business case' NOT NULL,
	"status" "workspace_status" DEFAULT 'active' NOT NULL,
	"catalog_version" varchar(40) DEFAULT '1' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "architecture_selections" (
	"workspace_id" uuid NOT NULL,
	"layer_number" varchar(8) NOT NULL,
	"option_id" varchar(160) NOT NULL,
	"option_snapshot" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "architecture_selections_workspace_id_layer_number_option_id_pk" PRIMARY KEY("workspace_id","layer_number","option_id")
);
--> statement-breakpoint
CREATE TABLE "capability_assessments" (
	"workspace_id" uuid NOT NULL,
	"layer_number" varchar(8) NOT NULL,
	"maturity_level" integer NOT NULL,
	"notes" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "capability_assessments_workspace_id_layer_number_pk" PRIMARY KEY("workspace_id","layer_number")
);
--> statement-breakpoint
CREATE TABLE "generation_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"status" "generation_status" DEFAULT 'pending' NOT NULL,
	"provider" varchar(80),
	"model_id" varchar(200),
	"input_snapshot" jsonb NOT NULL,
	"narrative" text,
	"decision_trace" jsonb,
	"memory_insights" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"error" text,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "journey_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid,
	"user_id" uuid,
	"step" integer NOT NULL,
	"step_label" varchar(160) NOT NULL,
	"completed" boolean DEFAULT false NOT NULL,
	"event_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "memory_decisions" (
	"workspace_id" uuid NOT NULL,
	"memory_type" varchar(32) NOT NULL,
	"option_index" integer NOT NULL,
	"management_option_id" varchar(160),
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "memory_decisions_workspace_id_memory_type_pk" PRIMARY KEY("workspace_id","memory_type")
);
--> statement-breakpoint
CREATE TABLE "organization_members" (
	"organization_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" varchar(32) DEFAULT 'member' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "organization_members_organization_id_user_id_pk" PRIMARY KEY("organization_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(200) NOT NULL,
	"industry" varchar(120),
	"description" text,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tech_stack_decisions" (
	"workspace_id" uuid NOT NULL,
	"layer_number" varchar(8) NOT NULL,
	"option_index" integer NOT NULL,
	"option_snapshot" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tech_stack_decisions_workspace_id_layer_number_pk" PRIMARY KEY("workspace_id","layer_number")
);
--> statement-breakpoint
CREATE TABLE "use_case_research_sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"use_case_id" uuid NOT NULL,
	"title" varchar(500) NOT NULL,
	"publisher" varchar(240),
	"published" varchar(100),
	"url" text NOT NULL,
	"outlook" text,
	"decision_rule" text,
	"requirements" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "use_cases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"generation_run_id" uuid,
	"sort_order" integer NOT NULL,
	"included_in_plan" boolean DEFAULT true NOT NULL,
	"department" varchar(100) NOT NULL,
	"value_area" varchar(80) NOT NULL,
	"title" varchar(160) NOT NULL,
	"headline" varchar(32) NOT NULL,
	"kind" "use_case_kind" NOT NULL,
	"ftes_share" double precision,
	"capacity_gain" double precision,
	"revenue_share" double precision,
	"revenue_lift" double precision,
	"investment_base" double precision NOT NULL,
	"metric_label" varchar(240) NOT NULL,
	"problem" text NOT NULL,
	"signal" text NOT NULL,
	"opportunity" text NOT NULL,
	"steps" jsonb NOT NULL,
	"business_value" "priority_rating" NOT NULL,
	"speed" "priority_rating" NOT NULL,
	"feasibility" "priority_rating" NOT NULL,
	"discovery" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"auth_subject" varchar(255) NOT NULL,
	"email" varchar(320),
	"display_name" varchar(200),
	"profile" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workspace_settings" (
	"workspace_id" uuid PRIMARY KEY NOT NULL,
	"organization_context" text DEFAULT '' NOT NULL,
	"scope" varchar(40) DEFAULT 'Whole organization' NOT NULL,
	"currency" varchar(3) DEFAULT '$' NOT NULL,
	"revenue_millions" double precision DEFAULT 500 NOT NULL,
	"ftes" integer DEFAULT 200 NOT NULL,
	"loaded_cost_thousands" double precision DEFAULT 95 NOT NULL,
	"adoption_percent" integer DEFAULT 6 NOT NULL,
	"ambition" varchar(20) DEFAULT 'Balanced' NOT NULL,
	"confidence" varchar(20) DEFAULT 'Expected' NOT NULL,
	"desired_use_case_count" integer DEFAULT 6 NOT NULL,
	"desired_automations" text DEFAULT '' NOT NULL,
	"priority_outcomes" text DEFAULT '' NOT NULL,
	"constraints" text DEFAULT '' NOT NULL,
	"active_tab" varchar(32) DEFAULT 'case' NOT NULL,
	"selected_item_index" integer DEFAULT 0 NOT NULL,
	"journey_mode" "journey_mode" DEFAULT 'guided' NOT NULL,
	"journey_step" integer DEFAULT 1 NOT NULL,
	"journey_completed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "adr_decisions" ADD CONSTRAINT "adr_decisions_workspace_id_advisor_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."advisor_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "advisor_workspaces" ADD CONSTRAINT "advisor_workspaces_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "advisor_workspaces" ADD CONSTRAINT "advisor_workspaces_owner_user_id_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "architecture_selections" ADD CONSTRAINT "architecture_selections_workspace_id_advisor_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."advisor_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "capability_assessments" ADD CONSTRAINT "capability_assessments_workspace_id_advisor_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."advisor_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generation_runs" ADD CONSTRAINT "generation_runs_workspace_id_advisor_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."advisor_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journey_events" ADD CONSTRAINT "journey_events_workspace_id_advisor_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."advisor_workspaces"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journey_events" ADD CONSTRAINT "journey_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memory_decisions" ADD CONSTRAINT "memory_decisions_workspace_id_advisor_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."advisor_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_members" ADD CONSTRAINT "organization_members_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_members" ADD CONSTRAINT "organization_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tech_stack_decisions" ADD CONSTRAINT "tech_stack_decisions_workspace_id_advisor_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."advisor_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "use_case_research_sources" ADD CONSTRAINT "use_case_research_sources_use_case_id_use_cases_id_fk" FOREIGN KEY ("use_case_id") REFERENCES "public"."use_cases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "use_cases" ADD CONSTRAINT "use_cases_workspace_id_advisor_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."advisor_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "use_cases" ADD CONSTRAINT "use_cases_generation_run_id_generation_runs_id_fk" FOREIGN KEY ("generation_run_id") REFERENCES "public"."generation_runs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workspace_settings" ADD CONSTRAINT "workspace_settings_workspace_id_advisor_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."advisor_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "advisor_workspaces_organization_idx" ON "advisor_workspaces" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "advisor_workspaces_owner_idx" ON "advisor_workspaces" USING btree ("owner_user_id");--> statement-breakpoint
CREATE INDEX "generation_runs_workspace_created_idx" ON "generation_runs" USING btree ("workspace_id","created_at");--> statement-breakpoint
CREATE INDEX "journey_events_workspace_event_idx" ON "journey_events" USING btree ("workspace_id","event_at");--> statement-breakpoint
CREATE INDEX "journey_events_user_event_idx" ON "journey_events" USING btree ("user_id","event_at");--> statement-breakpoint
CREATE INDEX "organizations_created_by_user_idx" ON "organizations" USING btree ("created_by_user_id");--> statement-breakpoint
CREATE INDEX "use_case_research_sources_use_case_idx" ON "use_case_research_sources" USING btree ("use_case_id");--> statement-breakpoint
CREATE UNIQUE INDEX "use_cases_workspace_sort_order_unique" ON "use_cases" USING btree ("workspace_id","sort_order");--> statement-breakpoint
CREATE INDEX "use_cases_generation_run_idx" ON "use_cases" USING btree ("generation_run_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_auth_subject_unique" ON "users" USING btree ("auth_subject");