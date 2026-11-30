# Kotacom Blog Content Engine — Dokumentasi Modul

> Modul otomatisasi blog SEO "cetak buku" untuk kotacom.id. Dokumen ini adalah sumber kebenaran: aturan, arsitektur, changelog, dan cara audit.
> Terakhir diperbarui: 2026-11-22 (generasi awal). Pemilik: Yusuf / Kotacom.

## 1. Tujuan
Menghasilkan artikel blog long-tail berkualitas (SEO-first, anti-slop) untuk menaikkan halaman uang `/jasa-cetak-buku-{kota}` & hub `/percetakan/cetak-buku`, otomatis via Hermes cron, dengan standar seragam, saling terhubung (internal link), memakai aset gambar existing (visibilitas Google Image), dan terindeks ke Bing dll (IndexNow).

## 2. Cakupan
- Fokus: **layanan cetak buku** saja (bisa diperluas ke percetakan lain nanti).
- Kota: **Surabaya, Sidoarjo, Mojokerto, Pasuruan, Gresik, Tuban** (dari Google Suggest terverifikasi).
- Volume target: 3 publish/hari (1–2 artikel/run, cadence disesuaikan).

## 3. Arsitektur (pipeline)
```
Queue (kotacom_post_queue.json, 30 topik verified)
   │  Cron A 01:00 WIB  → python kotacom_gen.py {"count":N}
   ▼
Draft di DB (ec_posts.status=draft) + State (kotacom_post_state.json)
   │  Cron B 03:30 WIB  → python kotacom_qc_publish.py {"count":N}
   ▼
Publish → QC (kotacom_blog_qc.py) → (repair bila gagal) → IndexNow
   ▼
Live /blog/<slug> + masuk sitemap-posts + notifikasi Bing/Yandex/Seznam/Naver
   ▼
Catat ke audit log (kotacom_blog_audit.jsonl) + changelog (CHANGELOG.md)
```
Aset:
- `kotacom_blog_build.py` — generator 1 artikel (LLM → PortableText → insert DB + revision + SEO).
- `kotacom_blog_qc.py` — pemeriksa kualitas (H1/meta/gambar/internal link/canonical/WA/kata).
- `kotacom_gen.py` — Cron A orchestrator (pilih topik antrean → build draft).
- `kotacom_qc_publish.py` — Cron B orchestrator (publish → QC → IndexNow → log).
- `kotacom_post_queue.json` — antrean topik (keyword, kota, angle).
- `kotacom_post_state.json` — state/lacak status per topik (draft/published/qc_fail).
- `kotacom_blog_audit.jsonl` — log append-only setiap aksi.

