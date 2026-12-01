CREATE TYPE "public"."status_combinacao" AS ENUM('VALIDADO_EM_COZINHA', 'REFERENCIADO', 'NAO_VERIFICADO');--> statement-breakpoint
CREATE TYPE "public"."tipo_combinacao" AS ENUM('QUIMICA', 'CONTRASTE', 'TRADICAO');--> statement-breakpoint
CREATE TYPE "public"."tipo_fonte" AS ENUM('ARTIGO_CIENTIFICO', 'BANCO_DE_DADOS', 'LIVRO', 'PRATICA_PROPRIA', 'OUTRO');--> statement-breakpoint
CREATE TYPE "public"."uso_comercial" AS ENUM('SIM', 'NAO', 'INCERTO');--> statement-breakpoint
CREATE TABLE "combinacoes" (
	"id" serial PRIMARY KEY NOT NULL,
	"ingrediente_a_id" integer NOT NULL,
	"ingrediente_b_id" integer NOT NULL,
	"tipo" "tipo_combinacao" NOT NULL,
	"intensidade" smallint NOT NULL,
	"explicacao" text NOT NULL,
	"status" "status_combinacao" DEFAULT 'NAO_VERIFICADO' NOT NULL,
	"fonte_id" integer NOT NULL,
	"exemplo" boolean DEFAULT false NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "combinacoes_a_menor_que_b" CHECK ("combinacoes"."ingrediente_a_id" < "combinacoes"."ingrediente_b_id"),
	CONSTRAINT "combinacoes_intensidade_1_a_3" CHECK ("combinacoes"."intensidade" between 1 and 3),
	CONSTRAINT "combinacoes_explicacao_preenchida" CHECK (length(trim("combinacoes"."explicacao")) > 0)
);
--> statement-breakpoint
CREATE TABLE "fontes" (
	"id" serial PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"url" text,
	"tipo" "tipo_fonte" NOT NULL,
	"licenca" text NOT NULL,
	"uso_comercial" "uso_comercial" DEFAULT 'INCERTO' NOT NULL,
	"acessado_em" date,
	"observacoes" text,
	"exemplo" boolean DEFAULT false NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fontes_nome_preenchido" CHECK (length(trim("fontes"."nome")) > 0),
	CONSTRAINT "fontes_licenca_preenchida" CHECK (length(trim("fontes"."licenca")) > 0)
);
--> statement-breakpoint
CREATE TABLE "ingredientes" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"nome" text NOT NULL,
	"nome_normalizado" text NOT NULL,
	"nome_ingles" text,
	"categoria" text NOT NULL,
	"descricao" text,
	"origem" text,
	"exemplo" boolean DEFAULT false NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ingredientes_slug_unique" UNIQUE("slug"),
	CONSTRAINT "ingredientes_nome_preenchido" CHECK (length(trim("ingredientes"."nome")) > 0)
);
--> statement-breakpoint
CREATE TABLE "sinonimos" (
	"id" serial PRIMARY KEY NOT NULL,
	"ingrediente_id" integer NOT NULL,
	"nome" text NOT NULL,
	"nome_normalizado" text NOT NULL,
	"regiao" text
);
--> statement-breakpoint
ALTER TABLE "combinacoes" ADD CONSTRAINT "combinacoes_ingrediente_a_id_ingredientes_id_fk" FOREIGN KEY ("ingrediente_a_id") REFERENCES "public"."ingredientes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "combinacoes" ADD CONSTRAINT "combinacoes_ingrediente_b_id_ingredientes_id_fk" FOREIGN KEY ("ingrediente_b_id") REFERENCES "public"."ingredientes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "combinacoes" ADD CONSTRAINT "combinacoes_fonte_id_fontes_id_fk" FOREIGN KEY ("fonte_id") REFERENCES "public"."fontes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sinonimos" ADD CONSTRAINT "sinonimos_ingrediente_id_ingredientes_id_fk" FOREIGN KEY ("ingrediente_id") REFERENCES "public"."ingredientes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "combinacoes_par_tipo_unico" ON "combinacoes" USING btree ("ingrediente_a_id","ingrediente_b_id","tipo");--> statement-breakpoint
CREATE INDEX "combinacoes_ingrediente_b" ON "combinacoes" USING btree ("ingrediente_b_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ingredientes_nome_normalizado_unico" ON "ingredientes" USING btree ("nome_normalizado");--> statement-breakpoint
CREATE UNIQUE INDEX "sinonimos_nome_normalizado_unico" ON "sinonimos" USING btree ("nome_normalizado");--> statement-breakpoint
CREATE INDEX "sinonimos_ingrediente" ON "sinonimos" USING btree ("ingrediente_id");