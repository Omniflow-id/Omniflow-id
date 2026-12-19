import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { calculatePayslip } from "../src/lib/tools/payslip.ts";
import { calculateThr, parseIdrInput } from "../src/lib/tools/thr.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

test("TOOLS-001: THR penuh untuk masa kerja >= 12 bulan", () => {
	const r12 = calculateThr({
		gajiPokok: 6_000_000,
		tunjanganTetap: 1_000_000,
		masaKerjaBulan: 12,
	});
	assert.equal(r12.status, "full");
	assert.equal(r12.upahTetap, 7_000_000);
	assert.equal(r12.thrAmount, 7_000_000);

	const r24 = calculateThr({
		gajiPokok: 5_000_000,
		tunjanganTetap: 0,
		masaKerjaBulan: 24,
	});
	assert.equal(r24.status, "full");
	assert.equal(r24.thrAmount, 5_000_000);
});

test("TOOLS-002: THR proporsional untuk masa kerja 1..11 bulan", () => {
	const r1 = calculateThr({
		gajiPokok: 6_000_000,
		tunjanganTetap: 0,
		masaKerjaBulan: 1,
	});
	assert.equal(r1.status, "prorated");
	assert.equal(r1.thrAmount, 500_000);

	const r6 = calculateThr({
		gajiPokok: 6_000_000,
		tunjanganTetap: 0,
		masaKerjaBulan: 6,
	});
	assert.equal(r6.status, "prorated");
	assert.equal(r6.thrAmount, 3_000_000);

	const r11 = calculateThr({
		gajiPokok: 6_000_000,
		tunjanganTetap: 1_000_000,
		masaKerjaBulan: 11,
	});
	assert.equal(r11.status, "prorated");
	assert.equal(r11.thrAmount, Math.round((11 / 12) * 7_000_000));
});

test("TOOLS-003: THR Rp0 untuk masa kerja < 1 bulan", () => {
	const r0 = calculateThr({
		gajiPokok: 5_000_000,
		tunjanganTetap: 500_000,
		masaKerjaBulan: 0,
	});
	assert.equal(r0.status, "ineligible");
	assert.equal(r0.thrAmount, 0);
});

test("TOOLS-004: Input THR negatif atau invalid tidak menghasilkan NaN", () => {
	for (const input of [
		{ gajiPokok: -1, tunjanganTetap: 0, masaKerjaBulan: 12 },
		{ gajiPokok: 5_000_000, tunjanganTetap: -100, masaKerjaBulan: 6 },
		{ gajiPokok: 5_000_000, tunjanganTetap: 0, masaKerjaBulan: -1 },
		{ gajiPokok: Number.NaN, tunjanganTetap: 0, masaKerjaBulan: 12 },
		{ gajiPokok: Number.POSITIVE_INFINITY, tunjanganTetap: 0, masaKerjaBulan: 6 },
	]) {
		const res = calculateThr(input);
		assert.equal(res.status, "invalid");
		assert.equal(res.thrAmount, 0);
		assert.ok(Number.isFinite(res.thrAmount));
	}

	assert.equal(parseIdrInput("6.000.000"), 6_000_000);
	assert.equal(parseIdrInput(""), 0);
	assert.ok(Number.isNaN(parseIdrInput("-5000")));
	assert.ok(Number.isNaN(parseIdrInput("abc")));
});

test("TOOLS-005: Perhitungan slip gaji dan penolakan nominal negatif/invalid", () => {
	const ok = calculatePayslip(
		[
			{ id: "e1", label: "Gaji Pokok", amount: 5_000_000 },
			{ id: "e2", label: "Tunjangan", amount: 1_000_000 },
		],
		[{ id: "d1", label: "BPJS", amount: 200_000 }]
	);
	assert.equal(ok.status, "valid");
	assert.equal(ok.totalEarnings, 6_000_000);
	assert.equal(ok.totalDeductions, 200_000);
	assert.equal(ok.netPay, 5_800_000);

	const bad = calculatePayslip(
		[{ id: "e1", label: "Gaji Pokok", amount: -100 }],
		[{ id: "d1", label: "BPJS", amount: Number.NaN }]
	);
	assert.equal(bad.status, "invalid");
	assert.deepEqual(bad.invalidItemIds, ["e1", "d1"]);
	assert.equal(bad.netPay, 0);
});

test("TOOLS-006: Modul tools bebas fetch/XMLHttpRequest", () => {
	const files = [
		"src/lib/tools/thr.ts",
		"src/lib/tools/payslip.ts",
		"src/pages/tools/index.tsx",
		"src/pages/tools/ThrCalculator.tsx",
		"src/pages/tools/PayslipGenerator.tsx",
	];
	for (const rel of files) {
		const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
		assert.doesNotMatch(content, /\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon/);
	}
});

test("TOOLS-007: Sitemap menempatkan /id/tools* hanya di sitemap-id.xml tanpa hreflang EN/ZH", () => {
	const idMap = fs.readFileSync(path.join(ROOT, "public/sitemap-id.xml"), "utf8");
	const enMap = fs.readFileSync(path.join(ROOT, "public/sitemap-en.xml"), "utf8");
	const zhMap = fs.readFileSync(path.join(ROOT, "public/sitemap-zh.xml"), "utf8");

	for (const toolPath of [
		"https://omniflow.id/id/tools",
		"https://omniflow.id/id/tools/kalkulator-thr",
		"https://omniflow.id/id/tools/slip-gaji-online",
	]) {
		assert.ok(idMap.includes(`<loc>${toolPath}</loc>`), `Missing ${toolPath}`);
		assert.ok(
			!idMap.includes(`href="${toolPath.replace("/id/", "/en/")}"`),
			`Unexpected EN hreflang for ${toolPath}`
		);
		assert.ok(
			!idMap.includes(`href="${toolPath.replace("/id/", "/zh/")}"`),
			`Unexpected ZH hreflang for ${toolPath}`
		);
	}

	assert.ok(!enMap.includes("/tools"));
	assert.ok(!zhMap.includes("/tools"));
});
