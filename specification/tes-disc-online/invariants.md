# Invariant tes DISC gratis

| ID | Aturan | Cara cek |
|---|---|---|
| DISC-TOOL-001 | API key Profilex hanya ada di secret Worker; tidak muncul di bundle omniflow.id, respons Worker, log, atau repo. | grep build `dist/` dan respons Worker; unit test Worker memastikan header `Authorization` tidak diteruskan ke klien |
| DISC-TOOL-002 | Worker tidak memanggil Profilex sebelum ada nama, email valid, persetujuan pemrosesan data, dan Turnstile yang lolos. | unit test Worker: tiap syarat hilang → `422`/`403`, mock Profilex tidak terpanggil |
| DISC-TOOL-003 | Satu token sesi terikat ke tepat satu undangan; start berulang dan reload mengembalikan percobaan dan `deadline_at` yang sama. | unit test Worker dengan mock Profilex: start dua kali → `invitation_id` dan tenggat identik |
| DISC-TOOL-004 | Token sesi lain atau token acak tidak bisa membaca soal, jawaban, atau hasil sesi mana pun. | unit test Worker: token salah → `404` tanpa body data |
| DISC-TOOL-005 | Halaman tidak menampilkan atau menyimpan pemetaan opsi ke trait DISC, kunci, atau skor mentah. | review kode + test: render hasil hanya dari field yang disetujui di K3 |
| DISC-TOOL-006 | Autosave meneruskan `expected_revision` dan `Idempotency-Key`; pada `revision_conflict` halaman memuat snapshot terbaru sebelum menyimpan lagi, tanpa kehilangan jawaban lokal yang belum tersimpan. | unit test logika sinkronisasi di `src/lib/tools/` |
| DISC-TOOL-007 | Hitung mundur dihitung dari `server_now`/`deadline_at` Profilex, bukan jam browser. | unit test: jam browser digeser ±10 menit → sisa waktu tetap sama |
| DISC-TOOL-008 | Batas laju per IP dan per hari ditegakkan di Worker; lewat batas → `429` dengan `Retry-After`, Profilex tidak dipanggil. | unit test Worker |
| DISC-TOOL-009 | Nama dan email tidak ditulis ke log Worker atau analytics; hanya dikirim ke Profilex, dan ke BeepBot bila peserta bersedia dihubungi. D1 tidak menyimpannya. | grep kode logging + test log Worker |
| DISC-TOOL-010 | Lead hanya ditandai "boleh dihubungi" bila centang opsional dicentang; default tidak. | unit test Worker |
| DISC-TOOL-011 | `/id/tools/tes-disc-online` ada di `sitemap-id.xml` dan prerender tanpa `hreflang` EN/ZH; title ≤60, description ≤155 karakter. | perluas `tests/hris-tools.test.mjs` (pola TOOLS-007) |
| DISC-TOOL-012 | Kartu tes DISC di hub `/id/tools` tidak membawa klaim "100% di browser"/"data tidak dikirim ke server"; kalkulator THR dan slip gaji tetap lolos TOOLS-001–007. | test hub + `node --test tests/` |
| DISC-TOOL-013 | `429` atau `503` dari Profilex diteruskan dengan `Retry-After`; jawaban yang belum tersimpan tetap ada di halaman dan dikirim ulang. | unit test Worker + unit test logika sinkronisasi di `src/lib/tools/` |
