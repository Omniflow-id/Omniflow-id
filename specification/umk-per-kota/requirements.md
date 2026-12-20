# Halaman UMK per kota

Status: dikonfirmasi owner 20 Desember 2026, dengan rekomendasi reviewer (lihat Keputusan owner). Bahan riset: `algonacci/riset-panggil-net`, `hasil/riset-upah-minimum-2027-2026-12-20.md` dan `hasil/upah-minimum-2027-2026-12-20.csv` (commit `7b44f4c`).

## Tujuan

Orang yang mencari "umk <kota> 2027" atau "umr <kota>" mendarat di halaman Omniflow yang langsung memuat angka upah minimum 2027 beserta status verifikasi, nomor SK, tautan sumber, dan tanggal data diambil. Halaman mengarahkan pengunjung ke kalkulator PPh 21, kalkulator THR, slip gaji online, dan modul HRIS. Halaman menangkap istilah populer UMR, sekaligus menjelaskan bahwa istilah resmi sekarang adalah UMP dan UMK menurut bahan riset.

## Di luar scope

- Implementasi kode halaman, file data, rute, sitemap, dan tes pada PR ini. PR ini hanya berisi spec.
- UMSP dan UMSK.
- Wilayah di luar 20 prioritas untuk halaman per wilayah tahap 1. Semua UMP provinsi dan 20 UMK prioritas tetap tampil di halaman daftar.
- Versi EN dan ZH.
- Kalkulator selisih gaji.
- Berita atau artikel perubahan upah.
- Pengambilan data dari server, API, atau sumber luar saat halaman dibuka. Data harus ada di repo dan halaman bebas `fetch` (pola TOOLS-006).
- Mengubah tools lain, harga, modul, pengaturan Vercel, fork `algonacci/Omniflow-id`, atau melakukan deploy.

## Aktor dan alur

1. **Pengunjung dari Google** mencari "umk surabaya 2027", "umr jakarta", "umr bali", atau "umr cikarang 2027". Ia membuka `/id/tools/umk/<slug>` bila halaman wilayah tahap 1 tersedia, atau `/id/tools/umk` untuk daftar dan pencarian.
2. **Halaman daftar `/id/tools/umk`** memuat 38 UMP 2027 semua provinsi dan 20 UMK 2027 wilayah prioritas (15 UMK dengan angka sendiri dan 5 kabupaten Bali yang ikut UMP). Pencarian berjalan di browser tanpa jaringan, cocok dengan nama wilayah, nama provinsi, alias seperti Cikarang untuk Kabupaten Bekasi, serta frasa "umr jakarta" dan "umr bali". Hanya 17 wilayah tahap 1 yang tertaut ke halaman wilayah; provinsi lain dan kabupaten `ikut_ump` tetap tampil sebagai baris daftar.
3. **Halaman wilayah `/id/tools/umk/<slug>`** tahap 1 tersedia untuk 15 UMK 2027 berstatus `ok` yang punya angka sendiri, yaitu Kota Batam, Kabupaten Bekasi, Kabupaten Bogor, Kabupaten Karawang, Kota Bandung, Kota Bekasi, Kota Bogor, Kota Depok, Kota Tangerang, Kota Semarang, Kota Surabaya, Kabupaten Badung, Kabupaten Gianyar, Kabupaten Tabanan, dan Kota Denpasar, ditambah provinsi DKI Jakarta dan Bali untuk pencarian "umr jakarta" dan "umr bali". Setiap halaman memuat nama wilayah dan tahun 2027 di title dan H1, angka UMP atau UMK, status, nomor SK, sumber, tanggal data, penjelasan istilah UMR/UMP/UMK, JSON-LD tanpa klaim karangan, dan CTA ke empat tujuan di atas.
4. **Owner/editor** memperbarui data pada siklus penetapan berikutnya (lihat Keputusan owner). Data berasal dari salinan CSV riset di repo yang dijadikan file data, bukan diambil saat halaman dibuka.
5. **Owner** sudah mengonfirmasi spec ini pada 20 Desember 2026.

## Contoh konkret

