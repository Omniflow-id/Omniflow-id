# Kalkulator kompensasi PKWT

Status: ditulis reviewer 20 Desember 2026 atas permintaan owner; keputusan di bawah berlaku kecuali owner mengubahnya. Bahan riset: `algonacci/riset-panggil-net` main `83fec30`, `hasil/riset-pkwt-uu27-2026-12-20.md` (pasal UU 27/2026 dicek ke PDF resmi BPK, PP 35/2021 dicek ke PDF Lembaran Negara 2021/45).

## Tujuan

HR atau karyawan kontrak yang mencari "kompensasi pkwt", "kalkulator kompensasi pkwt", atau "kontrak kerja maksimal berapa tahun" mendapat hitungan uang kompensasi per periode PKWT beserta dasar hukumnya, dan langsung tahu bila susunan kontraknya melewati batas UU 27/2026 Pasal 82. Halaman ini satu-satunya kalkulator gratis yang sudah memakai UU 27/2026 untuk batas kontrak, lalu mengarahkan pengunjung ke tools HR lain dan modul HRIS Omniflow.

## Di luar scope

- Pesangon, UPMK, dan UPH untuk PKWTT.
- Template atau generator kontrak PKWT.
- PPh 21 atas uang kompensasi.
- Alih daya.
- Versi EN dan ZH.
- Menyimpan data, akun, unduhan PDF, atau email.
- Artikel blog tentang PKWT.
- Nominal ganti rugi Pasal 90 UU 27/2026 (hanya teks informasi, lihat Aturan).
- Perubahan pada tools lain selain kartu di hub `/id/tools`.

## Aktor dan alur

1. **Pengunjung** membuka `/id/tools/kalkulator-kompensasi-pkwt`. Form sudah terisi satu contoh (periode awal 12 bulan) supaya hasil langsung terlihat dan ikut ter-prerender.
2. Pengunjung mengisi periode awal, lalu menambah 0 sampai 9 perpanjangan. Setiap periode punya tanggal mulai, tanggal berakhir, upah pokok, tunjangan, dan jenis susunan upah. Untuk seluruh kontrak ada pilihan "pekerja TKA", "usaha mikro atau kecil", dan "kontrak diakhiri lebih awal" dengan tanggal berakhir sebenarnya untuk periode terakhir.
3. Halaman menghitung di browser dan menampilkan per periode: masa kerja (bulan dan hari), dasar upah, rumus, uang kompensasi, dan batas pemberitahuan perpanjangan. Di bawahnya: total kompensasi, peringatan Pasal 82 bila ada, catatan peralihan bila relevan, dan dasar hukum dengan tanggal data.
4. Pengunjung lanjut ke kalkulator THR, kalkulator PPh 21, slip gaji, atau modul HRIS.

## Contoh konkret

Semua contoh memakai jenis upah "pokok + tunjangan tetap" kecuali disebut lain. Angka sudah dihitung dengan rumus di bagian Aturan.

