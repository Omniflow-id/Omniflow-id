import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
	akhirSetelahBulan,
	hitungKompensasiPkwt,
	hitungMasaKerja,
} from "../src/lib/tools/pkwt.ts";
import { parseIdrInput } from "../src/lib/tools/thr.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const ROUTE = "/id/tools/kalkulator-kompensasi-pkwt";
const PAGE_SOURCE = "src/pages/tools/KalkulatorKompensasiPkwt.tsx";

function periode(mulai, berakhir, upahPokok = 6_000_000, extra = {}) {
	return {
		mulai,
		berakhir,
		upahPokok,
		tunjangan: 0,
		jenisUpah: "pokok-tunjangan-tetap",
		...extra,
	};
}

function hitung(periodeList, opts = {}) {
	return hitungKompensasiPkwt({
		periode: periodeList,
		tka: false,
		usahaMikroKecil: false,
		tanggalBerakhirSebenarnya: null,
		...opts,
	});
}

function kodePeringatan(result) {
	return result.peringatan.map((w) => w.kode).sort();
}

function readDist() {
	const file = path.join(ROOT, "dist", ROUTE.slice(1), "index.html");
	assert.ok(
		fs.existsSync(file),
		`Missing ${file}; jalankan npm run build:static`
	);
	return fs.readFileSync(file, "utf8");
}

function textOf(html) {
	return html
		.replace(/<script[\s\S]*?<\/script>/gi, " ")
		.replace(/<[^>]+>/g, " ")
		.replace(/&nbsp;|\u00a0/g, " ")
		.replace(/&amp;/g, "&")
		.replace(/\s+/g, " ");
}

test("PKWT-001: masa kerja inklusif dengan aturan tanggal + k bulan", () => {
	assert.deepEqual(hitungMasaKerja("2027-01-01", "2027-12-31"), {
		bulanPenuh: 12,
		sisaHari: 0,
		panjangBulanSisa: 31,
	});
	assert.deepEqual(hitungMasaKerja("2027-01-01", "2027-07-15"), {
		bulanPenuh: 6,
		sisaHari: 15,
		panjangBulanSisa: 31,
	});
	assert.equal(hitungMasaKerja("2027-01-31", "2027-02-27").bulanPenuh, 1);
	assert.equal(hitungMasaKerja("2027-01-31", "2027-02-27").sisaHari, 0);
	assert.deepEqual(hitungMasaKerja("2027-03-01", "2027-03-30"), {
		bulanPenuh: 0,
		sisaHari: 30,
		panjangBulanSisa: 31,
	});
	assert.deepEqual(hitungMasaKerja("2028-01-30", "2028-03-10"), {
		bulanPenuh: 1,
		sisaHari: 11,
		panjangBulanSisa: 30,
	});
	assert.equal(hitungMasaKerja("2028-02-29", "2029-02-27").bulanPenuh, 12);
});

test("PKWT-002: rumus bilangan bulat, pembulatan per periode, total = jumlah", () => {
	const cases = [
		[
			periode("2027-01-01", "2027-12-31", 5_000_000, { tunjangan: 1_000_000 }),
			6_000_000,
		],
		[periode("2027-01-01", "2027-06-30", 4_000_000), 2_000_000],
		[periode("2027-01-01", "2027-07-15"), 3_241_935],
		[periode("2027-01-31", "2027-02-27"), 500_000],
	];
	for (const [p, expected] of cases) {
		const r = hitung([p]);
		assert.equal(r.status, "valid");
		assert.equal(r.periode[0].kompensasi, expected);
		assert.equal(r.total, expected);
	}
	const r = hitung([
		periode("2027-01-01", "2028-12-31"),
		periode("2029-01-01", "2029-12-31"),
		periode("2030-01-01", "2030-12-31"),
	]);
	assert.deepEqual(
		r.periode.map((p) => p.kompensasi),
		[12_000_000, 6_000_000, 6_000_000]
	);
	assert.equal(r.total, 24_000_000);
});

test("PKWT-003: kurang dari 1 bulan penuh = Rp0 dengan alasan", () => {
	for (const [mulai, berakhir] of [
		["2027-01-01", "2027-01-15"],
		["2027-03-01", "2027-03-30"],
	]) {
		const r = hitung([periode(mulai, berakhir, 4_000_000)]);
		assert.equal(r.status, "valid");
		assert.equal(r.periode[0].kompensasi, 0);
		assert.equal(r.periode[0].kurangDariSebulan, true);
	}
});

