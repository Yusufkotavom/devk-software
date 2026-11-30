# Changelog — Kotacom Blog Engine

Format: tanggal (UTC) — perubahan. Semua entri dapat diaudit di DB / `~/projects/kotacom-emdash/docs/blog-engine/`. Skrip live: `~/.hermes/scripts/`.

## 2026-11-22
### Blog: review draft → publish + cron SEO-author
- **2 draft di-review & publish** (setelah enrich): `cetak-buku-isbn-surabaya`, `cetak-buku-novel-surabaya` — ditambah excerpt, in-body internal links (Layanan & Artikel Terkait). QC **PASS** (1 H1, 21 H2, 3 gambar, 16 internal, meta, canonical, WA). IndexNow 200.
- **Cron baru `kotacom-seo-author`** (id `7afeea797c14`, 05:00 WIB, Asia/Jakarta, deliver telegram): script `~/.hermes/scripts/kotacom_seo_author.py` — ambil draft, tegakkan standar ketat (≥700 kata, ≥5 H2, ≥1 gambar, ≥2 in-body internal link, excerpt ≥80, seo_title+desc ≥80), auto-lengkapi excerpt+internal link, publish HANYA yang lolos, sisa dibiarkan draft + lapor alasan. Uji publikasi nyata (draft sintetis) berhasil, lalu dibersihkan.
- State `kotacom_post_state.json` disinkron (2 artikel → published) agar cron B tak proses ulang.

### Klaster Sidoarjo — audit + ekspansi + SEO + konsolidasi
- **7 halaman baru/upgrade std-devk** (10 blok: hero+stats+proses+tabel perbandingan+harga+FAQ+SEO): `service-komputer-laptop-panggilan-sidoarjo`, `jasa-install-windows-10-sidoarjo`, `jasa-service-macbook-sidoarjo`, `jasa-upgrade-ssd-sidoarjo`, `jasa-rakit-pc-sidoarjo`, `service-printer-sidoarjo`, + upgrade `jasa-instal-aplikasi-sidoarjo`.
- **Hub** `/layanan-it-sidoarjo` (satu pintu, tautan semua layanan).
- **SEO title+desc** untuk 36/36 halaman Sidoarjo (sebelumnya 27 kosong); recase judul ALL CAPS.
- **Konsolidasi 301**: `online-jasa-install-software-sketchup-...` → `/jasa-instal-aplikasi-sidoarjo`; `termurah-jual-lagu-karaoke-...` → `/jual-komputer-laptop-karaoke-...`. Backup di tabel `_revert_sido_2211`.
- **IndexNow 200** (28 URL). Sitemap 589 URL.
- Catatan teknis: halaman dibuat via `revisions`(kind=published)→`ec_pages`(live_revision_id)→`_emdash_seo`; FK hapus halaman = null-kan `live_revision_id` dulu; redirect via `_emdash_redirects` jangan ubah `write_generation` (trigger write-lease).

### Section Projects (portofolio) — dibangun ulang
- **Hapus 161 project demo** (template Kadence/AstroWind) dari `ec_projects`.
- **Insert 9 project asli dari Dokploy**: vitpos, koperasi-pinjam, ebookku, devk-software-house, emdash-cms, download-software, money-tracker, kotabook, kotatechno — lengkap (judul, deskripsi kaya, client, project_type, preview_url).
- **Screenshot asli** tiap aplikasi (headless) → `/public/images/projects/<slug>.png` sebagai `featured_image` (fallback OG card bila kosong).
- **Deploy**: build image `app-program-online-application-cfreew:v3` (Astro bake public→dist; files tak bisa di-drop live) & `docker service update` → screenshot tersaji 200; rollback tersedia di `v2`.
- **Sitemap**: collection `projects` `has_seo=1` → `sitemap-projects.xml` (9 URL) masuk `sitemap.xml`.
- **IndexNow** 10 URL (9 project + /projects).
- Dokumentasi: `docs/projects/README.md`.

### Engine blog otomatis
- **Modul engine blog otomatis** (`~/.hermes/scripts/`):
  - `kotacom_blog_build.py` (generator: LLM → PortableText → insert DB + live revision + `_emdash_seo`).
  - `kotacom_blog_qc.py` (QC: kata/H1/H2/meta/gambar/internal-link/canonical/WA).
  - `kotacom_gen.py` (Cron A orchestrator), `kotacom_qc_publish.py` (Cron B orchestrator).
  - `kotacom_post_queue.json` (30 topik terverifikasi Google Suggest), `kotacom_post_state.json` (state), `kotacom_blog_audit.jsonl` (log).
- **2 Hermes cron**: `kotacom-blog-generate` (01:00 WIB, id c577508196e0), `kotacom-blog-qc-publish` (03:30 WIB, id 25c50e1544d1).
- **Dokumentasi**: `docs/blog-engine/README.md`, `CHANGELOG.md`.
- **Standar artikel**: harga "cetak satuan mulai Rp10.000/buku", 1–3 gambar aset existing, ≥2 internal link ke money page + hub.
- **Engine LLM**: `cmc/xiaomi/mimo-v2.6-pro` (primary, murah & finish penuh) + `cmc/deepseek/deepseek-v4.1-flash` (fallback).

### Dihapus / dikoreksi
- Hapus post duplikat `harga-cetak-buku-surabaya-surabaya` (slug keliru) → **301** ke `/blog/harga-cetak-buku-surabaya`.
- Hapus draft duplikat `cetak-buku-hardcover-surabaya-2` (topik sudah ada: `percetakan-buku-hardcover-surabaya-terpercaya-kotacom`).
- Hapus draft duplikat lama `cetak-buku-hardcover-surabaya`.

### Diperbaiki
- Insert order FK: revision dulu → set `live_revision_id`.
- Slug auto-unique (append `-2`) & perbaikan slug dobel-kota.
- Parser JSON tahan-fence + retry rotasi model/key + budget.
- Invalid engine: `cmc/xiaomi/mimo-v2.5` & `cmc/tencent/HY3` (retired/403).

### Terbit (draft→publish) & selaras
- `/blog/harga-cetak-buku-surabaya` (3.674 kata, QC pass).
- `/blog/cetak-buku-yasin-surabaya` (3.762 kata, QC pass).

### Catatan
- Diganti: engine awal `daily` (deepseek-flash) → sering `finish=length` (truncate) → tidak andal untuk artikel utuh. Sekarang `mimo-v2.6-pro`.
