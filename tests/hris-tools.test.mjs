import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
	buildEmploymentLetter,
	formatTanggalIndonesia,
} from "../src/lib/tools/employment-letter.ts";
import { calculatePayslip } from "../src/lib/tools/payslip.ts";
import { buildResignationLetter } from "../src/lib/tools/resignation-letter.ts";
import {
	calculateThr,
	formatIdrInput,
	parseIdrInput,
} from "../src/lib/tools/thr.ts";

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
		{
			gajiPokok: Number.POSITIVE_INFINITY,
			tunjanganTetap: 0,
			masaKerjaBulan: 6,
		},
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
		"src/lib/tools/employment-letter.ts",
		"src/lib/tools/resignation-letter.ts",
		"src/pages/tools/index.tsx",
		"src/pages/tools/ThrCalculator.tsx",
		"src/pages/tools/PayslipGenerator.tsx",
		"src/pages/tools/SuratKeteranganKerja.tsx",
		"src/pages/tools/SuratPengunduranDiri.tsx",
		"src/lib/tools/umk.ts",
		"src/pages/tools/UmkShared.tsx",
		"src/pages/tools/UmkList.tsx",
		"src/pages/tools/UmkRegion.tsx",
		"scripts/umk-data.cjs",
		"src/data/upah-minimum/2027.json",
		"src/lib/tools/pkwt.ts",
		"src/pages/tools/KalkulatorKompensasiPkwt.tsx",
		"src/lib/tools/contract-extension-letter.ts",
		"src/pages/tools/SuratPerpanjanganKontrak.tsx",
		"src/lib/tools/pesangon.ts",
		"src/pages/tools/KalkulatorPesangon.tsx",
		"src/lib/tools/lembur.ts",
		"src/pages/tools/KalkulatorLembur.tsx",
		"src/lib/tools/cuti.ts",
		"src/pages/tools/KalkulatorCuti.tsx",
		"src/lib/tools/letter-common.ts",
		"src/lib/tools/warning-letter.ts",
		"src/lib/tools/termination-letter.ts",
		"src/lib/tools/quotation.ts",
		"src/lib/tools/invoice.ts",
		"src/pages/tools/Invoice.tsx",
		"src/pages/tools/ItemShared.tsx",
		"src/pages/tools/LetterShared.tsx",
		"src/pages/tools/ToolLayout.tsx",
		"src/pages/tools/SuratPeringatan.tsx",
		"src/pages/tools/SuratPhk.tsx",
		"src/pages/tools/SuratPenawaranHarga.tsx",
	];
	for (const rel of files) {
		const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
		assert.doesNotMatch(
			content,
			/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon/
		);
	}
});