| Input | Hasil yang diharapkan |
|---|---|
| 1 periode 2027-01-01 s.d. 2027-12-31, pokok Rp5.000.000, tunjangan tetap Rp1.000.000 | Masa kerja 12 bulan 0 hari, dasar Rp6.000.000, kompensasi Rp6.000.000. Tanpa peringatan |
| 1 periode 2027-01-01 s.d. 2027-06-30, upah Rp4.000.000 | 6 bulan 0 hari, kompensasi Rp2.000.000 |
| 1 periode 2027-01-01 s.d. 2027-01-15, upah Rp4.000.000 | 0 bulan 15 hari, kompensasi Rp0 dengan alasan "masa kerja kurang dari 1 bulan" |
| 1 periode 2027-03-01 s.d. 2027-03-30 | 0 bulan 30 hari, kompensasi Rp0 (belum 1 bulan penuh) |
| 1 periode 2027-01-01 s.d. 2027-07-15, dasar Rp6.000.000 | 6 bulan 15 hari (pecahan 15/31), kompensasi Rp3.241.935 |
| Jenis upah "pokok + tunjangan tidak tetap", pokok Rp5.000.000, tunjangan Rp1.500.000, 12 bulan | Dasar Rp5.000.000, kompensasi Rp5.000.000 |
| Jenis upah "tanpa komponen", upah Rp7.000.000, 12 bulan | Dasar Rp7.000.000, kompensasi Rp7.000.000 |
| Periode 2027-01-01 s.d. 2028-12-31, perpanjangan 2029-01-01 s.d. 2029-12-31, perpanjangan 2030-01-01 s.d. 2030-12-31, dasar Rp6.000.000 | Kompensasi Rp12.000.000, Rp6.000.000, Rp6.000.000, total Rp24.000.000. Tanpa peringatan (tepat 4 tahun). Batas pemberitahuan periode pertama 2028-12-24 |
| Periode awal 2027-01-01 s.d. 2029-06-30 | Peringatan: periode awal lebih dari 2 tahun (Pasal 82 ayat 2) |
| Periode awal 1 tahun, perpanjangan 2028-01-01 s.d. 2029-06-30 | Peringatan: perpanjangan lebih dari 1 tahun |
| Empat periode 6 bulan berturut-turut mulai 2027-01-01 | Peringatan: lebih dari 2 kali perpanjangan, walau total hanya 2 tahun |
| Periode 2027-01-01 s.d. 2028-12-31, lalu dua perpanjangan 1 tahun, lalu perpanjangan ketiga | Peringatan jumlah perpanjangan dan total lebih dari 4 tahun |
| Pilihan pekerja TKA aktif | Kompensasi tampil "Tidak berlaku untuk tenaga kerja asing (PP 35/2021 Pasal 15 ayat 5)", tanpa angka. Peringatan Pasal 82 tetap jalan |
| Pilihan usaha mikro atau kecil aktif | Angka tetap tampil dengan label "acuan rumus; besaran untuk usaha mikro dan kecil sesuai kesepakatan (PP 35/2021 Pasal 16 ayat 6)" |
| Periode 12 bulan mulai 2027-01-01, diakhiri lebih awal 2027-09-30, dasar Rp6.000.000 | Kompensasi Rp4.500.000 (9 bulan, Pasal 17). Tampil teks Pasal 90 tentang ganti rugi tanpa nominal |
| Periode awal 2026-01-01 s.d. 2026-12-31, perpanjangan 2027-01-01 s.d. 2027-12-31 | Kompensasi dihitung normal. Tampil catatan peralihan: kontrak dimulai sebelum 28 Okt 2026 dan perlakuannya belum diatur |
| Periode awal mulai 2027-01-31 s.d. 2027-02-27 | 1 bulan 0 hari (31 Jan + 1 bulan = 28 Feb), kompensasi 1/12 dasar |
| Tanggal berakhir sebelum tanggal mulai, upah kosong atau 0, angka bukan format rupiah, atau periode tumpang tindih | Pesan galat per field, tanpa hasil NaN atau Rp0 palsu |

## Aturan

- **Rute dan SEO.** Halaman `/id/tools/kalkulator-kompensasi-pkwt`, hanya versi ID. Title memuat "Kalkulator Kompensasi PKWT"; H1 memuat "Kalkulator Kompensasi PKWT". Masuk `ID_ONLY_PAGES` di `scripts/routes.cjs` dan `public/sitemap-id.xml` yang diedit tangan, masing-masing sekali, tanpa hreflang EN/ZH. Jangan menjalankan `npm run sitemaps`. Kartu baru di hub `src/pages/tools/index.tsx` (PKWT-012).
- **Tanpa jaringan.** Modul hitung dan halaman tidak memanggil `fetch`, `XMLHttpRequest`, atau `navigator.sendBeacon` (PKWT-011).
- **Masa kerja per periode.** Hitung dari tanggal mulai sampai tanggal berakhir, keduanya termasuk.
  - "Tanggal + k bulan" memakai tanggal yang sama di bulan ke-k; bila tanggal itu tidak ada, pakai hari terakhir bulan itu.
  - Bulan penuh `n` = k terbesar sehingga (mulai + k bulan) dikurangi 1 hari tidak melewati tanggal berakhir.
  - Sisa hari = jumlah hari dari (mulai + n bulan) sampai tanggal berakhir. Panjang bulan sisa = jumlah hari dari (mulai + n bulan) sampai (mulai + n+1 bulan) dikurangi 1 hari.
  - Masa kerja dalam bulan = n + sisa hari / panjang bulan sisa. Tampilkan "n bulan sisa hari" (PKWT-001).
- **Rumus kompensasi (PP 35/2021 Pasal 15 sampai 17).**
  - Kompensasi = dasar upah x masa kerja dalam bulan / 12, dihitung dengan aritmetika bilangan bulat lalu dibulatkan ke rupiah terdekat (setengah ke atas) per periode. Total = jumlah kompensasi per periode yang sudah dibulatkan (PKWT-002).
  - Periode dengan n < 1 mendapat Rp0 dan alasan "masa kerja kurang dari 1 bulan" (Pasal 15 ayat 3) (PKWT-003).
  - Setiap periode dihitung dan dibayar sendiri, termasuk periode sebelum perpanjangan (Pasal 15 ayat 4). Upah boleh berbeda per periode (PKWT-004).
