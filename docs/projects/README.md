# Projects / Portofolio — Dokumentasi

> Section "Projects" di kotacom.id = **portofolio proyek asli** Kotacom. Menggantikan 161 demo template (Kadence/AstroWind) yang dibuang 2026-11-22.

## Sumber data
- Diambil dari **Dokploy** (project & application + domain publik nyata), bukan karangan.
- Tool: `python3 ~/.hermes/dokploy-mcp/call.py project-all '{}'` + `domain-byApplicationId`.
- Setiap entry: judul, slug, `excerpt`, `client`, `project_type`, `preview_url`, `content` (deskripsi kaya), `featured_image`.

## Daftar project (9)
| Slug | Nama | URL live | Tipe | Klien |
|---|---|---|---|---|
| vitpos | VitPOS — POS/CRM/Akuntansi offline-first | vitpos.devk.my.id | POS & Retail | VitPOS/Kotacom |
| koperasi-pinjam | KoperasiApp — simpan pinjam | koperasi.devk.my.id | Keuangan/Koperasi | Koperasi |
| ebookku | Ebookku — platform ebook | ebookku.eu.org | Web App/Publishing | Kotacom |
| devk-software-house | Devk — software house | devk.my.id | Agensi Digital | Devk |
| emdash-cms | EmDash — headless CMS | emdash.devk.my.id | CMS/Headless | Kotacom |
| download-software | Download Software — portal | downloadsoftware.eu.org | Portal/Konten | Kotacom |
| money-tracker | Money Tracker | money.devk.my.id | Aplikasi Keuangan | Kotacom |
| kotabook | KotaBook — direktori buku | kotabook.eu.org | Konten/SEO | Kotacom |
| kotatechno | KotaTechno — blog teknologi | kotatechno.eu.org | Konten/SEO | Kotacom |

## Struktur konten (tiap project)
- H1 = judul (keyword/nama produk).
- Section: **Ringkasan Proyek** → **Fitur Utama** (bullet) → **Teknologi & Peran Kotacom**.
- `client` tampil sebagai "Klien: …"; `preview_url` = tombol ke situs live.
- PortableText blocks (h2/normal/bullet) — sama seperti post.

## Gambar (featured)
- **Screenshot asli** tiap aplikasi (headless browser) → `/public/images/projects/<slug>.png`.
- Disimpan sebagai `featured_image = {src:"/images/projects/<slug>.png", alt, width, height}` (+ mirror ke live revision).
- Fallback (jika tanpa gambar): **OG card otomatis** `/og/projects/<slug>.png`.
- Dirender via `/_image?...&f=webp` (optimasi webp).

## Sitemap & Indexing
- Collection `projects` di-set **`has_seo=1`** (`_emdash_collections`) → `sitemap-projects.xml` dibuat & masuk `sitemap.xml`.
- 9 URL project + `/projects` di-submit via **IndexNow** (Bing/Yandex/Seznam/Naver).

## Menambah project baru (dari Dokploy)
1. `project-all` → dapat `applicationId`.
2. `domain-byApplicationId` → domain publik.
3. Insert ke `ec_projects` (revision dulu → row → set live_revision_id) + `featured_image` screenshot + `preview_url`.
4. Restart `kotacom-prod`; verifikasi `/projects/<slug>` 200; IndexNow URL baru.

## Field DB penting (`ec_projects`)
`title, content(json PortableText), excerpt, client, project_type, preview_url, featured_image, status, slug`.
Catatan: `projects` routable `/projects/{slug}`.

## Audit
- Perubahan (hapus demo, insert asli, screenshots, sitemap) tercatat di `docs/blog-engine/CHANGELOG.md`.
- Skrip optimalisasi ada di riwayat sesi; data terverifikasi di DB + live HTTP 200.
