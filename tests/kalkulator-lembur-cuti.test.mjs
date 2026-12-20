import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { akhirCutiMelahirkan, hitungCuti } from "../src/lib/tools/cuti.ts";
import { hitungLembur } from "../src/lib/tools/lembur.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

function lembur(baris, extra = {}) {
	return hitungLembur({
		sistemKerja: "5-hari",
		jenisUpah: "bulanan",
		upahPokok: 5_000_000,
		tunjanganTetap: 190_000,
		tunjanganTidakTetap: 0,
		upahHarian: 0,
		rataRataSatuanHasil: 0,
		upahMinimum: 0,
		baris,
		...extra,
	});
}

const kali = (sistemKerja, jenisHari, jam) =>
	lembur([{ jenisHari, jam, jumlahHari: 1 }], { sistemKerja }).baris[0]
		?.kaliUpahSejam;

test("LC-001: batas tabel tarif lembur hari istirahat dan libur", () => {
	assert.equal(kali("5-hari", "hari-libur", 8), 16);
	assert.equal(kali("5-hari", "hari-libur", 9), 19);
	assert.equal(kali("5-hari", "hari-libur", 12), 31);
	assert.equal(kali("6-hari", "hari-libur", 7), 14);
	assert.equal(kali("6-hari", "hari-libur", 8), 17);
	assert.equal(kali("6-hari", "hari-libur", 11), 29);
	assert.equal(kali("6-hari", "libur-hari-terpendek", 5), 10);
	assert.equal(kali("6-hari", "libur-hari-terpendek", 6), 13);
	assert.equal(kali("6-hari", "libur-hari-terpendek", 9), 25);
	for (const [sistem, jenis, jam] of [
		["5-hari", "hari-libur", 13],
		["6-hari", "hari-libur", 12],
		["6-hari", "libur-hari-terpendek", 10],
		["5-hari", "libur-hari-terpendek", 1],
	]) {
		const r = lembur([{ jenisHari: jenis, jam, jumlahHari: 1 }], {
			sistemKerja: sistem,
		});
		assert.equal(r.status, "invalid", `${sistem} ${jenis} ${jam}`);
	}
});

test("LC-002: lembur hari kerja 1,5 lalu 2 kali, peringatan di atas 4 jam", () => {
	const r = lembur([{ jenisHari: "hari-kerja", jam: 3, jumlahHari: 4 }]);
	assert.equal(r.upahSejam, 30_000);
	assert.equal(r.baris[0].nilai, 660_000);
	assert.deepEqual(r.peringatan, []);
	const panjang = lembur([{ jenisHari: "hari-kerja", jam: 5, jumlahHari: 1 }]);
	assert.equal(panjang.status, "valid");
	assert.equal(panjang.baris[0].kaliUpahSejam, 9.5);
	assert.equal(panjang.peringatan.length, 1);
	assert.equal(
		lembur([{ jenisHari: "hari-kerja", jam: 1.5, jumlahHari: 1 }]).status,
		"invalid"
	);
});

test("LC-003: dasar upah harian, satuan hasil, dan cek 75%", () => {
	const harian = (sistemKerja) =>
		lembur([{ jenisHari: "hari-kerja", jam: 1, jumlahHari: 1 }], {
			jenisUpah: "harian",
			upahHarian: 200_000,
			sistemKerja,
		}).upahSebulan;
	assert.equal(harian("6-hari"), 5_000_000);
	assert.equal(harian("5-hari"), 4_200_000);
	const naik = lembur([{ jenisHari: "hari-kerja", jam: 1, jumlahHari: 1 }], {
		jenisUpah: "satuan-hasil",
		rataRataSatuanHasil: 4_000_000,
		upahMinimum: 5_190_000,
	});
	assert.equal(naik.upahSebulan, 5_190_000);
	assert.equal(naik.upahSebulanMemakaiUpahMinimum, true);
	const kecil = lembur([{ jenisHari: "hari-kerja", jam: 1, jumlahHari: 1 }], {
		upahPokok: 3_000_000,
		tunjanganTetap: 0,
		tunjanganTidakTetap: 2_000_000,
	});
	assert.equal(kecil.upahSebulan, 3_000_000);
	assert.equal(kecil.dasar75Persen, 3_750_000);
	assert.equal(
		lembur([{ jenisHari: "hari-kerja", jam: 1, jumlahHari: 1 }], {
			tunjanganTidakTetap: 500_000,
		}).dasar75Persen,
		null
	);
});

