CREATE TABLE "instruments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" text NOT NULL,
	"name" varchar(100) NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tablatures" ADD COLUMN "instrument_id" uuid;--> statement-breakpoint
ALTER TABLE "tablatures" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "tunings" ADD COLUMN "instrument_id" uuid;--> statement-breakpoint
ALTER TABLE "tunings" ADD COLUMN "notes" varchar(255);--> statement-breakpoint
ALTER TABLE "tunings" ADD COLUMN "is_default" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "tunings" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
CREATE INDEX "instruments_user_id_idx" ON "instruments" ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "instruments_user_name_unique" ON "instruments" ("user_id",lower("name"));--> statement-breakpoint
CREATE UNIQUE INDEX "instruments_one_default_per_user" ON "instruments" ("user_id") WHERE "is_default" = true;--> statement-breakpoint
CREATE INDEX "tablatures_user_id_idx" ON "tablatures" ("user_id");--> statement-breakpoint
CREATE INDEX "tablatures_instrument_id_idx" ON "tablatures" ("instrument_id");--> statement-breakpoint
CREATE INDEX "tablatures_tuning_id_idx" ON "tablatures" ("tuning_id");--> statement-breakpoint
CREATE INDEX "tunings_user_id_idx" ON "tunings" ("user_id");--> statement-breakpoint
CREATE INDEX "tunings_instrument_id_idx" ON "tunings" ("instrument_id");--> statement-breakpoint
CREATE UNIQUE INDEX "tunings_instrument_name_unique" ON "tunings" ("instrument_id",lower("name"));--> statement-breakpoint
CREATE UNIQUE INDEX "tunings_one_default_per_instrument" ON "tunings" ("instrument_id") WHERE "is_default" = true;--> statement-breakpoint
ALTER TABLE "instruments" ADD CONSTRAINT "instruments_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tablatures" ADD CONSTRAINT "tablatures_instrument_id_instruments_id_fkey" FOREIGN KEY ("instrument_id") REFERENCES "instruments"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "tablatures" ADD CONSTRAINT "tablatures_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tunings" ADD CONSTRAINT "tunings_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tunings" ADD CONSTRAINT "tunings_instrument_id_instruments_id_fkey" FOREIGN KEY ("instrument_id") REFERENCES "instruments"("id") ON DELETE CASCADE;