import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
	calculateAnnual,
	calculateMonthlyTer,
	PTKP_STATUSES,
	pasal17Tax,
	ptkpAmount,
	terCategory,
	terRateBasisPoints,
	terTable,
} from "../src/lib/tools/pph21.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

test("PPH21-001: tabel TER utuh, naik monoton, batas atas inklusif", () => {
	for (const [category, rows] of [
		["A", 44],
		["B", 40],
		["C", 41],
	]) {
		const table = terTable(category);
		assert.equal(table.length, rows, `jumlah baris kategori ${category}`);
		for (let i = 1; i < table.length; i++) {
			assert.ok(table[i][0] > table[i - 1][0], `batas ${category}${i + 1}`);
			assert.ok(table[i][1] > table[i - 1][1], `tarif ${category}${i + 1}`);
		}
		assert.equal(table.at(-1)[0], Number.POSITIVE_INFINITY);
		assert.equal(table.at(-1)[1], 3400);
		for (let i = 0; i < table.length - 1; i++) {
			const [upper, rate] = table[i];
			assert.equal(terRateBasisPoints(category, upper), rate);
			assert.equal(terRateBasisPoints(category, upper + 1), table[i + 1][1]);
		}
	}
});

test("PPH21-002: tarif TER cocok dengan contoh resmi PP 58/2023 dan PMK 168/2023", () => {
	for (const [category, bruto, rate] of [
		["A", 10_000_000, 200],
		["A", 15_500_000, 700],
		["A", 17_500_000, 800],
		["A", 30_080_000, 1300],
		["A", 35_080_000, 1400],
		["A", 50_080_000, 1800],
		["A", 65_605_059, 2100],
		["B", 6_800_000, 50],
		["B", 55_000_000, 1900],
		["C", 30_000_000, 1100],
	]) {
		assert.equal(terRateBasisPoints(category, bruto), rate, `${category} ${bruto}`);
	}
	assert.equal(calculateMonthlyTer("K/0", 65_605_059).tax, 13_777_062);
});

test("PPH21-003: PMK 168/2023 contoh I.1 (Tuan A) setahun sama persis", () => {
	const base = 30_080_000;
	const extra = { 1: 5_000_000, 4: 5_000_000, 6: 20_000_000, 11: 60_000_000 };
	const monthlyBruto = Array.from({ length: 12 }, (_, i) => base + (extra[i] ?? 0));
	const r = calculateAnnual({
		status: "K/0",
		monthlyBruto,
		pensionContribution: 1_200_000,
		zakat: 2_400_000,
	});
	assert.equal(r.status, "valid");
	assert.equal(r.totalBruto, 450_960_000);
	assert.equal(r.biayaJabatan, 6_000_000);
	assert.equal(r.neto, 441_360_000);
	assert.equal(r.pkp, 382_860_000);
	assert.equal(r.annualTax, 64_715_000);
	assert.equal(r.withheldBeforeFinal, 50_120_000);
	assert.equal(r.finalPeriodTax, 14_595_000);
	assert.equal(r.rows[6].tax, 9_014_400);
});

test("PPH21-004: PP 58/2023 contoh Tuan R, Desember Rp515.000", () => {
	const r = calculateAnnual({
		status: "K/0",
		monthlyBruto: Array(12).fill(10_000_000),
		pensionContribution: 1_200_000,
		zakat: 0,
	});
	assert.equal(r.pkp, 54_300_000);
	assert.equal(r.annualTax, 2_715_000);
	assert.equal(r.finalPeriodTax, 515_000);
});

test("PPH21-005: PTKP dan kategori TER per status", () => {
	const expected = {
		"TK/0": [54_000_000, "A"],
		"TK/1": [58_500_000, "A"],
		"TK/2": [63_000_000, "B"],
		"TK/3": [67_500_000, "B"],
		"K/0": [58_500_000, "A"],
		"K/1": [63_000_000, "B"],
		"K/2": [67_500_000, "B"],
		"K/3": [72_000_000, "C"],
	};
	assert.equal(PTKP_STATUSES.length, 8);
	for (const status of PTKP_STATUSES) {
		assert.equal(ptkpAmount(status), expected[status][0], status);
		assert.equal(terCategory(status), expected[status][1], status);
	}
	assert.equal(pasal17Tax(382_860_000), 64_715_000);
	assert.equal(pasal17Tax(0), 0);
});

test("PPH21-006: biaya jabatan dibatasi Rp500.000 per bulan kerja, lebih potong jadi negatif", () => {
	const r = calculateAnnual({
		status: "TK/0",
		monthlyBruto: [20_000_000, 20_000_000, 20_000_000, 20_000_000],
		pensionContribution: 0,
		zakat: 0,
	});
	assert.equal(r.biayaJabatan, 2_000_000);
	assert.equal(r.pkp, 24_000_000);
	assert.equal(r.annualTax, 1_200_000);
	assert.equal(r.withheldBeforeFinal, 3 * 1_800_000);
	assert.equal(r.finalPeriodTax, 1_200_000 - 5_400_000);
});

test("PPH21-007: input invalid tidak menghasilkan NaN", () => {
	for (const bruto of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
		const m = calculateMonthlyTer("TK/0", bruto);
		assert.equal(m.status, "invalid");
		assert.equal(m.tax, 0);
	}
	for (const input of [
		{ status: "TK/0", monthlyBruto: [], pensionContribution: 0, zakat: 0 },
		{ status: "TK/0", monthlyBruto: Array(13).fill(1), pensionContribution: 0, zakat: 0 },
		{ status: "TK/0", monthlyBruto: [5_000_000, -1], pensionContribution: 0, zakat: 0 },
		{ status: "TK/0", monthlyBruto: [5_000_000], pensionContribution: Number.NaN, zakat: 0 },
	]) {
		const r = calculateAnnual(input);
		assert.equal(r.status, "invalid");
		assert.ok(Number.isFinite(r.finalPeriodTax));
	}
});

test("PPH21-008: kalkulator PPh 21 tanpa fetch dan masuk sitemap-id saja", () => {
	for (const rel of ["src/lib/tools/pph21.ts", "src/pages/tools/Pph21Calculator.tsx"]) {
		const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
		assert.doesNotMatch(content, /\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon/);
	}
	const loc = "https://omniflow.id/id/tools/kalkulator-pph-21";
	const idMap = fs.readFileSync(path.join(ROOT, "public/sitemap-id.xml"), "utf8");
	assert.ok(idMap.includes(`<loc>${loc}</loc>`));
	assert.ok(!idMap.includes('href="https://omniflow.id/en/tools/kalkulator-pph-21"'));
});
