# Generator Label J&T Massal

Tempel atau upload CSV pesanan → cetak label pengiriman massal jadi PDF, satu klik. Tanpa login, tanpa server, tanpa database. Semua diproses di browser — data tidak diunggah ke mana pun.

## Untuk siapa

- **Agen/counter J&T independen** yang input paket satu per satu setiap hari.
- **Dropshipper / reseller volume tinggi** (Shopee/Tokopedia/TikTok Shop, COD) yang menyiapkan banyak label sekaligus.

Pain yang dipecahkan: input manual 50+ paket/hari = 1–2 jam terbuang. Tool ini ubah satu spreadsheet jadi tumpukan label siap tempel dalam hitungan detik.

## Cara pakai

1. **Isi data pengirim** sekali (nama/toko, HP, alamat).
2. **Tempel pesanan** dari Excel/Google Sheets (format tab otomatis terdeteksi) atau **upload CSV**.
   - Kolom wajib: `nama`, `alamat`, `hp`
   - Kolom opsional: `berat`, `kode booking`, `catatan`
   - Header fleksibel: `name/penerima`, `address`, `no hp/telp/wa`, `weight/kg`, `resi/awb/booking`, dll. dikenali otomatis.
3. Cek **pratinjau** — baris yang datanya kurang ditandai merah, tidak ikut dicetak.
4. Klik **Cetak label PDF**. File ukuran 100×150mm (label thermal standar), satu label per halaman.

Ada tombol **"Isi contoh"** untuk lihat format yang benar.

## Jalankan lokal

```bash
npm install
npm run build      # build static export -> folder out/
# atau
npm run dev        # http://localhost:3000
```

Output `npm run build` adalah situs statis murni (`output: 'export'`) di `out/` — bisa di-host di Vercel, Netlify, Cloudflare Pages, atau folder statis apa pun. Tidak butuh runtime server.

## Harga yang disarankan

Model freemium:
- **Gratis:** 10 label/hari (cukup untuk counter kecil / coba-coba).
- **Pro:** Rp 49.000/bulan (≈ $3.99/mo) untuk unlimited.

Pembanding: plugin label berbayar biasanya bundled ke Seller Center Shopee dan tidak bisa dipakai counter lepas. Ini berdiri sendiri.

## Keterbatasan (jujur)

- **Bukan AWB resmi J&T.** Label ini format generik bantu-cetak. Nomor resi/booking resmi tetap dari sistem J&T — tempel/scan kode itu ke kolom `kode booking`, atau tempel stiker resi J&T di area yang disediakan. Tanpa nomor resi sah, paket tidak bisa dikirim.
- **Barcode = Code 128** dari kode booking yang kamu isi. Selalu uji scan dengan scanner/HP sebelum produksi massal.
- **Limit freemium hanya stub frontend** (localStorage per-browser) — belum ada auth/payment. Mudah di-bypass; ini batas demo, bukan paywall sungguhan.
- Belum ada: simpan template pengirim antar-sesi di server, riwayat, multi-kurir.

Lihat `BUILD.md` untuk status detail done/stubbed/next.
