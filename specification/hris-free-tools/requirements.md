# Alat Gratis HRIS (Hub, Kalkulator THR, Slip Gaji Online)

## Tujuan
Menambah pintu masuk trafik organik berbahasa Indonesia untuk `omniflow.id`
dengan meniru pola alat gratis kompetitor HRIS (`talenta.co/tool-gratis/`):
hub `/id/tools`, **Kalkulator THR** (`/id/tools/kalkulator-thr`), dan
**Slip Gaji Online** (`/id/tools/slip-gaji-online`). Seluruh kalkulasi berjalan
100% di browser (tanpa login, tanpa backend, tanpa menyimpan atau mengirim data
karyawan ke server).

## Di luar scope
- Kalkulator PPh 21 (TER PP 58/2023) — dikerjakan di PR terpisah agar aturan
  bracket diverifikasi sendiri.
- Mini tes DISC Profilex — dikerjakan di PR terpisah.
- Halaman UMR/UMK per kota — menunggu sumber data resmi SK Gubernur 2026.
- Artikel pilar `crm adalah` dan perubahan copy modul `XRM`/`Profilex`.
- Versi bahasa Inggris/Mandarin (`/en/tools`, `/zh/tools`), backend/database,
  penyimpanan ke server, atau tracking input pengguna.

## Aktor dan alur
- **Pengunjung (HR, pemilik UMKM, karyawan)** membuka `/id/tools` (dari tautan
  di Footer atau halaman `/id/modules/hris`) atau langsung masuk lewat Google.
- **Kalkulator THR:** isi gaji pokok, tunjangan tetap (opsional), dan masa
  kerja (bulan penuh); hasil THR tampil otomatis beserta dasar aturan
  Permenaker No. 6 Tahun 2016 dan tombol salin/cetak ringkasan.
- **Slip Gaji Online:** isi info perusahaan, karyawan, periode, baris
  pendapatan, dan baris potongan (bisa tambah/hapus baris); total kotor, total
  potongan, dan gaji bersih (*take home pay*) terhitung otomatis. Tombol
  **Cetak / Simpan PDF** mencetak hanya dokumen slip gaji yang rapi (header &
  footer situs disembunyikan saat print).

## Contoh konkret
| Input / situasi | Hasil yang diharapkan |
|---|---|
| THR: gaji pokok Rp6.000.000, tunjangan tetap Rp1.000.000, masa kerja 12 bulan | THR penuh: **Rp7.000.000** |
| THR: gaji pokok Rp6.000.000, tunjangan tetap Rp0, masa kerja 6 bulan | THR proporsional: `6 / 12 × 6.000.000` = **Rp3.000.000** |
| THR: gaji pokok Rp5.000.000, masa kerja 0 bulan | Tidak berhak: **Rp0** (keterangan masa kerja < 1 bulan) |
| THR: gaji negatif, masa kerja negatif, atau non-angka | Status `invalid` dengan pesan error bahasa Indonesia, bukan `NaN` |
| Slip gaji: pendapatan [Gaji Pokok 5.000.000, Tunjangan 1.000.000], potongan [BPJS 200.000] | Kotor **Rp6.000.000**, Potongan **Rp200.000**, Bersih **Rp5.800.000** |
| Slip gaji: baris dengan nilai kosong/negatif atau 0 baris | Nilai kosong dihitung Rp0; nilai negatif ditandai error validasi |
| Ganti bahasa di `LanguageSwitcher` saat berada di `/id/tools/...` | Arahkan ke `/${lang}` (bukan `/en/tools/...` yang 404) |

## Aturan
Lihat [invariants.md](invariants.md) (`TOOLS-001` sampai `TOOLS-008`).

## Keputusan terbuka
- Tidak ada untuk batch ini. Penambahan tautan Header utama sengaja tidak
  dilakukan agar navigasi desktop/mobile eksisting tidak padat; akses lewat
  Footer (saat di `/id`) dan blok alat gratis di `/id/modules/hris`.
