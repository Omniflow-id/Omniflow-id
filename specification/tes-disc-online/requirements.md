# Tes DISC gratis di omniflow.id

Status: draf untuk review owner, 20 Des 2026, K1 dan K2 diperbarui 22 Des 2026. Dasar: Omniflow-id `82943d4`, Omniflow-Blog-v2 `c4f3cdf`, Omniflow-Profilex `94bd9f0`.

## Tujuan

Pengunjung omniflow.id bisa mengerjakan tes DISC gratis di `/id/tools/tes-disc-online` dan langsung melihat gaya kerjanya. Soal, timer, dan skor datang dari Profilex lewat API ujian eksternal, jadi hasilnya sama dengan yang dipakai pelanggan Profilex. Halaman ini menarik pencari `tes disc online` (590/bln) dan `psikotes online` (8.100/bln), lalu mengarahkan HR yang tertarik ke `/id/modules/profilex`. Pengguna cukup mengenal satu merek: Omniflow.

## Di luar scope

- Versi EN/ZH halaman ini.
- Instrumen lain (MBTI, Big Five, RIASEC, tes kemampuan) dan rangkaian beberapa tes.
- Perubahan scorer, bank soal, atau norma DISC di Profilex.
- Kirim hasil lewat email, unduh PDF, akun atau login pengguna.
- Pembayaran atau versi berbayar.
- Dashboard HR untuk melihat hasil pengunjung.
- Mengubah kalkulator THR dan slip gaji yang sudah ada.

## Aktor dan alur

1. **Pengunjung** membuka `/id/tools/tes-disc-online`, membaca penjelasan singkat (jumlah soal, durasi, cara menjawab paling/kurang sesuai), lalu mengisi nama, email, dan centang persetujuan pemrosesan data. Centang kedua (boleh dihubungi tim Omniflow) opsional.
2. **Halaman** mengirim form ke **api.omniflow.id** (Worker `Omniflow-Blog-v2`). Worker memeriksa Turnstile, batas laju per IP, dan persetujuan, lalu membuat undangan Profilex `delivery_mode: external` dengan API key milik Worker. Worker membuat `external_id` acak, menyimpan pemetaan sesi → `invitation_id` di D1, dan mengembalikan token sesi ke browser.
3. **Pengunjung** menekan Mulai. Worker memanggil `exam/start`; halaman menampilkan soal `most_least` dan hitung mundur dari `server_now` dan `deadline_at`.
4. Setiap pasangan jawaban lengkap disimpan otomatis lewat Worker (`PATCH exam/answers` dengan `expected_revision` dan `Idempotency-Key`). Muat ulang halaman atau tutup tab lalu kembali: sesi dilanjutkan dari snapshot Profilex.
5. **Pengunjung** menekan Kirim. Halaman menunggu status `completed` (polling lewat Worker), lalu menampilkan hasil: gaya dominan dan penjelasan dari konten diagnostik Profilex, plus CTA "Pakai tes ini untuk rekrutmen" ke `/id/modules/profilex`.
6. Kalau waktu habis, Profilex memfinalisasi jawaban tersimpan; halaman menampilkan hasil atau pesan `timed_out_empty`.

## Contoh konkret

| Situasi | Hasil |
|---|---|
| Pengunjung mengisi nama, email, centang persetujuan, lolos Turnstile | Undangan dibuat, tombol Mulai aktif |
| Persetujuan pemrosesan data tidak dicentang | Tombol Mulai nonaktif; Worker menolak dengan `422` bila dipanggil langsung, tanpa memanggil Profilex |
| Pengunjung reload di soal 10 | Soal 1–10 yang sudah tersimpan tetap terisi, sisa waktu sama dengan Profilex |
| Dua tab mengirim jawaban bersamaan | Satu tersimpan; tab lain membaca snapshot terbaru (`revision_conflict`) lalu melanjutkan |
| Kirim saat ada pasangan belum lengkap | Pesan "lengkapi soal X", tes masih terbuka |
| Token sesi orang lain dipakai | `404`, tanpa soal atau hasil |
| IP yang sama memulai tes ke-N+1 dalam 1 jam | `429` dengan `Retry-After` |
| Profilex down saat start | Pesan "coba lagi beberapa menit", tidak ada undangan yatim di D1 |

## Arsitektur yang diusulkan

