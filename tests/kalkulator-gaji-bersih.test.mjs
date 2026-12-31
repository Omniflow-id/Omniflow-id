import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { calculateMonthlyTer } from "../src/lib/tools/pph21.ts";
import {
	BPJS_KESEHATAN_CAP,
	calculateTakeHomePay,
	JP_WAGE_CAP,
	resolveUmkPrefill,
} from "../src/lib/tools/take-home-pay.ts";
import { formatIdrInput, parseIdrInput } from "../src/lib/tools/thr.ts";
import {
	getRegionPage,
	getRegionRow,
	UMK_DATASET,
} from "../src/lib/tools/umk.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const ROUTE = "/id/tools/kalkulator-gaji-bersih";

function read(rel) {
	return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

function baseInput(overrides = {}) {
	return {
		gajiPokok: 10_000_000,
		tunjanganTetap: 0,
		statusPtkp: "TK/0",
		jkkKelas: "sangat-rendah",
		ikutBpjsKesehatan: true,
		ikutJp: true,
		tanggunganTambahan: 0,
		...overrides,
	};
}

test("GAJI-001: BPJS Kesehatan memakai cap Rp12 juta", () => {
	const under = calculateTakeHomePay(baseInput({ gajiPokok: 8_000_000 }));
	assert.equal(under.status, "valid");
	assert.equal(under.karyawan.bpjsKesehatan, 80_000);
	assert.equal(under.perusahaan.bpjsKesehatan, 320_000);

	const over = calculateTakeHomePay(baseInput({ gajiPokok: 20_000_000 }));
	assert.equal(over.status, "valid");
	assert.equal(over.kesehatanDasar, BPJS_KESEHATAN_CAP);
	assert.equal(over.karyawan.bpjsKesehatan, 120_000);
	assert.equal(over.perusahaan.bpjsKesehatan, 480_000);
});

test("GAJI-002: JP memakai cap upah yang berlaku", () => {
	assert.equal(JP_WAGE_CAP, 11_086_300);

	const under = calculateTakeHomePay(baseInput({ gajiPokok: 8_000_000 }));
	assert.equal(under.jpDasar, 8_000_000);
	assert.equal(under.karyawan.jp, 80_000);
	assert.equal(under.perusahaan.jp, 160_000);

	const over = calculateTakeHomePay(baseInput({ gajiPokok: 15_000_000 }));
	assert.equal(over.jpDasar, JP_WAGE_CAP);
	assert.equal(over.karyawan.jp, 110_863);
	assert.equal(over.perusahaan.jp, 221_726);
});

test("GAJI-003: JHT tanpa cap, JKK dan JKM di perusahaan", () => {
	const r = calculateTakeHomePay(
		baseInput({ gajiPokok: 15_000_000, jkkKelas: "sangat-tinggi" })
	);
	assert.equal(r.status, "valid");
	assert.equal(r.karyawan.jht, 300_000);
	assert.equal(r.perusahaan.jht, 555_000);
	assert.equal(r.perusahaan.jkk, 261_000);
	assert.equal(r.perusahaan.jkm, 45_000);
	assert.equal(
		r.karyawan.jht + r.karyawan.jp + r.karyawan.bpjsKesehatan > 0,
		true
	);
});

test("GAJI-004: PPh 21 memakai calculateMonthlyTer yang sudah ada", () => {
	const r = calculateTakeHomePay(baseInput({ gajiPokok: 10_000_000 }));
	assert.equal(r.status, "valid");
	const expectedBruto =
		10_000_000 +
		r.perusahaan.bpjsKesehatan +
		r.perusahaan.jkk +
		r.perusahaan.jkm;
	assert.equal(r.pph21Bruto, expectedBruto);
	const ter = calculateMonthlyTer("TK/0", expectedBruto);
	assert.equal(r.karyawan.pph21, ter.tax);
	assert.equal(r.terCategory, ter.category);
	assert.equal(r.takeHomePay, r.upahSebulan - r.karyawan.total);
	assert.equal(r.totalBiayaKaryawan, r.upahSebulan + r.perusahaan.total);
});

test("GAJI-005: input negatif, NaN, dan overflow ditolak", () => {
	const page = read("src/pages/tools/KalkulatorGajiBersih.tsx");
	assert.match(page, /formatSignedRupiah/);
	assert.match(page, /parseSignedRupiah/);
	assert.match(read("src/lib/tools/take-home-pay.ts"), /tidak boleh negatif/);
	for (const input of [
		baseInput({ gajiPokok: -1 }),
		baseInput({ gajiPokok: Number.NaN }),
		baseInput({ tunjanganTetap: -10 }),
		baseInput({ tunjanganTetap: Number.NaN }),
		baseInput({ gajiPokok: 1_000_000_000_001 }),
		baseInput({ tanggunganTambahan: -1 }),
		baseInput({ tanggunganTambahan: 1.5 }),
		baseInput({ statusPtkp: "X/9" }),
		baseInput({ jkkKelas: "ekstrem" }),
	]) {
		const r = calculateTakeHomePay(input);
		assert.equal(r.status, "invalid");
		assert.ok((r.message ?? "").length > 0);
		assert.equal(r.takeHomePay, 0);
		assert.ok(Number.isFinite(r.takeHomePay));
	}
});

test("GAJI-006: tempelan rupiah tetap terbaca", () => {
	for (const [raw, expected] of [
		["6.00.000", 600_000],
		["Rp 6.000.000,00", 6_000_000],
		["6,000,000", 6_000_000],
	]) {
		assert.equal(parseIdrInput(formatIdrInput(raw)), expected, raw);
	}
});

test("GAJI-007: prefill UMK hanya dari baris 2027 yang ok", () => {
	for (const slug of ["kabupaten-bekasi", "jawa-barat", "dki-jakarta"]) {
		const page = getRegionPage(slug);
		assert.ok(page, slug);
		const row = getRegionRow(UMK_DATASET, page, 2027);
		assert.equal(row?.verifikasi, "ok", slug);
		const prefill = resolveUmkPrefill(slug);
		assert.ok(prefill, slug);
		assert.equal(prefill.gajiPokok, Math.round(Number(row.nominal)), slug);
		assert.equal(prefill.nominalLabel.startsWith("Rp"), true, slug);
	}
	assert.equal(resolveUmkPrefill("kota-tidak-ada"), null);
	assert.equal(resolveUmkPrefill(""), null);
});

test("GAJI-008: sumber bebas fetch dan em dash, JSON-LD bersih, rute di sitemap-id", () => {
	const files = [
		"src/lib/tools/take-home-pay.ts",
		"src/pages/tools/KalkulatorGajiBersih.tsx",
		"src/pages/tools/UmkRegion.tsx",
		"src/pages/tools/UmkPay.tsx",
	];
	for (const rel of files) {
		const content = read(rel);
		assert.doesNotMatch(
			content,
			/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon/
		);
		assert.equal(content.includes("\u2014"), false, rel);
	}

	const page = read("src/pages/tools/KalkulatorGajiBersih.tsx");
	assert.match(page, /resolveUmkPrefill/);
	assert.match(page, /searchParams.get\("umk"\)/);
	assert.match(page, /banner_tool-kalkulator-gaji-bersih-id\.webp/);
	assert.match(page, /offers: \{ "@type": "Offer", price: "0"/);
	assert.doesNotMatch(page, /aggregateRating|"review"|Person/);

	const region = read("src/pages/tools/UmkPay.tsx");
	assert.match(region, /\/id\/tools\/kalkulator-gaji-bersih\?umk=\$\{slug\}/);

	const idMap = read("public/sitemap-id.xml");
	const enMap = read("public/sitemap-en.xml");
	const zhMap = read("public/sitemap-zh.xml");
	assert.ok(idMap.includes(`<loc>https://omniflow.id${ROUTE}</loc>`));
	assert.ok(!idMap.includes(`hreflang="en"`) || !idMap.includes(`${ROUTE}"`));
	assert.equal(enMap.includes(ROUTE), false);
	assert.equal(zhMap.includes(ROUTE), false);

	const prerenderPath = path.join(
		ROOT,
		"dist/id/tools/kalkulator-gaji-bersih/index.html"
	);
	if (fs.existsSync(prerenderPath)) {
		const html = fs.readFileSync(prerenderPath, "utf8");
		assert.equal(html.includes("\u2014"), false);
		assert.match(html, /Kalkulator Gaji Bersih/);
		assert.match(html, /banner_tool-kalkulator-gaji-bersih-id\.webp/);
		assert.match(html, /"price":"0"/);
		assert.doesNotMatch(html, /aggregateRating|"review"|Person/);
		assert.match(html, /11\.086\.300|Rp11\.086\.300|Rp 11\.086\.300/);
	}
});