test("TOOLS-007: Sitemap menempatkan /id/tools* hanya di sitemap-id.xml tanpa hreflang EN/ZH", () => {
	const idMap = fs.readFileSync(
		path.join(ROOT, "public/sitemap-id.xml"),
		"utf8"
	);
	const enMap = fs.readFileSync(
		path.join(ROOT, "public/sitemap-en.xml"),
		"utf8"
	);
	const zhMap = fs.readFileSync(
		path.join(ROOT, "public/sitemap-zh.xml"),
		"utf8"
	);

	for (const toolPath of [
		"https://omniflow.id/id/tools",
		"https://omniflow.id/id/tools/kalkulator-thr",
		"https://omniflow.id/id/tools/slip-gaji-online",
		"https://omniflow.id/id/tools/surat-keterangan-kerja",
		"https://omniflow.id/id/tools/surat-pengunduran-diri",
		"https://omniflow.id/id/tools/kalkulator-pph-21",
		"https://omniflow.id/id/tools/umk",
		"https://omniflow.id/id/tools/umk/kota-batam",
		"https://omniflow.id/id/tools/umk/kabupaten-bekasi",
		"https://omniflow.id/id/tools/umk/kabupaten-bogor",
		"https://omniflow.id/id/tools/umk/kabupaten-karawang",
		"https://omniflow.id/id/tools/umk/kota-bandung",
		"https://omniflow.id/id/tools/umk/kota-bekasi",
		"https://omniflow.id/id/tools/umk/kota-bogor",
		"https://omniflow.id/id/tools/umk/kota-depok",
		"https://omniflow.id/id/tools/umk/kota-tangerang",
		"https://omniflow.id/id/tools/umk/kota-semarang",
		"https://omniflow.id/id/tools/umk/kota-surabaya",
		"https://omniflow.id/id/tools/umk/kabupaten-badung",
		"https://omniflow.id/id/tools/umk/kabupaten-gianyar",
		"https://omniflow.id/id/tools/umk/kabupaten-tabanan",
		"https://omniflow.id/id/tools/umk/kota-denpasar",
		"https://omniflow.id/id/tools/umk/dki-jakarta",
		"https://omniflow.id/id/tools/umk/bali",
		"https://omniflow.id/id/tools/kalkulator-kompensasi-pkwt",
		"https://omniflow.id/id/tools/tes-disc-online",
		"https://omniflow.id/id/tools/surat-perpanjangan-kontrak",
		"https://omniflow.id/id/tools/kalkulator-pesangon",
		"https://omniflow.id/id/tools/kalkulator-lembur",
		"https://omniflow.id/id/tools/kalkulator-cuti",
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

const BASE_LETTER = {
	namaPerusahaan: "PT Contoh Maju Bersama",
	alamatPerusahaan: "Jl. Contoh Raya No. 10",
	kotaPerusahaan: "Jakarta Barat",
	namaPenandatangan: "Rina Kartika",
	jabatanPenandatangan: "Manager HRD",
	namaKaryawan: "Budi Santoso",
	jabatanKaryawan: "Staf Operasional",
	nomorIndukKaryawan: "EMP-001",
	tanggalMulaiKerja: "2024-02-01",
	status: "masih-bekerja",
	tanggalBerhenti: "2026-11-30",
	keperluan: "",
	nomorSurat: "001/SK/VII/2026",
	tempatSurat: "Jakarta",
	tanggalSurat: "2026-12-20",
};

test("TOOLS-008: tanggal berhenti sebelum tanggal mulai kerja invalid", () => {
	const invalid = buildEmploymentLetter({
		...BASE_LETTER,
		status: "sudah-berhenti",
		tanggalBerhenti: "2024-01-31",
	});
	assert.equal(invalid.status, "invalid");
	assert.equal(invalid.letter, null);
	assert.match(invalid.message ?? "", /lebih awal/i);

	const sameDay = buildEmploymentLetter({
		...BASE_LETTER,
		status: "sudah-berhenti",
		tanggalBerhenti: "2024-02-01",
	});
	assert.equal(sameDay.status, "valid");
});

test("TOOLS-009: status sudah berhenti tanpa tanggal berhenti invalid", () => {
	for (const tanggalBerhenti of [undefined, "", "   "]) {
		const result = buildEmploymentLetter({
			...BASE_LETTER,
			status: "sudah-berhenti",
			tanggalBerhenti,
		});
		assert.equal(result.status, "invalid");
		assert.equal(result.letter, null);
		assert.match(result.message ?? "", /tanggal berhenti kerja wajib diisi/i);
	}
});

test("TOOLS-010: field wajib kosong menghasilkan pesan, bukan surat bolong", () => {
	for (const key of [
		"namaPerusahaan",
		"alamatPerusahaan",
		"kotaPerusahaan",
		"namaPenandatangan",
		"jabatanPenandatangan",
		"namaKaryawan",
		"jabatanKaryawan",
		"tanggalMulaiKerja",
		"tempatSurat",
		"tanggalSurat",
	]) {
		for (const value of ["", "   "]) {
			const result = buildEmploymentLetter({
				...BASE_LETTER,
				[key]: value,
			});
			assert.equal(result.status, "invalid", `${key} kosong`);
			assert.equal(
				result.letter,
				null,
				`${key} tidak boleh menghasilkan surat`
			);
			assert.ok((result.message ?? "").trim().length > 0, `${key} pesan`);
		}
	}

	const optionalEmpty = buildEmploymentLetter({
		...BASE_LETTER,
		nomorIndukKaryawan: "",
		nomorSurat: "",
		keperluan: "",
	});
	assert.equal(optionalEmpty.status, "valid");
	assert.ok(optionalEmpty.letter);
	assert.doesNotMatch(optionalEmpty.letter.teks, /undefined/);
	assert.doesNotMatch(optionalEmpty.letter.teks, /Nomor Induk Karyawan/);
	assert.doesNotMatch(optionalEmpty.letter.teks, /Nomor:/);
});

test("TOOLS-011: format tanggal Indonesia dan dua varian surat", () => {
	assert.equal(formatTanggalIndonesia("2026-12-20"), "20 Desember 2026");
	assert.equal(formatTanggalIndonesia("2024-02-01"), "1 Februari 2024");

	const active = buildEmploymentLetter(BASE_LETTER);
	assert.equal(active.status, "valid");
	assert.equal(active.letter?.judul, "SURAT KETERANGAN KERJA");
	assert.match(active.letter?.teks ?? "", /masih bekerja/);
	assert.match(active.letter?.teks ?? "", /1 Februari 2024/);
	assert.match(active.letter?.teks ?? "", /Jakarta, 20 Desember 2026/);

	const stopped = buildEmploymentLetter({
		...BASE_LETTER,
		status: "sudah-berhenti",
		keperluan: "pengajuan kredit",
	});
	assert.equal(stopped.status, "valid");
	assert.match(stopped.letter?.judul ?? "", /PAKLARING/);
	assert.match(stopped.letter?.teks ?? "", /telah berhenti bekerja/);
	assert.match(stopped.letter?.teks ?? "", /30 November 2026/);
	assert.match(stopped.letter?.teks ?? "", /keperluan pengajuan kredit/);
});

const BASE_RESIGNATION = {
	namaKaryawan: "Budi Santoso",
	jabatan: "Staf Operasional",
	namaPerusahaan: "PT Contoh Maju Bersama",
	penerimaSurat: "Manajer HRD",
	tempatSurat: "Jakarta",
	tanggalSurat: "2026-12-20",
	hariKerjaTerakhir: "2027-01-20",
	divisi: "Operasional",
	nomorIndukKaryawan: "EMP-001",
	alamatPerusahaan: "Jl. Contoh Raya No. 10",
	alasan: "pengembangan karier",
	bersediaSerahTerima: true,
	kontakPribadi: "budi.santoso@example.com",
};

test("TOOLS-012: hari kerja terakhir sebelum tanggal surat invalid", () => {
	const invalid = buildResignationLetter({
		...BASE_RESIGNATION,
		tanggalSurat: "2027-01-20",
		hariKerjaTerakhir: "2027-01-19",
	});
	assert.equal(invalid.status, "invalid");
	assert.equal(invalid.letter, null);
	assert.match(invalid.message ?? "", /tidak boleh lebih awal/i);

	const sameDay = buildResignationLetter({
		...BASE_RESIGNATION,
		tanggalSurat: "2027-01-20",
		hariKerjaTerakhir: "2027-01-20",
	});
	assert.equal(sameDay.status, "valid");
	assert.equal(sameDay.letter?.jarakPemberitahuanHari, 0);
});

test("TOOLS-013: field wajib kosong dan alasan kosong ditangani dengan benar", () => {
	for (const key of [
		"namaKaryawan",
		"jabatan",
		"namaPerusahaan",
		"penerimaSurat",
		"tempatSurat",
		"tanggalSurat",
		"hariKerjaTerakhir",
	]) {
		for (const value of ["", "   "]) {
			const result = buildResignationLetter({
				...BASE_RESIGNATION,
				[key]: value,
			});
			assert.equal(result.status, "invalid", `${key} kosong`);
			assert.equal(
				result.letter,
				null,
				`${key} tidak boleh menghasilkan surat`
			);
			assert.ok((result.message ?? "").trim().length > 0, `${key} pesan`);
		}
	}

	const withoutReason = buildResignationLetter({
		...BASE_RESIGNATION,
		alasan: "   ",
	});
	assert.equal(withoutReason.status, "valid");
	assert.ok(withoutReason.letter);
	assert.doesNotMatch(withoutReason.letter.teks, /Alasan pengunduran diri:/i);
	assert.doesNotMatch(withoutReason.letter.teks, /undefined/);
	assert.match(withoutReason.letter.teks, /serah terima pekerjaan/i);
});

test("TOOLS-014: jarak pemberitahuan melewati bulan dan tahun kabisat", () => {
	for (const [tanggalSurat, hariKerjaTerakhir, expected] of [
		["2026-12-20", "2027-01-20", 31],
		["2027-01-31", "2027-03-01", 29],
		["2028-02-01", "2028-03-01", 29],
	]) {
		const result = buildResignationLetter({
			...BASE_RESIGNATION,
			tanggalSurat,
			hariKerjaTerakhir,
		});
		assert.equal(result.status, "valid");
		assert.equal(
			result.letter?.jarakPemberitahuanHari,
			expected,
			`${tanggalSurat} ke ${hariKerjaTerakhir}`
		);
	}
});

test("TOOLS-015: sumber dan prerender bebas klaim hukum serta em dash", () => {
	const source = fs.readFileSync(
		path.join(ROOT, "src/pages/tools/SuratPengunduranDiri.tsx"),
		"utf8"
	);
	const prerenderPath = path.join(
		ROOT,
		"dist/id/tools/surat-pengunduran-diri/index.html"
	);
	const prerender = fs.existsSync(prerenderPath)
		? fs.readFileSync(prerenderPath, "utf8")
		: "";

	for (const content of [source, prerender]) {
		assert.doesNotMatch(content, /\u2014/);
		assert.doesNotMatch(content, /\bUU\b|undang-undang|\bpasal\b/i);
		assert.doesNotMatch(content, /kurang dari 30 hari/i);
	}
	assert.doesNotMatch(source, /FAQPage|dangerouslySetInnerHTML/);
});

test("TOOLS-016: ketikan dan tempelan rupiah selalu bisa dihitung", () => {
	for (const [raw, expected] of [
		["6.00.000", 600_000],
		["05", 5],
		["Rp 6.000.000,00", 6_000_000],
		["6,000,000", 6_000_000],
		["abc", 0],
	]) {
		assert.equal(parseIdrInput(formatIdrInput(raw)), expected, raw);
	}
});