| Input / situasi | Hasil yang diharapkan |
|---|---|
| Buka `/id/tools/umk/kota-surabaya` (UMK berdesimal) | Title dan H1 memuat "Kota Surabaya" dan "2027". Angka utama Rp5.659.011,72 (dari CSV `5659011.72`, tanpa pembulatan), status `ok`, sumber sekunder dengan nomor SK Kepgub Jatim No. 100.3.3.1/778/013/2026 tgl 25 Nov 2026, tautan sumber dari kolom `url_sumber`, dan tanggal data 2026-12-20. Pembanding 2026 Rp5.288.796 karena baris 2026 berstatus `ok`, dengan Kepgub Jatim No. 100.3.3.1/937/013/2025 tgl 24 Des 2025. CTA PPh 21, THR, slip gaji, dan HRIS tersedia. |
| Ketik "umr cikarang 2027" di `/id/tools/umk`, lalu buka hasil Kabupaten Bekasi | Pencarian menemukan Kabupaten Bekasi. Slug `/id/tools/umk/kabupaten-bekasi` memakai "Kabupaten Bekasi (Cikarang)" dan tahun 2027 di title dan H1. Angka utama Rp6.427.656 (`ok`, sumber resmi, Kepgub Jabar No. 561/Kep.740-Kesra/2026 tgl 24 Nov 2026). Pembanding 2026 Rp5.938.885 (`ok`, sumber resmi, Kepgub Jabar No. 561.7/Kep.862-Kesra/2025 tgl 24 Des 2025). Kenaikan Rp488.771 (8,23%). Tanggal data 2026-12-20. |
| Baris Kabupaten Buleleng di `/id/tools/umk` (ikut UMP Bali) | Tidak ada halaman `/id/tools/umk/kabupaten-buleleng` pada tahap 1. Baris daftar menampilkan "Tidak menetapkan UMK, berlaku UMP Bali Rp4.559.287" tanpa angka UMK sendiri. Angka UMP Bali 2027 memakai baris UMP Bali (`ok`, Kepgub Bali No. 995/03-M/HK/2026, sumber dan tanggal 2026-12-20), sedangkan baris UMK Buleleng 2027 memakai Kepgub Bali No. 1005/03-M/HK/2026 tgl 24 Nov 2026. Tidak ada angka UMK Buleleng 2026 karena baris 2026 berstatus `ikut_ump`, bukan `ok`. |
| Baris Papua Pegunungan di `/id/tools/umk` (diragukan) | Baris 2027 menampilkan "Belum ada SK resmi" tanpa angka final. Angka kandidat 2027 Rp4.285.850 tidak dirender. Angka 2026 Rp4.508.714 juga tidak dirender karena baris 2026 berstatus `diragukan`, bukan `ok`. Tidak ada halaman wilayah untuk Papua Pegunungan pada tahap 1. |
| Ketik "umr jakarta" di `/id/tools/umk`, lalu buka `/id/tools/umk/dki-jakarta` | Pencarian menemukan DKI Jakarta. Halaman memakai UMP DKI Jakarta 2027 Rp6.136.941 (`ok`, Kepgub DKI Jakarta No. 1270 Tahun 2026, diteken 20 Nov 2026), dengan pembanding 2026 Rp5.729.876 (`ok`, Kepgub DKI Jakarta No. 1142 Tahun 2025), sumber dan tanggal 2026-12-20. |
| Ketik "umr bali" di `/id/tools/umk`, lalu buka `/id/tools/umk/bali` | Pencarian menemukan Bali. Halaman memakai UMP Bali 2027 Rp4.559.287 (`ok`, Kepgub Bali No. 995/03-M/HK/2026), pembanding 2026 Rp3.207.459 (`ok`, Kepgub Bali No. 1011/03-M/HK/2025, 19 Des 2025), sumber dan tanggal 2026-12-20. Halaman menjelaskan UMR sebagai istilah populer, bukan istilah resmi. |
| Buka slug di luar tahap 1, misalnya `/id/tools/umk/kabupaten-buleleng`, `/id/tools/umk/kota-medan`, atau `/id/tools/umk/kota-surabaya-2027` | Memakai halaman 404 yang sudah ada dengan noindex; tidak ada canonical halaman wilayah baru dan tidak masuk sitemap. |

