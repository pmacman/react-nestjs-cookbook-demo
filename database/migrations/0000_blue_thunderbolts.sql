CREATE TABLE "cuisine" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "cuisine_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	CONSTRAINT "cuisine_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "difficulty" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "difficulty_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	CONSTRAINT "difficulty_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "meal_type" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "meal_type_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	CONSTRAINT "meal_type_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "media_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"data" "bytea" NOT NULL,
	"file_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"width" integer,
	"height" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_media_size_bytes" CHECK ("media"."size_bytes" > 0),
	CONSTRAINT "chk_media_data_length" CHECK ("media"."size_bytes" = octet_length("media"."data")),
	CONSTRAINT "chk_media_width" CHECK ("media"."width" > 0),
	CONSTRAINT "chk_media_height" CHECK ("media"."height" > 0)
);
--> statement-breakpoint
CREATE TABLE "recipe" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "recipe_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	"ingredients" text[] NOT NULL,
	"instructions" text[] NOT NULL,
	"prep_time_minutes" integer NOT NULL,
	"cook_time_minutes" integer NOT NULL,
	"servings" integer NOT NULL,
	"difficulty_id" integer NOT NULL,
	"cuisine_id" integer NOT NULL,
	"calories_per_serving" integer NOT NULL,
	"image_id" integer,
	"rating" numeric(2, 1),
	"review_count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "chk_recipes_rating" CHECK ("recipe"."rating" BETWEEN 0 AND 5),
	CONSTRAINT "chk_recipes_servings" CHECK ("recipe"."servings" > 0),
	CONSTRAINT "chk_recipes_prep_time" CHECK ("recipe"."prep_time_minutes" >= 0),
	CONSTRAINT "chk_recipes_cook_time" CHECK ("recipe"."cook_time_minutes" >= 0),
	CONSTRAINT "chk_recipes_calories" CHECK ("recipe"."calories_per_serving" >= 0),
	CONSTRAINT "chk_recipes_review_count" CHECK ("recipe"."review_count" >= 0)
);
--> statement-breakpoint
CREATE TABLE "recipe_meal_type" (
	"recipe_id" integer NOT NULL,
	"meal_type_id" integer NOT NULL,
	CONSTRAINT "recipe_meal_type_recipe_id_meal_type_id_pk" PRIMARY KEY("recipe_id","meal_type_id")
);
--> statement-breakpoint
CREATE TABLE "recipe_tag" (
	"recipe_id" integer NOT NULL,
	"tag_id" integer NOT NULL,
	CONSTRAINT "recipe_tag_recipe_id_tag_id_pk" PRIMARY KEY("recipe_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "tags" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tags_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	CONSTRAINT "tags_name_unique" UNIQUE("name")
);
--> statement-breakpoint
ALTER TABLE "recipe" ADD CONSTRAINT "recipe_difficulty_id_difficulty_id_fk" FOREIGN KEY ("difficulty_id") REFERENCES "public"."difficulty"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipe" ADD CONSTRAINT "recipe_cuisine_id_cuisine_id_fk" FOREIGN KEY ("cuisine_id") REFERENCES "public"."cuisine"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipe" ADD CONSTRAINT "recipe_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipe_meal_type" ADD CONSTRAINT "recipe_meal_type_recipe_id_recipe_id_fk" FOREIGN KEY ("recipe_id") REFERENCES "public"."recipe"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipe_meal_type" ADD CONSTRAINT "recipe_meal_type_meal_type_id_meal_type_id_fk" FOREIGN KEY ("meal_type_id") REFERENCES "public"."meal_type"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipe_tag" ADD CONSTRAINT "recipe_tag_recipe_id_recipe_id_fk" FOREIGN KEY ("recipe_id") REFERENCES "public"."recipe"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipe_tag" ADD CONSTRAINT "recipe_tag_tag_id_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_recipes_difficulty_id" ON "recipe" USING btree ("difficulty_id");--> statement-breakpoint
CREATE INDEX "idx_recipes_cuisine_id" ON "recipe" USING btree ("cuisine_id");--> statement-breakpoint
CREATE INDEX "idx_recipes_image_id" ON "recipe" USING btree ("image_id");--> statement-breakpoint
CREATE INDEX "idx_recipe_meal_types_meal_type_id" ON "recipe_meal_type" USING btree ("meal_type_id");--> statement-breakpoint
CREATE INDEX "idx_recipe_tags_tag_id" ON "recipe_tag" USING btree ("tag_id");