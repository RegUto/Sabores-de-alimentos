ALTER TABLE "ingredientes" ADD COLUMN "fonte_id" integer;--> statement-breakpoint
ALTER TABLE "ingredientes" ADD COLUMN "referencia" text;--> statement-breakpoint
ALTER TABLE "ingredientes" ADD CONSTRAINT "ingredientes_fonte_id_fontes_id_fk" FOREIGN KEY ("fonte_id") REFERENCES "public"."fontes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ingredientes_fonte" ON "ingredientes" USING btree ("fonte_id");