- **omniflow.id** (repo Omniflow-id): halaman React di `src/pages/tools/`, kartu di hub `/id/tools`, sitemap `sitemap-id.xml`, prerender. Halaman ini memanggil api.omniflow.id, jadi kartu dan badge hub "Data tidak dikirim ke server" tidak berlaku untuknya.
- **api.omniflow.id** (repo Omniflow-Blog-v2, Hono + Cloudflare Workers): route baru `/api/tools/disc/*` (start, exam, answers, submit, result), tabel D1 sesi, secret `PROFILEX_API_KEY` lewat `wrangler secret`, Turnstile, rate limit. Pola mengikuti `src/routes/contact-leads.ts`.
- **Profilex** (`profilex.omniflow.id`): API ujian eksternal yang sudah ada (`specification/requirements.md` di repo Profilex, EXAM-001–016). Satu API client khusus "omniflow.id tools" dengan scope `invitations` + `exams:take` dan `callback_url` terdaftar. Tidak ada perubahan kode Profilex di pekerjaan ini kecuali keputusan K3/K4 menuntutnya.

## Aturan

Lihat [invariants.md](invariants.md) (`DISC-TOOL-001`–`DISC-TOOL-012`).

## Keputusan terbuka

1. **K1 Hak cipta instrumen (penghalang rilis publik).** Dicek 22 Des 2026 di Profilex `94bd9f0`:
   - API ujian eksternal melayani DISC bawaan, `db/seeders/data/assessment/disc_questions.json` (24 soal). Seeder melewati `imported/disc.json` karena kode `disc` milik asesmen bawaan. Isi DB produksi belum dicek.
   - Ke-24 soal bawaan isinya sama, berurutan, dengan 24 soal di `imported/disc.json` yang berasal dari dump Colagio. Yang berbeda hanya terjemahannya. Jadi keduanya bersumber dari instrumen yang sama, dan asal maupun izin pakainya tidak tercatat di repo.
   - Memakai DISC bawaan karena itu tidak menyelesaikan soal hak cipta.

   Pilihan:
   - **A (rekomendasi).** Tulis 24 kelompok pernyataan sendiri untuk model DISC, simpan sebagai versi baru di Profilex, dan minta psikolog meninjaunya sebelum rilis. Butuh spec dan pekerjaan terpisah di Profilex.
   - **B.** Rilis tes Big Five dulu. API eksternal sudah mendukung `bigfive` 50 soal, dan catatan Profilex menyebut sumbernya IPIP. Halaman mengejar `psikotes online`, bukan `tes disc online`. Spec ini harus diubah karena Big Five sekarang di luar scope.
   - **C.** Owner menunjukkan bukti hak pakai untuk 24 soal yang ada, lalu spec ini jalan tanpa perubahan.
2. **K2 "Mini" atau penuh.** API melayani tes `disc` apa adanya (24 soal, timer dari konfigurasi Profilex). Rekomendasi: pakai versi penuh dan beri nama "Tes DISC Gratis", karena memotong soal mengubah validitas skor dan butuh kerja di Profilex.
3. **K3 Hasil yang ditampilkan.** Rekomendasi: gaya dominan + gaya pendukung + penjelasan dari konten diagnostik Profilex (commit `94bd9f0`), tanpa angka skor mentah. Ini juga keputusan terbuka #3 di spec API Profilex.
4. **K4 Data dan retensi.** Nama dan email tersimpan di Profilex (undangan) dan D1 (lead). Rekomendasi: lead dengan persetujuan "boleh dihubungi" masuk alur lead yang sama dengan form kontak; tanpa centang itu tidak di-follow-up. Tentukan masa simpan data (usulan 12 bulan) dan siapa pemilik org Profilex tempat undangan ini dibuat.
5. **K5 Batas laju.** Usulan 3 tes per IP per jam dan 200 tes per hari total; sesuaikan setelah cek kuota Cloudflare gratis (skill `cloudflare-free-quota`) dan kapasitas Profilex di Lentera.
6. **K6 Webhook atau polling.** `callback_url` wajib saat membuat undangan. Rekomendasi: daftarkan `https://api.omniflow.id/webhooks/profilex` (verifikasi tanda tangan), tetapi halaman tetap membaca hasil lewat polling agar tidak bergantung pada webhook.
7. **K7 API key.** Owner membuat API client Profilex dan memasang key sebagai secret Worker. Agent tidak melihat nilainya.
