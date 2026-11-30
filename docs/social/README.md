# Social Media — Kotacom (Surabaya–Sidoarjo)

Sistem posting otomatis via **AiToEarn MCP/REST**. Fokus keyword **Surabaya–Sidoarjo**. **PER HALAMAN** = entitas sendiri (waktu + konten niche sendiri), **4 post/hari tiap halaman**. BUKAN rotasi.

## File
- Script engine (aktif): `~/.hermes/scripts/kotacom_social_perpage.py`
- (lama, tidak dipakai): `kotacom_social_calendar.py` (rotasi)
- Wrapper cron: `~/.hermes/scripts/kotacom_social_ensure.sh` → `perpage.py ensure --days 2`
- State (sumber kebenaran): `~/.hermes/scripts/kotacom_social_state.json`
- Jadwal: `docs/social/SCHEDULE.md` · Log: `docs/social/LOG.md`

## Mode script
- `seed --days N [--start YYYY-MM-DD] [--dry]` — buat jadwal & flow per-page.
- `ensure --days N` — tambah hari setelah horizon (idempotent), dipakai cron.
- `cancel-old` — batalkan flow rotasi lama (id dari `/tmp/old_rotation_flows.json`).
- `report` — total terjadwal.

## Cron
- **kotacom-social-scheduler** (id `9f8f33a4d100`) · harian **06:00 WIB** · `no_agent` `ensure --days 2` · deliver Telegram → buffer 4 post/hari/halaman selalu terisi.

## Halaman (10) — tiap halaman jadwal & tema sendiri
| AccountId | Nama | Tema | Jam (WIB) |
|---|---|---|---|
| facebook_170646016851020 | Kotacom.id | print/brosur/undangan | 08,11,15,20 |
| facebook_285624052270075 | kotacom surabaya | print/undangan | 09,13,17,21 |
| facebook_1969052633143016 | kotaprint.id | brosur/undangan | 08,12,16,19 |
| facebook_102257487866232 | KOTA Software | website/service | 09,12,15,18 |
| facebook_1487496758184158 | Instal Ulang Laptop Surabaya Sidoarjo | service (install/rakit/ssd/printer) | 10,13,16,20 |
| facebook_246094948812339 | Hidup ITU Indah | website/service | 08,11,14,17 |
| facebook_527753247752014 | Jual Ebook Kindle | print_book | 09,12,15,19 |
| facebook_2189760867914576 | HMI Indonesia | print_book (skripsi/modul) | 07,11,15,20 |
| facebook_102211488465264 | Yusuf Bahtiyar | website/print/service | 10,14,18,21 |
| pinterest_425097789735837114 | keepfire96 (board `425097721017096451`) | print/undangan/brosur | 09,14,19,21 |

**Catatan:** `pinterest_1090082422215273533` (idadkotacom) belum punya board → belum bisa. Akun status `0` (IG rakit.pc, Threads, X, TikTok KOTACOM) perlu reconnect.

## Tema & keyword (tiap caption WAJIB memuat "Surabaya" & "Sidoarjo")
- print_book: cetak buku satuan (Rp10.000, 1 eksemplar)
- brosur: cetak brosur/flyer
- undangan: undangan & album foto
- website: jasa pembuatan website UMKM
- service: service laptop panggilan / install windows / rakit pc / upgrade ssd / service printer
- CTA WA `0857-9952-0350` + hashtag. Kaidah `marketing/social` (hook→value→CTA, tanpa em-dash).

## Gambar (aset aitoearn — WAJIB domain `assets.aitoearn.ai`)
6 kartu promo (`public/images/promo-og/`) sudah di-upload; URL di `IMG` map (L1,L2,L3,P1,P2,P3). Domain sendiri (`kotacom.id`) DITOLAK (`disallowed_domain`). Tambah gambar: uploadSign→PUT(curl --data-binary)→confirm, update map.

## API (REST langsung)
- Base `https://aitoearn.ai/api/v2`, header `x-api-key` (config.yaml env MCP `AITOEARN_API_KEY`).
- Create: `POST /channels/publish/flows` `{content:{title,body,media:[{url}]}, items:[{platform,accountId,option?}], publishAt}`.
- Cancel: `DELETE /channels/publish/flows/{flowId}` (200 bila sukses).
- Aset: `POST /api/assets/uploadSign` → PUT `uploadUrl` → `POST /api/assets/{id}/confirm`.
- Board: `GET /api/v2/channels/accounts/{id}/publish-options/boardId/values`.

## Status progres (terbaru)
- **80 flow terjadwal** per-page: 2026-11-28 & 2026-11-29, 4/hari × 10 halaman — lihat `SCHEDULE.md`.
- **28 flow rotasi lama DIBATALKAN** (2026-11-26).
- 10 flow manual awal (Nov27–Dec1) masih ada (di luar state).
- status: 0 pending→publish di `publishAt`; 9 published; -1 failed. Pantau `list_publish_records` / `GET /channels/publish/records`.

## Lanjutan untuk AI berikutnya
1. Baca `SCHEDULE.md` + `LOG.md`.
2. `list_publish_records` → cek `status:9` (sukses) / `-1` (gagal) → ulang/perbaiki.
3. Tambah halaman/gambar/tema di `PAGES`/`THEMES` (`kotacom_social_perpage.py`). Bisa reuse konten lama.
4. Risiko: 4/hari per halaman dinilai agresif oleh beberapa small page — pantau performa; mudah diturunkan (ubah `times` per halaman).
