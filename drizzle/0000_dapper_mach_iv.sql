CREATE TABLE "kelas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tahun_ajaran_id" uuid NOT NULL,
	"nama" text NOT NULL,
	"wali_kelas_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "kelas_tahun_nama_unik" UNIQUE("tahun_ajaran_id","nama")
);
--> statement-breakpoint
CREATE TABLE "pengaturan_sekolah" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"nama_sekolah" text DEFAULT '' NOT NULL,
	"alamat" text,
	"nama_kepsek" text,
	"nip_kepsek" text,
	"logo_url" text,
	"kota" text
);
--> statement-breakpoint
CREATE TABLE "rapor_jiwa" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"siswa_id" uuid NOT NULL,
	"bulan" integer NOT NULL,
	"tahun" integer NOT NULL,
	"momen_spesifik" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"ditulis_oleh" uuid NOT NULL,
	"finalized_at" timestamp with time zone,
	"printed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rapor_siswa_bulan_tahun_unik" UNIQUE("siswa_id","bulan","tahun")
);
--> statement-breakpoint
CREATE TABLE "rapor_jiwa_item" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"rapor_jiwa_id" uuid NOT NULL,
	"elemen" text NOT NULL,
	"teks_positif" text NOT NULL,
	"teks_dukungan" text,
	"urutan" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "rapor_item_elemen_unik" UNIQUE("rapor_jiwa_id","elemen")
);
--> statement-breakpoint
CREATE TABLE "siswa" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kelas_id" uuid NOT NULL,
	"nama" text NOT NULL,
	"nisn" text,
	"jenis_kelamin" text,
	"aktif" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tahun_ajaran" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nama" text NOT NULL,
	"aktif" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nama" text NOT NULL,
	"username" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" text NOT NULL,
	"aktif" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_tahun_ajaran_id_tahun_ajaran_id_fk" FOREIGN KEY ("tahun_ajaran_id") REFERENCES "public"."tahun_ajaran"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_wali_kelas_id_users_id_fk" FOREIGN KEY ("wali_kelas_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rapor_jiwa" ADD CONSTRAINT "rapor_jiwa_siswa_id_siswa_id_fk" FOREIGN KEY ("siswa_id") REFERENCES "public"."siswa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rapor_jiwa" ADD CONSTRAINT "rapor_jiwa_ditulis_oleh_users_id_fk" FOREIGN KEY ("ditulis_oleh") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rapor_jiwa_item" ADD CONSTRAINT "rapor_jiwa_item_rapor_jiwa_id_rapor_jiwa_id_fk" FOREIGN KEY ("rapor_jiwa_id") REFERENCES "public"."rapor_jiwa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "siswa" ADD CONSTRAINT "siswa_kelas_id_kelas_id_fk" FOREIGN KEY ("kelas_id") REFERENCES "public"."kelas"("id") ON DELETE cascade ON UPDATE no action;