## 4. ENGINE LLM (Command Code via 9router `:20128`)
- Endpoint: `http://127.0.0.1:20128/api/v1/chat/completions`; API key dari `~/.9router/db/data.sqlite` (`apiKeys`, aktif).
- **Primary: `cmc/xiaomi/mimo-v2.6-pro`** — murah, finish penuh (penerus MiMo V2.5 Pro, harga sama). **Fallback: `cmc/deepseek/deepseek-v4.1-flash`**.
- DILARANG (retired): `cmc/xiaomi/mimo-v2.5`, `cmc/tencent/HY3`. `*/free` (flint/glyph) butuh kredensial openrouter (tak aktif).
- Strategi: `_llm_json()` retry+rotasi (model,key) + budget waktu; parse JSON tahan fence ```` ``` ````.
- Catatan biaya: Command Code billable per request; model finish-penuh = lebih efisien daripada flash yang sering truncate→retry.

## 5. STANDAR ARTIKEL (wajib, dipakai generator)
1. **Title** ≤60 char, keyword-first + kota. `excerpt` ≤160. `seo_title` ≤60, `seo_description` 140–155 unik.
2. **Struktur PortableText**: lead/gambar hero → H2 **Ringkasan** (bullet fakta) → H2 **Detail Layanan {kota}** → H2 **Harga & Paket** (satuan mulai **Rp10.000/buku**, bisa 1 eksemplar; oplah lebih hemat; ISBN; finishing) → H2 **Spesifikasi & Finishing** (A4/A5/B5/UNESCO, jilid spiral/jahit/lem, hard/soft cover) → H2 **Proses Pengerjaan** (4–5 langkah) → H2 **Kenapa Kotacom {kota}** → H2 **Panduan & Layanan Terkait** → H2 **Pertanyaan Umum** (FAQ→FAQPage JSON-LD) → H2 **Siap Cetak Buku di {kota}?** (CTA WA).
3. **Gaya**: Bahasa Indonesia, konkret, tanpa filler AI (skill antislop), jujur (harga = estimasi "konfirmasi via WA"). Target 900–1.400 kata.
4. **Internal link wajib**: ≥2 → `/jasa-cetak-buku-{kota}` (money page) + `/percetakan/cetak-buku` (hub) + `/cetak-buku-satuan-{kota}` + 1–2 kota lain. Anchor = keyword.
5. **Gambar**: 1–3 dari aset existing, alt="{topik} {kota} — Kotacom", caption deskriptif.
6. **CTA WA**: 6285799520350 (wa.me) selalu ada.

### Pemetaan gambar (aset existing, /public/images)
`cetak-buku-lp/` (hero, hardcover, softcover, novel, yasin, boardbook, kota-{surabaya,sidoarjo,mojokerto}) · `cetak-buku-universal/style-1..5` · `products/` (book_printing, quran_print, packaging_print, wedding_album_print) · `percetakan/` (service-book-satuan/bulk/finishing).

## 6. ATURAN QC (gate publish)
`pass_ = kata ≥450 AND H1 == 1 AND H2 ≥5 AND meta>60char AND gambar ≥1 AND internal link ≥3 AND canonical AND WA CTA`.
Bila gagal → status `qc_fail` (tidak dianggap live sukses); Cron B boleh 1x perbaikan.

## 7. INDEXING
- Setelah publish: **IndexNow** ke `api.indexnow.org` (key `1263ef2e2a254a22bab5357de675b174`) → Bing/Yandex/Seznam/Naver. (Google: manual/GSC.)
- Sitemap: `/sitemap-posts.xml` (auto).

## 8. CRON (Hermes, Asia/Jakarta)
| Job | id | Jadwal | Aksi |
|---|---|---|---|
| kotacom-blog-generate | c577508196e0 | 01:00 harian | `kotacom_gen.py {"count":2}` |
| kotacom-blog-qc-publish | 25c50e1544d1 | 03:30 harian | `kotacom_qc_publish.py {"count":3}` |

## 9. AUDIT & LACAK (tata kelola)
- **`kotacom_blog_audit.jsonl`** — append-only; satu baris JSON per aksi: `{ts, action(build|publish|qc|repair|indexnow|delete|redirect), slug, keyword, city, status, qc, note}`. Sumber tunggal untuk laporan.
- **`CHANGELOG.md`** — riwayat perubahan modul (manusiawi).
- **`kotacom_post_state.json`** — status live per topik.
- Laporan: `python kotacom_blog_report.py` → ringkasan published/draft/qc_fail + URL.

## 10. OPERASIONAL
- Tambah topik: edit `kotacom_post_queue.json` (keyword harus terverifikasi Google Suggest, bukan karangan).
- Generate manual: `python kotacom_gen.py '{"count":2}'` (hanya draft).
- Publish manual: `python kotacom_qc_publish.py '{"count":3}'`.
- Ubah engine LLM: edit `models=[...]` di `kotacom_blog_build.py` `_llm_json`.
- Backup sebelum operasi destruktif DB.

## 11. BATASAN & RISIKO
- Model gratis/murah bisa intermittent (finish=length/503) → sudah dimitigasi retry; bila total down, cron lapor & tidak publish yang gagal QC.
- Harga (Rp10.000 satuan) = acuan marketing; konfirmasi via WA. Ubah bila kebijakan harga berubah (grep "Rp10.000").
- Anti-duplikasi slug (append -2). Duplikat lama sudah di-301-kan.
