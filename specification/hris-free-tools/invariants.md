# Invariants — Alat Gratis HRIS

| ID | Aturan | Cara verifikasi |
|---|---|---|
| `TOOLS-001` | THR untuk masa kerja >= 12 bulan penuh sama dengan `gajiPokok + tunjanganTetap` (Permenaker No. 6 Tahun 2016). | Unit test (`node --test`) |
| `TOOLS-002` | THR untuk masa kerja `1 <= bulan < 12` sama dengan `Math.round((bulan / 12) * (gajiPokok + tunjanganTetap))`. | Unit test (`node --test`) |
| `TOOLS-003` | THR untuk masa kerja `< 1` bulan bernilai `0` dengan status `ineligible`. | Unit test (`node --test`) |
| `TOOLS-004` | Input THR negatif, non-finite, atau `NaN` mengembalikan status `invalid` dan tidak pernah menghasilkan `NaN`/`Infinity`. | Unit test (`node --test`) |
| `TOOLS-005` | Pada slip gaji, `gajiBersih === totalPendapatan - totalPotongan`, dan tiap baris pendapatan/potongan negatif terdeteksi sebagai invalid tanpa `NaN`. | Unit test (`node --test`) |
| `TOOLS-006` | Seluruh kalkulasi 100% client-side: tidak ada `fetch`, `XMLHttpRequest`, atau pengiriman data input ke server di `src/lib/tools/` dan `src/pages/tools/`. | Review kode + grep statis |
| `TOOLS-007` | Rute `/id/tools`, `/id/tools/kalkulator-thr`, dan `/id/tools/slip-gaji-online` masuk `sitemap-id.xml` dan prerender **tanpa** `hreflang="en"` atau `hreflang="zh"` yang mengarah ke 404. | Unit test / cek sitemap + `SEOHead.tsx` |
| `TOOLS-008` | Build TypeScript, Biome lint, unit test, dan build statis/prerender berhasil untuk rute baru (dengan `<title>`, canonical, `h1` tunggal, dan teks asli). | `npm run lint`, `npm run build`, `npm run build:static` |
