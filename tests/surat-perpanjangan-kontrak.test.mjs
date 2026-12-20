import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
	akhirPerpanjanganSatuTahun,
	buildContractExtensionLetter,
} from "../src/lib/tools/contract-extension-letter.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const ROUTE = "/id/tools/surat-perpanjangan-kontrak";

function surat(extra = {}) {
	return buildContractExtensionLetter({
		jenis: "perpanjang",
		namaPerusahaan: "PT Uji",
		tempatSurat: "Jakarta",
		tanggalSurat: "2027-01-04",
		namaKaryawan: "Budi",
		jabatan: "Staf",
		tanggalBerakhir: "2027-01-31",
		perpanjanganKe: 1,
		perpanjanganBerakhir: "2028-01-31",
		sertakanKompensasi: true,
		mintaSerahTerima: false,
		namaPenandatangan: "Siti",
		jabatanPenandatangan: "Manajer HRD",
		...extra,
	});
}

const kode = (r) => r.warnings.map((w) => w.code).sort();

test("SPK-001: peringatan pemberitahuan tepat di batas 7 hari, hanya untuk perpanjangan", () => {
	const tepat = surat({ tanggalSurat: "2027-01-24" });
	assert.equal(tepat.status, "valid");
	assert.equal(tepat.hariSebelumBerakhir, 7);
	assert.equal(tepat.batasPemberitahuan, "2027-01-24");
	assert.deepEqual(kode(tepat), []);

	const telat = surat({ tanggalSurat: "2027-01-25" });
	assert.deepEqual(kode(telat), ["pemberitahuan"]);
	assert.match(telat.warnings[0].message, /24 Januari 2027/);

	const tidak = surat({
		jenis: "tidak-diperpanjang",
		tanggalSurat: "2027-01-30",
		perpanjanganBerakhir: "",
	});
	assert.equal(tidak.status, "valid");
	assert.deepEqual(kode(tidak), []);
	assert.equal(tidak.perpanjanganMulai, null);
	assert.match(tidak.letter.teks, /tidak diperpanjang/);
	assert.doesNotMatch(tidak.letter.teks, /rencana perpanjangan/);
});

test("SPK-002: batas 1 tahun per perpanjangan mengikuti hari terakhir bulan", () => {
	assert.equal(surat().perpanjanganMulai, "2027-02-01");
	assert.deepEqual(kode(surat()), []);
	assert.deepEqual(kode(surat({ perpanjanganBerakhir: "2028-02-01" })), [
		"lama-perpanjangan",
	]);

	assert.equal(akhirPerpanjanganSatuTahun("2028-02-28"), "2029-02-27");
	const kabisat = surat({
		tanggalSurat: "2028-02-01",
		tanggalBerakhir: "2028-02-28",
		perpanjanganBerakhir: "2029-02-28",
	});
	assert.equal(kabisat.perpanjanganMulai, "2028-02-29");
	assert.deepEqual(kode(kabisat), ["lama-perpanjangan"]);
});

test("SPK-003: urutan tanggal yang salah jadi galat, bukan surat", () => {
	const kasus = [
		[{ tanggalBerakhir: "2027-01-03" }, /lebih awal dari tanggal surat/],
		[{ perpanjanganBerakhir: "2027-01-31" }, /harus setelah tanggal berakhir/],
		[{ batasKonfirmasi: "2027-02-01" }, /Batas konfirmasi harus di antara/],
		[{ tanggalSurat: "2027-02-30" }, /Tanggal surat tidak valid/],
		[{ perpanjanganBerakhir: "" }, /perpanjangan wajib diisi/],
	];
	for (const [extra, pesan] of kasus) {
		const r = surat(extra);
		assert.equal(r.status, "invalid", JSON.stringify(extra));
		assert.equal(r.letter, null);
		assert.match(r.message ?? "", pesan);
	}
});

test("SPK-005: permohonan karyawan ditulis dari pihak karyawan", () => {
	const r = surat({
		jenis: "lamaran",
		namaPenandatangan: "",
		tanggalSurat: "2027-01-28",
		batasKonfirmasi: "2027-02-15",
	});
	assert.equal(r.status, "valid");
	assert.deepEqual(kode(r), []);
	assert.equal(r.letter.kopSurat, false);
	assert.equal(r.letter.penandatangan.nama, "Budi");
	assert.deepEqual(r.letter.penerimaBaris, ["Manajer HRD", "PT Uji"]);
	assert.match(r.letter.teks, /Hormat saya,/);
	assert.doesNotMatch(r.letter.teks, /Hormat kami|Mohon sampaikan persetujuan/);
	assert.deepEqual(
		kode(surat({ jenis: "lamaran", perpanjanganBerakhir: "2028-02-01" })),
		["lama-perpanjangan"]
	);
	assert.match(
		surat({ jenis: "lamaran", jabatanPenandatangan: "" }).message ?? "",
		/Jabatan penerima surat wajib diisi/
	);
});

test("SPK-004: rute, sitemap, hub, dan HTML prerender", () => {
	const count = (s, needle) => s.split(needle).length - 1;
	const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
	assert.equal(count(read("src/App.tsx"), `path="${ROUTE}"`), 1);
	assert.equal(
		count(read("scripts/routes.cjs"), '"/tools/surat-perpanjangan-kontrak"'),
		1
	);
	assert.equal(
		count(
			read("public/sitemap-id.xml"),
			`<loc>https://omniflow.id${ROUTE}</loc>`
		),
		1
	);
	assert.ok(read("src/pages/tools/index.tsx").includes(`slug: "${ROUTE}"`));
	for (const map of ["public/sitemap-en.xml", "public/sitemap-zh.xml"]) {
		assert.ok(!read(map).includes("surat-perpanjangan-kontrak"), map);
	}

	const file = path.join(ROOT, "dist", ROUTE.slice(1), "index.html");
	assert.ok(
		fs.existsSync(file),
		`Missing ${file}; jalankan npm run build:static`
	);
	const html = fs.readFileSync(file, "utf8");
	assert.match(html, /<title>[^<]*Surat Perpanjangan Kontrak Kerja/);
	assert.match(html, /<h1[^>]*>[^<]*Surat Perpanjangan Kontrak Kerja/);
	assert.match(
		html,
		/Pemberitahuan Perpanjangan Perjanjian Kerja Waktu Tertentu/
	);
	assert.match(
		html,
/Pemberitahuan Berakhirnya Perjanjian Kerja Waktu Tertentu/
	);
	assert.match(html, /Permohonan Perpanjangan Perjanjian Kerja Waktu Tertentu/);
	for (const href of [
		"/id/tools/kalkulator-kompensasi-pkwt",
		"/id/blog/aturan-pkwt-uu-27-2026",
		"/id/blog/pkwt-dan-pkwtt",
		"/id/modules/hris",
	]) {
		assert.ok(html.includes(`href="${href}"`), href);
	}
	assert.doesNotMatch(html, /hreflang="(en|zh)"/);
	for (const content of [
		html,
		read("src/pages/tools/SuratPerpanjanganKontrak.tsx"),
		read("src/lib/tools/contract-extension-letter.ts"),
	]) {
		assert.ok(!content.includes("\u2014"));
	}
});