test("PKWT-004: tiap periode dihitung terpisah dengan upahnya sendiri", () => {
	const r = hitung([
		periode("2027-01-01", "2027-12-31", 6_000_000),
		periode("2028-01-01", "2028-06-30", 8_000_000),
	]);
	assert.deepEqual(
		r.periode.map((p) => [p.bulanPenuh, p.kompensasi]),
		[
			[12, 6_000_000],
			[6, 4_000_000],
		]
	);
	assert.equal(r.total, 10_000_000);
});

test("PKWT-005: dasar upah per susunan upah", () => {
	const base = { tunjangan: 1_500_000 };
	const tetap = hitung([periode("2027-01-01", "2027-12-31", 5_000_000, base)]);
	const tidakTetap = hitung([
		periode("2027-01-01", "2027-12-31", 5_000_000, {
			...base,
			jenisUpah: "pokok-tunjangan-tidak-tetap",
		}),
	]);
	const tanpa = hitung([
		periode("2027-01-01", "2027-12-31", 7_000_000, {
			tunjangan: 0,
			jenisUpah: "tanpa-komponen",
		}),
	]);
	assert.equal(tetap.periode[0].dasarUpah, 6_500_000);
	assert.equal(tidakTetap.periode[0].dasarUpah, 5_000_000);
	assert.equal(tidakTetap.total, 5_000_000);
	assert.equal(tanpa.total, 7_000_000);
});

test("PKWT-006: TKA tanpa angka, peringatan tetap jalan; mikro/kecil tetap berangka", () => {
	const tka = hitung([periode("2027-01-01", "2029-06-30")], { tka: true });
	assert.equal(tka.status, "valid");
	assert.equal(tka.total, null);
	assert.ok(tka.periode.every((p) => p.kompensasi === null));
	assert.deepEqual(kodePeringatan(tka), ["periode-awal"]);

	const mikro = hitung([periode("2027-01-01", "2027-12-31")], {
		usahaMikroKecil: true,
	});
	assert.equal(mikro.total, 6_000_000);
	assert.equal(mikro.usahaMikroKecil, true);

	const source = fs.readFileSync(path.join(ROOT, PAGE_SOURCE), "utf8");
	assert.match(source, /PP 35\/2021 Pasal 15 ayat 5/);
	assert.match(source, /PP 35\/2021 Pasal 16 ayat 6/);
});

test("PKWT-007: diakhiri lebih awal memakai tanggal sebenarnya di periode terakhir", () => {
	const r = hitung([periode("2027-01-01", "2027-12-31")], {
		tanggalBerakhirSebenarnya: "2027-09-30",
	});
	assert.equal(r.status, "valid");
	assert.equal(r.periode[0].kompensasi, 4_500_000);
	assert.equal(r.total, 4_500_000);
	assert.equal(r.diakhiriLebihAwal, true);
	assert.equal(r.periode[0].batasPemberitahuan, "2027-12-24");

	for (const tanggal of ["2026-12-31", "2028-01-01", "", "2027-13-01"]) {
		const bad = hitung([periode("2027-01-01", "2027-12-31")], {
			tanggalBerakhirSebenarnya: tanggal,
		});
		assert.equal(bad.status, "invalid", tanggal);
		assert.equal(bad.errors[0].field, "tanggalBerakhirSebenarnya");
	}

	const dua = hitung(
		[periode("2027-01-01", "2027-12-31"), periode("2028-01-01", "2028-12-31")],
		{ tanggalBerakhirSebenarnya: "2027-09-30" }
	);
	assert.equal(dua.status, "invalid");
});

