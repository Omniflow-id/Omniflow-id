import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
	bulanPenghargaan,
	bulanPesangon,
	hitungPesangon,
} from "../src/lib/tools/pesangon.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const ROUTE = "/id/tools/kalkulator-pesangon";

function hitung(extra = {}) {
	return hitungPesangon({
		alasan: "tutup-permanen",
		tanggalMulai: "2019-03-01",
		tanggalBerakhir: "2027-02-28",
		jenisUpah: "bulanan",
		upahPokok: 6_000_000,
		tunjanganTetap: 1_000_000,
		upahHarian: 0,
		rataRataSatuanHasil: 0,
		upahMinimum: 0,
		uangPisahDiatur: null,
		penggantianCuti: 0,
		ongkosPulang: 0,
		hakLain: 0,
		usahaMikroKecil: false,
		...extra,
	});
}

test("KP-001: batas tabel masa kerja Pasal 232 ayat 2 dan 3", () => {
	assert.deepEqual(
		[0, 1, 7, 8, 30].map(bulanPesangon),
		[1, 2, 8, 9, 9]
	);
	assert.deepEqual(
		[2, 3, 5, 6, 20, 21, 23, 24].map(bulanPenghargaan),
		[0, 2, 2, 3, 7, 8, 8, 10]
	);
	assert.equal(hitung().masaKerja.tahun, 8);
	const kurangSehari = hitung({ tanggalBerakhir: "2027-02-27" });
	assert.equal(kurangSehari.masaKerja.tahun, 7);
	assert.equal(kurangSehari.bulanPesangon, 8);
});

test("KP-002: faktor pengali per alasan PHK", () => {
	const tutup = hitung({ penggantianCuti: 500_000 });
	assert.equal(tutup.pesangon, 63_000_000);
	assert.equal(tutup.penghargaan, 31_500_000);
	assert.equal(tutup.uangPisah, 0);
	assert.equal(tutup.total, 95_000_000);

	const resign = hitung({ alasan: "mengundurkan-diri" });
	assert.equal(resign.pesangon + resign.penghargaan, 0);
	assert.equal(resign.uangPisah, 7_000_000);
	assert.equal(resign.uangPisahMinimum, true);
	assert.equal(
		hitung({ alasan: "mangkir", uangPisahDiatur: 2_500_000 }).uangPisah,
		2_500_000
	);

	const ditahan = hitung({ alasan: "ditahan-tidak-merugikan" });
	assert.equal(ditahan.pesangon, 0);
	assert.equal(ditahan.penghargaan, 21_000_000);

	const sakit = hitung({ alasan: "sakit-berkepanjangan" });
	assert.equal(sakit.pesangon, 126_000_000);
	assert.equal(sakit.penghargaan, 42_000_000);
});

test("KP-003: dasar upah harian dan satuan hasil", () => {
	assert.equal(
		hitung({ jenisUpah: "harian", upahHarian: 200_000 }).dasarUpah,
		6_000_000
	);
	const naik = hitung({
		jenisUpah: "satuan-hasil",
		rataRataSatuanHasil: 4_000_000,
		upahMinimum: 5_396_761,
	});
	assert.equal(naik.dasarUpah, 5_396_761);
	assert.equal(naik.dasarUpahMemakaiUpahMinimum, true);
	const tetap = hitung({
		jenisUpah: "satuan-hasil",
		rataRataSatuanHasil: 6_000_000,
		upahMinimum: 5_396_761,
	});
	assert.equal(tetap.dasarUpah, 6_000_000);
	assert.equal(tetap.dasarUpahMemakaiUpahMinimum, false);
});

test("KP-004: usaha mikro kecil tanpa total, input salah jadi galat", () => {
	assert.equal(hitung({ usahaMikroKecil: true }).total, null);
	for (const extra of [
		{ tanggalBerakhir: "2019-02-28" },
		{ tanggalMulai: "2019-02-30" },
		{ upahPokok: 0 },
		{ upahPokok: Number.NaN },
		{ penggantianCuti: -1 },
	]) {
		const r = hitung(extra);
		assert.equal(r.status, "invalid", JSON.stringify(extra));
		assert.equal(r.total, null);
	}
});

test("KP-005: rute, sitemap, hub, dan HTML prerender", () => {
	const count = (s, needle) => s.split(needle).length - 1;
	const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
	assert.equal(count(read("src/App.tsx"), `path="${ROUTE}"`), 1);
	assert.equal(
		count(read("scripts/routes.cjs"), '"/tools/kalkulator-pesangon"'),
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

	const file = path.join(ROOT, "dist", ROUTE.slice(1), "index.html");
	assert.ok(
		fs.existsSync(file),
		`Missing ${file}; jalankan npm run build:static`
	);
	const html = fs.readFileSync(file, "utf8");
	assert.match(html, /<title>[^<]*Kalkulator Pesangon/);
	assert.match(html, /<h1[^>]*>[^<]*Kalkulator Pesangon/);
	for (const href of [
		"/id/blog/uu-pelindungan-ketenagakerjaan-27-2026",
		"/id/tools/kalkulator-kompensasi-pkwt",
		"/id/tools/umk",
		"/id/modules/hris",
	]) {
		assert.ok(html.includes(`href="${href}"`), href);
	}
	assert.doesNotMatch(html, /hreflang="(en|zh)"/);
	for (const content of [
		html,
		read("src/pages/tools/KalkulatorPesangon.tsx"),
		read("src/lib/tools/pesangon.ts"),
	]) {
		assert.ok(!content.includes("\u2014"));
	}
});
