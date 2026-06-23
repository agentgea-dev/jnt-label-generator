# BUILD.md — Generator Label J&T Massal

Build date: 2026-06-23 · Builder run · Idea #1 (RECOMMENDED) dari `ideas/2026-06-23.md`.

## Stack
Next.js 14.2.35 (App Router, `output: 'export'` → static) · React 18 · jsPDF 4 · zero backend, zero DB. Parser CSV dan encoder Code 128 ditulis sendiri (tanpa dependency tambahan).

## Verifikasi (bukan klaim — hasil aktual run ini)
- `npm install` → sukses.
- `npm run build` → sukses, static export, route `/` prerendered (220 kB First Load JS).
- `node test.mjs` → **semua self-check lolos** (5 grup: CSV quoted-comma, TSV/alias header, kolom wajib hilang, total modul Code 128 benar, escaped quotes).
- Generate PDF diuji via Node: 1 order → 7.5 KB PDF valid (jspdf@4).

## DONE (berfungsi)
- Paste CSV **atau** TSV (auto-detect, jadi tempel langsung dari Excel/Sheets jalan).
- Upload file `.csv/.tsv/.txt`.
- Header alias fleksibel (nama/name/penerima, hp/telp/wa, berat/kg, resi/awb/booking, dst).
- Parser tahan quoted field (koma & newline di dalam kutip, escaped `""`).
- Pratinjau tabel; baris tak lengkap ditandai & dikecualikan dari cetak.
- Form pengirim sekali isi.
- Cetak PDF massal 100×150mm, 1 label/halaman: blok pengirim, blok penerima besar, berat, catatan.
- Barcode **Code 128B** dari kode booking (tabel pattern terverifikasi lewat test).
- Tombol "Isi contoh" + "Kosongkan".
- Stub limit freemium 10 label/hari (localStorage, reset harian).
- Catatan jujur di UI: ini label bantu counter, bukan AWB resmi.

## STUBBED (sengaja, demi scope 1 hari)
- **Freemium limit** hanya frontend localStorage — per-browser, mudah di-reset/bypass. Bukan paywall nyata.
- **Pembayaran / akun Pro** belum ada. "Upgrade" hanya pesan teks.
- **Template pengirim** tidak persist antar sesi (hilang saat reload — hanya state). Mudah ditambah localStorage.

## NOT DONE / NEXT STEPS
1. **Validasi lapangan (prioritas):** cetak label nyata, scan barcode dengan scanner counter / app J&T, dan uji tempel ukuran 100×150mm di printer thermal Aji. Ground truth ada di counter — lakukan sebelum apa pun.
2. Persist data pengirim + draft terakhir di localStorage.
3. Layout 2-up / A4 (4 label per lembar) untuk yang pakai printer laser, bukan thermal.
4. Auth + payment nyata (mis. Mayar/Midtrans link) untuk paywall Pro yang sungguhan.
5. Opsi multi-kurir (SiCepat, AnterAja) — struktur label sudah generik, tinggal varian header.
6. Validasi nomor HP (normalisasi 62/0) dan peringatan alamat terlalu pendek.

## Catatan keamanan (npm audit)
`npm audit` melaporkan 2 sisa (1 high, 1 moderate), **semuanya dari Next.js dan menyasar permukaan server**: Image Optimizer DoS, RSC request deserialization DoS, request smuggling pada rewrites. Aplikasi ini **static export tanpa server Node** (tidak ada image optimizer, tidak ada RSC runtime, tidak ada rewrites) — advisory tersebut tidak berlaku pada artefak yang di-deploy. Audit yang berbasis-server tidak bisa membedakan ini. dompurify/jspdf 2.x (XSS via `html()`) sudah dibereskan dengan bump ke jspdf@4; method `html()` juga tidak dipakai.
Tidak ada secret, tidak ada panggilan jaringan, tidak ada data keluar dari browser.

## Cara host
`npm run build` → deploy folder `out/` ke Vercel/Netlify/Cloudflare Pages. Selesai.