## Aturan

- **URL dan cakupan tahap 1.** Halaman daftar di `/id/tools/umk`. Halaman per wilayah di `/id/tools/umk/<slug>` untuk 15 UMK 2027 berstatus `ok` yang punya angka sendiri, ditambah DKI Jakarta dan Bali. Slug memakai nama wilayah atau provinsi dalam huruf kecil dan tanda hubung, tanpa tahun, misalnya `kota-surabaya`, `kabupaten-bekasi`, `dki-jakarta`, `bali`. Provinsi lain dan kabupaten `ikut_ump` hanya tampil di halaman daftar (UMK-001, UMK-002).
- **Data.** Sumber satu-satunya adalah CSV riset 20 Des 2026 dengan 116 baris: 94 `ok`, 7 `konflik_sumber`, 5 `diragukan`, dan 10 `ikut_ump`. CSV disalin apa adanya ke `src/data/upah-minimum/2027.csv` di repo ini (repo riset bersifat private dan tidak bisa dibaca tes), lalu dijadikan `src/data/upah-minimum/2027.json` dengan kolom CSV yang sama: `jenis`, `wilayah`, `provinsi`, `tahun`, `nominal` (string angka persis CSV atau `null` bila kosong), `verifikasi`, `jenis_sumber`, `dasar_hukum` (memuat nomor SK bila ada), `url_sumber`, `tanggal_akses`, `catatan`. File menyimpan metadata sumber riset dan tanggal 2026-12-20. Tidak boleh ada baris tambahan, baris hilang, atau angka yang berbeda dari salinan CSV (UMK-003).
- **Tidak ada jaringan.** Halaman, modul data, dan pencarian tidak memanggil `fetch`, `XMLHttpRequest`, atau `navigator.sendBeacon`; pencarian berjalan di browser (UMK-004).
- **Aturan tampil per status.**
  - `ok`: boleh tampil sebagai angka final dengan nomor SK bila ada, tautan sumber, dan tanggal data.
  - `konflik_sumber`: tidak tampil sebagai angka final sampai SK dicek; angka tahunnya disembunyikan atau diberi status belum final.
  - `diragukan`: tidak boleh tampil sebagai angka final; tampilkan "Belum ada SK resmi" atau sembunyikan angkanya.
  - `ikut_ump`: tampil sebagai "Tidak menetapkan UMK, berlaku UMP <provinsi> Rp<nominal UMP provinsi tahun sama>" memakai baris UMP provinsi yang `ok`; tidak ada nominal UMK sendiri.
  - Angka 2026 sebagai pembanding hanya boleh tampil bila baris 2026 berstatus `ok` dan punya nominal. Halaman wilayah tahap 1 menampilkan pembanding 2026 karena semua baris 2026 di sana berstatus `ok`; halaman daftar boleh menampilkannya hanya untuk baris 2026 yang `ok`. Baris 2026 berstatus `konflik_sumber`, `diragukan`, atau `ikut_ump` tidak menampilkan angka 2026, dan baris `ikut_ump` tidak memakai angka UMP provinsi 2026 sebagai pengganti.
  - Nominal berdesimal ditampilkan apa adanya tanpa pembulatan, misalnya `5659011.72` menjadi Rp5.659.011,72 dan `3100881.40` menjadi Rp3.100.881,40.
  - Setiap angka yang tampil menyertakan isi `dasar_hukum` apa adanya bila tidak kosong (nomor SK atau keterangan bahwa nomor SK belum ditemukan/terverifikasi), tautan `url_sumber`, dan tanggal `tanggal_akses` (2026-12-20). Bila `dasar_hukum` kosong, tampilkan keterangan bahwa nomor SK belum tersedia, bukan nomor karangan (UMK-005 sampai UMK-009).
