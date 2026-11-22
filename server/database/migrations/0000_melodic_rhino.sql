CREATE TYPE "public"."game_platform" AS ENUM('steam', 'roblox');--> statement-breakpoint
CREATE TYPE "public"."metadata_source" AS ENUM('steam', 'roblox', 'igdb', 'manual');--> statement-breakpoint
CREATE TABLE "game_tags" (
	"game_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL,
	CONSTRAINT "game_tags_game_id_tag_id_pk" PRIMARY KEY("game_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "games" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"platform" "game_platform" NOT NULL,
	"external_id" varchar(64) NOT NULL,
	"title" varchar(180) NOT NULL,
	"cover_image_url" text NOT NULL,
	"source_url" text NOT NULL,
	"description" text,
	"metadata_source" "metadata_source" NOT NULL,
	"igdb_id" varchar(64),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tags" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(40) NOT NULL,
	"normalized_name" varchar(40) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "game_tags" ADD CONSTRAINT "game_tags_game_id_games_id_fk" FOREIGN KEY ("game_id") REFERENCES "public"."games"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_tags" ADD CONSTRAINT "game_tags_tag_id_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "games_platform_external_id_unique" ON "games" USING btree ("platform","external_id");--> statement-breakpoint
CREATE INDEX "games_platform_created_at_idx" ON "games" USING btree ("platform","created_at");--> statement-breakpoint
CREATE INDEX "games_title_idx" ON "games" USING btree ("title");--> statement-breakpoint
CREATE UNIQUE INDEX "tags_normalized_name_unique" ON "tags" USING btree ("normalized_name");