test("PKWT-008: peringatan Pasal 82 tepat di batas, tanpa mengubah angka", () => {
	const pas = hitung([
		periode("2027-01-01", "2028-12-31"),
		periode("2029-01-01", "2029-12-31"),
		periode("2030-01-01", "2030-12-31"),
	]);
	assert.deepEqual(pas.peringatan, []);

	assert.deepEqual(
		kodePeringatan(hitung([periode("2027-01-01", "2029-01-01")])),
		["periode-awal"]
	);
	const tigaPuluh = hitung([periode("2027-01-01", "2029-06-30")]);
	assert.deepEqual(kodePeringatan(tigaPuluh), ["periode-awal"]);
	assert.equal(tigaPuluh.total, 15_000_000);

	assert.deepEqual(
		kodePeringatan(
			hitung([
				periode("2027-01-01", "2027-12-31"),
				periode("2028-01-01", "2029-06-30"),
			])
		),
		["perpanjangan"]
	);

	assert.deepEqual(
		kodePeringatan(
			hitung([
				periode("2027-01-01", "2027-06-30"),
				periode("2027-07-01", "2027-12-31"),
				periode("2028-01-01", "2028-06-30"),
				periode("2028-07-01", "2028-12-31"),
			])
		),
		["jumlah-perpanjangan"]
	);

	assert.deepEqual(
		kodePeringatan(
			hitung([
				periode("2027-01-01", "2028-12-31"),
				periode("2029-01-01", "2029-12-31"),
				periode("2030-01-01", "2030-12-31"),
				periode("2031-01-01", "2031-12-31"),
			])
		),
		["jumlah-perpanjangan", "total"]
	);

	for (const w of tigaPuluh.peringatan) assert.doesNotMatch(w.pesan, /PKWTT/);
});

test("PKWT-009: batas pemberitahuan = tanggal berakhir dikurangi 7 hari", () => {
	const r = hitung([
		periode("2027-01-01", "2028-12-31"),
		periode("2029-01-01", "2029-03-05"),
		periode("2029-03-06", "2030-01-03"),
	]);
	assert.deepEqual(
		r.periode.map((p) => p.batasPemberitahuan),
		["2028-12-24", "2029-02-26", "2029-12-27"]
	);
});

test("PKWT-010: input tidak valid jadi galat per field, jeda jadi catatan", () => {
	const fields = (r) => r.errors.map((e) => e.field);
	const terbalik = hitung([periode("2027-12-31", "2027-01-01")]);
	assert.equal(terbalik.status, "invalid");
	assert.deepEqual(fields(terbalik), ["periode.0.berakhir"]);
	assert.equal(terbalik.total, null);

	for (const raw of ["", "0", "5,000,000", "5.0000.00", "abc"]) {
		const r = hitung([periode("2027-01-01", "2027-12-31", parseIdrInput(raw))]);
		assert.equal(r.status, "invalid", raw);
		assert.deepEqual(fields(r), ["periode.0.upahPokok"]);
	}
	const tunjangan = hitung([
		periode("2027-01-01", "2027-12-31", 5_000_000, {
			tunjangan: parseIdrInput("1,5jt"),
		}),
	]);
	assert.deepEqual(fields(tunjangan), ["periode.0.tunjangan"]);

	const tanggalRusak = hitung([periode("2027-02-30", "")]);
	assert.deepEqual(fields(tanggalRusak), [
		"periode.0.mulai",
		"periode.0.berakhir",
	]);

	const tumpang = hitung([
		periode("2027-01-01", "2027-12-31"),
		periode("2027-12-31", "2028-06-30"),
	]);
	assert.deepEqual(fields(tumpang), ["periode.1.mulai"]);

	const sebelas = hitung(
		Array.from({ length: 11 }, (_, i) =>
			periode(`${2030 + i}-01-01`, `${2030 + i}-06-30`)
		)
	);
	assert.deepEqual(fields(sebelas), ["periode"]);

	const jeda = hitung([
		periode("2027-01-01", "2027-12-31"),
		periode("2028-01-31", "2028-12-31"),
	]);
	assert.equal(jeda.status, "valid");
	assert.equal(jeda.periode[1].jedaHari, 30);
	assert.ok(Number.isFinite(jeda.total) && jeda.total > 0);
});