- **Alias wilayah.** Kabupaten Bekasi memakai alias Cikarang di title dan H1, ditulis "Kabupaten Bekasi (Cikarang)". Alias lain hanya ditambah lewat keputusan owner (UMK-002).
- **Kenaikan.** Halaman wilayah menampilkan kenaikan dari 2026 ke 2027 dalam rupiah dan persen bila kedua baris berstatus `ok` dan punya nominal. Kenaikan dihitung dari data, tidak ditulis tangan. Rupiah mengikuti format desimal nominal; persen dibulatkan dua angka di belakang koma dengan koma desimal. Halaman daftar tidak wajib menampilkannya (UMK-016).
- **Istilah dan dasar hukum.** Halaman memakai UMR sebagai istilah populer di judul atau teks dan menjelaskan bahwa istilah resmi sekarang adalah UMP (upah minimum provinsi) dan UMK (upah minimum kabupaten/kota). Dasar hukum dari bahan riset: UU 27/2026 tentang Pelindungan Ketenagakerjaan (diundangkan 28 Okt 2026, LN 2026/179, mencabut UU 13/2003), Pasal 137 sampai 139, dengan pelaksana PP 36/2021 jo. PP 49/2025 dan pedoman surat Menaker No. B-M/209/HI.01.00/XI/2026 tanggal 16 Nov 2026. Batas penetapan 2027: UMP 21 Nov, UMSP 26 Nov, UMK 25 Nov, UMSK 30 Nov 2026, berlaku 1 Jan 2027. UMR bukan istilah hukum dan diganti UMP/UMK oleh Kepmenakertrans KEP-226/MEN/2000 (UMK-010).
- **CTA, JSON-LD, dan SEO.** Setiap halaman daftar dan halaman wilayah punya tautan ke `/id/tools/kalkulator-pph-21`, `/id/tools/kalkulator-thr`, `/id/tools/slip-gaji-online`, dan `/id/modules/hris`. JSON-LD valid dan tidak memuat klaim karangan seperti rating, review, award, penulis atau lembaga fiktif, atau angka yang tidak lolos aturan tampil. Hanya versi `/id`: daftar dan 17 halaman wilayah masuk `scripts/routes.cjs` (`ID_ONLY_PAGES`) dan `public/sitemap-id.xml` yang diedit tangan, tanpa hreflang EN/ZH. Jangan menjalankan `npm run sitemaps` (UMK-011 sampai UMK-013).
- **Halaman daftar.** Memuat 38 UMP 2027 dan 20 UMK 2027 prioritas, status yang diwajibkan aturan tampil (`diragukan`, `ikut_ump`, dan sumber/angka untuk `ok`), pencarian sisi klien untuk nama wilayah, provinsi, alias Cikarang, dan frasa "umr jakarta" serta "umr bali", dengan tautan hanya ke 17 halaman tahap 1 (UMK-014).
- **Copy.** Teks yang dibuat untuk halaman UMK tidak memuat em dash (UMK-015).
- **Rujukan invariant.** Semua aturan di atas diuji lewat `specification/umk-per-kota/invariants.md`, ID UMK-001 sampai UMK-016.

## Keputusan owner (20 Desember 2026)

- **Pembaruan data tahunan.** Setiap November, setelah batas penetapan UMP dan UMK lewat, riset ulang dilakukan dengan cara yang sama: per wilayah dari SK gubernur, JDIH, atau situs pemprov, dengan status verifikasi per baris. Hasilnya menjadi PR data (`src/data/upah-minimum/<tahun>.csv` dan `.json`) yang digabung setelah owner menyetujui. Tidak ada fetch saat halaman dibuka.
- **Tahap 2.** Wilayah ditambah per provinsi, karena satu SK memuat semua UMK satu provinsi. Urutan: Jawa Timur (termasuk Sidoarjo, Gresik, Pasuruan), Banten (termasuk Kabupaten Tangerang, Serang, Cilegon), lalu Jawa Tengah. Slug tanpa tahun dipertahankan.
- **Angka yang masih bisa berubah.** Tidak ada label khusus "dapat berubah", termasuk untuk UMP Bali dan Jawa Barat. Tanggal data dan nomor SK sudah ditampilkan; bila SK revisi terbit, data diperbarui lewat PR data dan perubahannya dicatat di `catatan`.

## Keputusan terbuka

Tidak ada.
