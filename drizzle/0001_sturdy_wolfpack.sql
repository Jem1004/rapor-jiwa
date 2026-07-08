CREATE TABLE "elemen_kustom" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kode" text NOT NULL,
	"label" text NOT NULL,
	"deskripsi" text,
	"pemandu_positif" text,
	"pemandu_dukungan" text,
	"dibuat_oleh" uuid NOT NULL,
	"aktif" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "elemen_kustom_kode_unique" UNIQUE("kode")
);
--> statement-breakpoint
ALTER TABLE "elemen_kustom" ADD CONSTRAINT "elemen_kustom_dibuat_oleh_users_id_fk" FOREIGN KEY ("dibuat_oleh") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;