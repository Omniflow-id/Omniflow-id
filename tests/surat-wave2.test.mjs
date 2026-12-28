import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { PRICE_COMPARISONS } from "../src/lib/priceComparisons.ts";
import { hariKerjaSebelum } from "../src/lib/tools/letter-common.ts";
import { buildQuotation } from "../src/lib/tools/quotation.ts";
import { buildTerminationLetter } from "../src/lib/tools/termination-letter.ts";
import { buildWarningLetter } from "../src/lib/tools/warning-letter.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const html = (route) => read(path.join("dist", route.slice(1), "index.html"));

const DASAR = {
	namaPerusahaan: "PT Uji",
	tempatSurat: "Jakarta",
	namaKaryawan: "Budi",
	jabatan: "Staf",
	namaPenandatangan: "Siti",
	jabatanPenandatangan: "Manajer HRD",
};
const sp = (extra = {}) =>
	buildWarningLetter({
		...DASAR,
		tingkat: 1,
		tanggalSurat: "2027-01-11",
		pelanggaran: "terlambat empat kali.",
		tanggalPelanggaran: "2027-01-08",
		masaBerlakuBulan: 6,
		...extra,
	});
const phk = (extra = {}) =>
	buildTerminationLetter({
		...DASAR,
		alasan: "tutup-permanen",
		tanggalSurat: "2027-02-01",
		tanggalBerakhir: "2027-02-19",
		tanggalBipartit: "2027-01-25",
		...extra,
	});

test("SP-001: masa berlaku dan urutan SP", () => {
	assert.equal(sp().berlakuSampai, "2027-07-10");
	assert.match(sp({ tingkat: 2 }).errors.join(), /Tanggal SP 1 wajib diisi/);
	const masih = { tingkat: 2, tanggalSpSebelumnya: "2026-07-12" };
	assert.deepEqual(sp(masih).warnings, []);
	assert.match(
		sp({ ...masih, tanggalSpSebelumnya: "2026-07-11" }).warnings[0],
		/sudah berakhir pada 10 Januari 2027/
	);
	assert.match(
		sp({ tingkat: 3, tanggalSpSebelumnya: "2026-12-01" }).letter.isi.join(" "),
		/Surat Peringatan II tertanggal 1 Desember 2026.*pemutusan hubungan kerja/s
	);
});

test("SP-002: tanggal yang salah urut tidak menghasilkan surat", () => {
	for (const extra of [
		{ tanggalPelanggaran: "2027-01-12" },
		{ tanggalSurat: "2027-02-30" },
		{ tingkat: 2, tanggalSpSebelumnya: "2027-01-11" },
		{ masaBerlakuBulan: 7 },
	])
		assert.equal(sp(extra).letter, null, JSON.stringify(extra));
});

test("PHK-001: batas 14 hari kerja melewati akhir pekan", () => {
	assert.equal(hariKerjaSebelum("2027-02-01", "2027-02-19"), 14);
	assert.deepEqual(phk().warnings, []);
	assert.match(phk({ tanggalBerakhir: "2027-02-18" }).warnings[0], /13 hari/);
});

test("PHK-002: hak dan perundingan mengikuti alasan", () => {
	assert.match(phk().letter.isi.join(" "), /Pasal 238 UU 27\/2026/);
	assert.match(phk({ tanggalBipartit: "" }).warnings[0], /Pasal 228/);
	const pensiun = phk({ alasan: "pensiun" });
	assert.deepEqual(pensiun.warnings, []);
	assert.match(pensiun.letter.isi.join(" "), /uang pesangon 2 kali/);
	assert.doesNotMatch(pensiun.letter.isi.join(" "), /bipartit/);
	assert.equal(phk({ tanggalBerakhir: "2027-01-31" }).letter, null);
});

test("SPH-001: total dan pajak dibulatkan, isian kosong ditolak", () => {
	const buat = (extra = {}) =>
		buildQuotation({
			...DASAR,
			tanggalSurat: "2027-01-11",
			namaPenerima: "Andi",
			barang: [
				{ id: "a", nama: "Kabel", jumlah: 2.5, satuan: "m", harga: 3_333 },
			],
			pajakPersen: 11,
			berlakuHari: 14,
			...extra,
		});
	const { subtotal, pajak, total } = buat().letter;
	assert.deepEqual([subtotal, pajak, total], [8_333, 917, 9_250]);
	assert.match(
		buat({ pajakPersen: null }).letter.isi[1],
		/belum termasuk pajak/
	);
	const kosong = {
		id: "a",
		nama: "",
		jumlah: Number.NaN,
		satuan: "",
		harga: Number.NaN,
	};
	assert.equal(buat({ barang: [kosong] }).errors.length, 3);
	assert.equal(buat({ barang: [] }).letter, null);
});

test("WAVE2-001: halaman baru punya WhatsApp, tanpa em dash, dan tanpa lawan bahasa", () => {
	const routes = [
		"/id/tools/surat-peringatan",
		"/id/tools/surat-phk",
		"/id/tools/surat-penawaran-harga",
		"/id/tools/invoice",
		...PRICE_COMPARISONS.map(({ slug }) => `/id/perbandingan/${slug}`),
	];
	for (const route of routes) {
		const main = html(route).match(/<main[\s\S]*<\/main>/)[0];
		assert.match(main, /href="https:\/\/wa\.me\/6282125609413\?text=/, route);
		assert.ok(!main.includes("\u2014"), route);
		assert.ok(
			read("public/sitemap-id.xml").includes(
				`<loc>https://omniflow.id${route}</loc>`
			),
			route
		);
		assert.doesNotMatch(
			html(route),
			/hrefLang="en" href="[^"]*\/en\/(?:tools|perbandingan)/i
		);
	}
});

test("WAVE2-002: CTA WhatsApp di UMK dan gaji bersih", () => {
	const umk = html("/id/tools/umk/kabupaten-bekasi");
	const link = umk.match(/https:\/\/wa\.me\/6282125609413\?text=([^"]+)/)[1];
	assert.match(
		decodeURIComponent(link),
		/UMK Kabupaten Bekasi \(Cikarang\) 2027 sebesar Rp6\.427\.656/
	);
	assert.match(
		umk,
		/Konsultasi Payroll Kabupaten Bekasi \(Cikarang\) via WhatsApp/
	);
	const gaji = html("/id/tools/kalkulator-gaji-bersih");
	const pesan = decodeURIComponent(
		gaji.match(/https:\/\/wa\.me\/6282125609413\?text=([^"]+)/)[1]
	);
	assert.doesNotMatch(pesan, /\d/);
});