- **Dasar upah (Pasal 16 ayat 2 sampai 4).** "Pokok + tunjangan tetap": pokok + tunjangan. "Tanpa komponen": seluruh upah. "Pokok + tunjangan tidak tetap": pokok saja, tunjangan tidak masuk (PKWT-005).
- **TKA dan usaha mikro/kecil.** TKA: kompensasi "tidak berlaku" tanpa angka di semua periode dan total (Pasal 15 ayat 5). Usaha mikro/kecil: angka tetap tampil dengan label acuan dan teks Pasal 16 ayat 6 (PKWT-006).
- **Diakhiri lebih awal.** Hanya untuk periode terakhir. Tanggal berakhir sebenarnya wajib di antara tanggal mulai dan tanggal berakhir rencana periode itu. Kompensasi periode itu memakai tanggal sebenarnya (Pasal 17). Tampilkan teks bahwa pihak yang mengakhiri lebih awal wajib membayar ganti rugi sebesar upah sampai batas waktu PKWT (UU 27/2026 Pasal 90), tanpa nominal dan tanpa dijumlahkan ke total kompensasi (PKWT-007).
- **Peringatan UU 27/2026 Pasal 82 ayat (2).** Berupa peringatan, bukan vonis, dan tidak mengubah angka kompensasi (PKWT-008):
  - periode awal: tanggal berakhir melewati (mulai + 24 bulan) dikurangi 1 hari;
  - perpanjangan: tanggal berakhir melewati (mulai perpanjangan + 12 bulan) dikurangi 1 hari;
  - jumlah perpanjangan lebih dari 2, berapa pun totalnya;
  - total: tanggal berakhir periode terakhir melewati (mulai periode awal + 48 bulan) dikurangi 1 hari.
  - Tanpa peringatan konversi otomatis ke PKWTT; UU 27/2026 tidak mengatur konversi untuk pelanggaran batas waktu.
- **Pemberitahuan perpanjangan (Pasal 82 ayat 3).** Setiap periode menampilkan "Pemberitahuan tertulis perpanjangan paling lambat <tanggal berakhir dikurangi 7 hari>" (PKWT-009).
- **Urutan periode.** Periode harus berurutan dan tidak tumpang tindih; tanggal mulai perpanjangan setelah tanggal berakhir periode sebelumnya. Bila ada jeda, tampilkan "ada jeda N hari; UU 27/2026 tidak mengatur pembaruan setelah jeda" dan periode tetap dihitung sebagai perpanjangan. Maksimal 10 periode (PKWT-010).
- **Catatan peralihan.** Bila tanggal mulai periode awal sebelum 2026-10-28, tampilkan: kontrak ini dimulai sebelum UU 27/2026 berlaku (28 Okt 2026); perlakuan PKWT yang sudah berjalan saat UU berlaku belum diatur dan masih menunggu peraturan pemerintah. Tidak memilih tafsiran (PKWT-013).
- **Validasi.** Upah dan tunjangan memakai format rupiah seperti `parseIdrInput` di `src/lib/tools/thr.ts`. Upah pokok atau upah wajib lebih dari 0; tunjangan boleh 0. Tanggal wajib valid dan berakhir tidak sebelum mulai. Galat tampil per field dan tidak pernah menghasilkan NaN, Infinity, atau angka negatif (PKWT-010).
- **Sumber dan tanggal data.** Hasil selalu menampilkan dasar hukum: UU 27/2026 Pasal 82, 88, 90, 310, dan PP 35/2021 Pasal 15 sampai 17; tanggal data 20 Desember 2026; dan catatan bahwa rumus bisa berubah saat peraturan pemerintah pelaksana UU 27/2026 terbit, paling lambat 28 Oktober 2027 (Pasal 312) (PKWT-013).
- **Istilah.** Pakai "uang kompensasi", bukan "pesangon", untuk PKWT (PKWT-013).
- **CTA dan JSON-LD.** Tautan ke `/id/tools/kalkulator-thr`, `/id/tools/kalkulator-pph-21`, `/id/tools/slip-gaji-online`, dan `/id/modules/hris`. JSON-LD WebApplication dengan Offer harga 0, tanpa `aggregateRating`, `review`, `award`, atau klaim jumlah pengguna (PKWT-014).
- **Konten statis.** Di bawah kalkulator ada penjelasan singkat rumus, tabel batas PKWT UU 27/2026 vs PP 35/2021 (2 tahun + 2 x 1 tahun = 4 tahun vs 5 tahun), dan FAQ 3 sampai 4 pertanyaan yang jawabannya hanya dari bahan riset. Tanpa schema FAQPage. Semua masuk HTML prerender (PKWT-012).
- **Copy.** Tanpa em dash; mengikuti antislop (PKWT-015).

## Keputusan reviewer (dapat diubah owner)

- Masa kerja tidak genap bulan dihitung dengan pecahan sisa hari / panjang bulan sisa, bukan dibulatkan ke bulan.
- Pembulatan ke rupiah terdekat per periode.
- Usaha mikro/kecil tetap mendapat angka acuan berlabel.
- Ganti rugi Pasal 90 hanya teks, tanpa nominal, karena belum ada sumber resmi apakah dibayar bersamaan dengan kompensasi dan upah mana yang dipakai.
- Jeda antarperiode tidak ditolak, hanya diberi catatan.

## Keputusan terbuka

Tidak ada.
