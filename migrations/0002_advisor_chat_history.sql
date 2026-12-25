CREATE TABLE "advisor_chat_threads" (
  "id" varchar(200) PRIMARY KEY NOT NULL,
  "owner_user_id" uuid NOT NULL,
  "title" varchar(200),
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "advisor_chat_turns" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "thread_id" varchar(200) NOT NULL,
  "client_turn_id" varchar(300) NOT NULL,
  "question" text NOT NULL,
  "answer" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "advisor_chat_threads" ADD CONSTRAINT "advisor_chat_threads_owner_user_id_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "advisor_chat_turns" ADD CONSTRAINT "advisor_chat_turns_thread_id_advisor_chat_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."advisor_chat_threads"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "advisor_chat_threads_owner_updated_idx" ON "advisor_chat_threads" USING btree ("owner_user_id","updated_at");
--> statement-breakpoint
CREATE UNIQUE INDEX "advisor_chat_turns_thread_client_turn_unique" ON "advisor_chat_turns" USING btree ("thread_id","client_turn_id");
--> statement-breakpoint
CREATE INDEX "advisor_chat_turns_thread_created_idx" ON "advisor_chat_turns" USING btree ("thread_id","created_at");