test("PKWT-012: rute, sitemap, hub, dan HTML prerender", () => {
	const app = fs.readFileSync(path.join(ROOT, "src/App.tsx"), "utf8");
	const routes = fs.readFileSync(path.join(ROOT, "scripts/routes.cjs"), "utf8");
	const idMap = fs.readFileSync(
		path.join(ROOT, "public/sitemap-id.xml"),
		"utf8"
	);
	const hub = fs.readFileSync(
		path.join(ROOT, "src/pages/tools/index.tsx"),
		"utf8"
	);
	const count = (s, needle) => s.split(needle).length - 1;
	assert.equal(count(app, `path="${ROUTE}"`), 1);
	assert.equal(count(routes, '"/tools/kalkulator-kompensasi-pkwt"'), 1);
	assert.equal(count(idMap, `<loc>https://omniflow.id${ROUTE}</loc>`), 1);
	assert.ok(hub.includes(`slug: "${ROUTE}"`));
	for (const map of ["public/sitemap-en.xml", "public/sitemap-zh.xml"]) {
		const xml = fs.readFileSync(path.join(ROOT, map), "utf8");
		assert.ok(!xml.includes("kalkulator-kompensasi-pkwt"), map);
	}

	const html = readDist();
	const text = textOf(html);
	assert.match(html, /<title>[^<]*Kalkulator Kompensasi PKWT/);
	assert.match(html, /<h1[^>]*>[^<]*Kalkulator Kompensasi PKWT/);
	assert.match(text, /Rp\s?6\.000\.000/);
	assert.match(text, /Batas waktu PKWT: UU 27\/2026 dan PP 35\/2021/);
	assert.match(text, /Kontrak kerja maksimal berapa tahun\?/);
	assert.doesNotMatch(html, /hreflang="(en|zh)"/);
});

test("PKWT-013: dasar hukum, tanggal data, catatan PP, dan catatan peralihan", () => {
	const text = textOf(readDist());
	assert.match(
		text,
		/UU 27\/2026 tentang Pelindungan Ketenagakerjaan Pasal 82, 88, 90, dan 310/
	);
	assert.match(text, /PP 35\/2021 Pasal 15 sampai 17/);
	assert.match(text, /Tanggal data: 20 Desember 2026/);
	assert.match(text, /paling lambat 28 Oktober 2027/);
	assert.doesNotMatch(text, /sebelum UU 27\/2026 berlaku/);

	const lama = hitung([
		periode("2026-01-01", "2026-12-31"),
		periode("2027-01-01", "2027-12-31"),
	]);
	assert.equal(lama.catatanPeralihan, true);
	assert.equal(lama.total, 12_000_000);
	assert.equal(
		hitung([periode("2027-01-01", "2027-12-31")]).catatanPeralihan,
		false
	);

	const source = fs.readFileSync(path.join(ROOT, PAGE_SOURCE), "utf8");
	assert.match(source, /sebelum UU 27\/2026 berlaku/);
	const pesangon = source.match(/[^.]*pesangon[^.]*/gi) ?? [];
	assert.ok(pesangon.length > 0);
	for (const kalimat of pesangon) {
		assert.match(
			kalimat,
			/beda uang kompensasi PKWT dan pesangon|Pesangon adalah hak pekerja PKWTT/
		);
	}
});

test("PKWT-014: tautan CTA dan JSON-LD tanpa klaim", () => {
	const html = readDist();
	for (const href of [
		"/id/tools/kalkulator-thr",
		"/id/tools/kalkulator-pph-21",
		"/id/tools/slip-gaji-online",
		"/id/modules/hris",
	]) {
		assert.ok(html.includes(`href="${href}"`), href);
	}
	const blocks = [
		...html.matchAll(
			/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g
		),
	].map((m) => JSON.parse(m[1]));
	const app = blocks.find((b) => b["@type"] === "WebApplication");
	assert.ok(app);
	assert.equal(app.url, `https://omniflow.id${ROUTE}`);
	assert.equal(app.offers.price, "0");
	for (const block of blocks) {
		const json = JSON.stringify(block);
		assert.doesNotMatch(json, /aggregateRating|"review"|"award"/);
	}
});

test("PKWT-015: sumber halaman, modul, dan HTML prerender bebas em dash", () => {
	for (const rel of [PAGE_SOURCE, "src/lib/tools/pkwt.ts"]) {
		assert.ok(
			!fs.readFileSync(path.join(ROOT, rel), "utf8").includes("\u2014"),
			rel
		);
	}
	const main = readDist().match(/<main[\s\S]*<\/main>/)?.[0] ?? readDist();
	assert.ok(!main.includes("\u2014"));
});

test("PKWT-001: isian akhir bawaan 12 bulan mengikuti aturan hari terakhir bulan", () => {
	assert.equal(akhirSetelahBulan("2029-01-01", 12), "2029-12-31");
	assert.equal(akhirSetelahBulan("2028-02-29", 12), "2029-02-27");
	assert.equal(akhirSetelahBulan("", 12), "");
});