function cuti(extra = {}) {
	return hitungCuti({
		tanggalMulai: "2021-03-01",
		tanggalAcuan: "2027-01-15",
		hakCutiTahunan: 12,
		cutiTerpakai: 4,
		sisaTahunLalu: 0,
		sistemKerja: "5-hari",
		upahPokok: 6_000_000,
		tunjanganTetap: 300_000,
		...extra,
	});
}

test("LC-004: hak cuti tahunan, periode, istirahat panjang, uang pengganti", () => {
	const belum = cuti({
		tanggalMulai: "2026-03-01",
		tanggalAcuan: "2027-02-28",
	});
	assert.equal(belum.berhakCutiTahunan, false);
	assert.equal(belum.tanggalBerhakCuti, "2027-03-01");
	assert.equal(belum.sisaCuti, 0);
	const tepat = cuti({
		tanggalMulai: "2026-03-01",
		tanggalAcuan: "2027-03-01",
	});
	assert.equal(tepat.berhakCutiTahunan, true);
	assert.equal(tepat.periodeMulai, "2027-03-01");
	assert.equal(tepat.periodeAkhir, "2028-02-29");

	const r = cuti();
	assert.equal(r.masaKerja.tahun, 5);
	assert.equal(r.periodeMulai, "2026-03-01");
	assert.equal(r.istirahatPanjangTerakhir, "2026-03-01");
	assert.equal(r.istirahatPanjangBerikutnya, "2031-03-01");
	assert.equal(r.sisaCuti, 8);
	assert.equal(r.uangPengganti, 2_400_000);
	assert.equal(cuti({ sistemKerja: "6-hari" }).uangPengganti, 2_016_000);

	const minus = cuti({ cutiTerpakai: 15 });
	assert.equal(minus.sisaCuti, 0);
	assert.equal(minus.cutiMinus, true);
	assert.equal(cuti({ hakCutiTahunan: 10 }).hakDiBawahMinimum, true);
	assert.equal(cuti({ tanggalAcuan: "2021-02-28" }).status, "invalid");
});

test("LC-005: akhir cuti melahirkan 3 dan 6 bulan", () => {
	assert.equal(akhirCutiMelahirkan("2027-03-01", 3), "2027-05-31");
	assert.equal(akhirCutiMelahirkan("2027-03-01", 6), "2027-08-31");
	assert.equal(akhirCutiMelahirkan("2027-02-30", 3), "");
});

test("LC-006: rute, sitemap, hub, dan HTML prerender", () => {
	const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
	const count = (s, needle) => s.split(needle).length - 1;
	for (const [route, judul, links] of [
		[
			"/id/tools/kalkulator-lembur",
			"Kalkulator Lembur",
			["/id/tools/kalkulator-cuti", "/id/modules/hris"],
		],
		[
			"/id/tools/kalkulator-cuti",
			"Kalkulator Cuti",
			[
				"/id/tools/kalkulator-lembur",
				"/id/blog/uu-pelindungan-ketenagakerjaan-27-2026",
				"/id/modules/hris",
			],
		],
	]) {
		assert.equal(count(read("src/App.tsx"), `path="${route}"`), 1);
		assert.equal(count(read("scripts/routes.cjs"), `"${route.slice(3)}"`), 1);
		assert.equal(
			count(
				read("public/sitemap-id.xml"),
				`<loc>https://omniflow.id${route}</loc>`
			),
			1
		);
		assert.ok(read("src/pages/tools/index.tsx").includes(`slug: "${route}"`));
		const file = path.join(ROOT, "dist", route.slice(1), "index.html");
		assert.ok(
			fs.existsSync(file),
			`Missing ${file}; jalankan npm run build:static`
		);
		const html = fs.readFileSync(file, "utf8");
		assert.match(html, new RegExp(`<title>[^<]*${judul}`));
		assert.match(html, new RegExp(`<h1[^>]*>[^<]*${judul}`));
		for (const href of links) assert.ok(html.includes(`href="${href}"`), href);
		assert.doesNotMatch(html, /hreflang="(en|zh)"/);
		assert.ok(!html.includes("\u2014"));
	}
	for (const rel of [
		"src/lib/tools/lembur.ts",
		"src/pages/tools/KalkulatorLembur.tsx",
		"src/lib/tools/cuti.ts",
		"src/pages/tools/KalkulatorCuti.tsx",
		"src/pages/tools/index.tsx",
	]) {
		assert.ok(!read(rel).includes("\u2014"), rel);
	}
});
