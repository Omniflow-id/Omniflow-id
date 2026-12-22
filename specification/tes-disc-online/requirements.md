# Tes DISC gratis di omniflow.id

Status: disetujui, sedang dibangun. K1 sampai K7 diputuskan owner 22 Des 2026. Dasar: Omniflow-id `82943d4`, Omniflow-Blog-v2 `c4f3cdf`, Omniflow-Profilex `94bd9f0`.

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
5. **Pengunjung** menekan Kirim. Halaman menunggu status `completed` (polling lewat Worker), lalu menampilkan hasil: gaya dominan dan gaya kedua dengan penjelasannya, plus CTA "Pakai tes ini untuk rekrutmen" ke `/id/modules/profilex`.
6. Kalau waktu habis, Profilex memfinalisasi jawaban tersimpan; halaman menampilkan pesan bahwa tes belum selesai.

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
- **Profilex** (`profilex.omniflow.id`): API ujian eksternal yang sudah ada (`specification/requirements.md` di repo Profilex, EXAM-001–016). Satu API client khusus "omniflow.id tools" dengan scope `invitations` + `exams:take` dan `callback_url` terdaftar. Tidak ada perubahan kode Profilex di pekerjaan ini.

## Aturan

Lihat [invariants.md](invariants.md) (`DISC-TOOL-001`–`DISC-TOOL-013`).

## Keputusan owner (22 Desember 2026)

- **K1 Soal.** Pakai DISC yang sudah ada di Profilex, yaitu asesmen bawaan `disc` dari `db/seeders/data/assessment/disc_questions.json`. Tidak ada soal baru dan tidak ada perubahan di Profilex. Owner memutuskan ini setelah diberi tahu bahwa ke-24 soalnya isinya sama dengan soal dari dump Colagio dan izin pakainya tidak tercatat di repo.
- **K2 Panjang tes.** Versi penuh apa adanya: 24 soal, 30 menit. Nama halaman "Tes DISC Gratis".
- **K3 Hasil.** Halaman menampilkan gaya dominan dan gaya kedua dari `result_code` Profilex, tanpa kode atau skor mentah. DISC bawaan Profilex hanya punya label dan ringkasan per gaya, tanpa daftar kekuatan dan area pengembangan, jadi dua bagian itu tidak ditampilkan. Penjelasan tiap gaya memakai teks halaman hasil Profilex (`helpers/assessmentPresentation.js`). Bila waktu habis, halaman menampilkan pesan bahwa tes belum selesai.
- **K4 Data dan retensi.** D1 menyimpan hash token sesi, `invitation_id`, persetujuan, dan hash IP. Baris sesi dihapus setelah 30 hari dan hash IP setelah satu hari oleh cron harian. Nama dan email dikirim ke Profilex dengan masa simpan 12 bulan. Peserta yang mencentang "boleh dihubungi" juga dikirim ke BeepBot. Owner menentukan organisasi Profilex pemilik undangan.
- **K5 Batas laju.** 3 tes per jaringan per jam (IPv6 dihitung per /64) dan 100 tes per 24 jam. `429` dari Profilex diteruskan dengan `Retry-After`.
- **K6 Webhook.** `https://api.omniflow.id/webhooks/profilex` memverifikasi tanda tangan lalu membalas `204`. Halaman membaca hasil lewat polling.
- **K7 Key.** `PROFILEX_API_KEY`, `PROFILEX_WEBHOOK_SECRET`, dan `TURNSTILE_SECRET_KEY` menjadi secret Worker. Nilainya tidak ditampilkan ke agent.

## Kesiapan yang sudah dicek (22 Desember 2026)

- API ujian eksternal menjawab di `profilex.omniflow.id` dan menolak permintaan tanpa key (`401`). Alur lengkap lolos dengan key asli dan peserta uji: 24 soal, 30 menit, hasil dua gaya, webhook dibalas `204`.
- Profilex membatasi 120 permintaan per menit per API client (`middlewares/integrationAuth.js`). Semua pengunjung omniflow.id memakai satu client, jadi batas ini dibagi bersama.
- Worker `Omniflow-Blog-v2` sudah live dengan D1 `omniflow-tools`, Turnstile, dan secret Profilex. Rate limiter bawaannya memakai periode 60 detik, jadi batas per jam dan per hari harus dihitung di D1.
- Form kontak hanya mengirim notifikasi ke BeepBot dan tidak menyimpan lead di D1.

## Keputusan terbuka

- Profilex belum punya penghapusan otomatis setelah 12 bulan. Data tes pertama jatuh tempo Desember 2027.
