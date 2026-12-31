import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import umkScript from "../scripts/umk-data.cjs";
import { formatTanggalIndonesia } from "../src/lib/tools/employment-letter.ts";
import * as umk from "../src/lib/tools/umk.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(import.meta.url);
const routes = require("../scripts/routes.cjs");
const { generateData, serialize, normalizeNewlines } = umkScript;

const csvText = fs.readFileSync(
	path.join(ROOT, "src/data/upah-minimum/2027.csv"),
	"utf8"
);
const jsonText = fs.readFileSync(
	path.join(ROOT, "src/data/upah-minimum/2027.json"),
	"utf8"
);
const dataset = JSON.parse(jsonText);
const listRoute = "/id/tools/umk";
const regionRoutes = umk.UMK_REGION_PAGES.map(
	(page) => `${listRoute}/${page.slug}`
);
const allRoutes = [listRoute, ...regionRoutes];

function decodeHtml(value) {
	return value
		.replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
			String.fromCodePoint(Number.parseInt(hex, 16))
		)
		.replace(/&#(\d+);/g, (_, dec) =>
			String.fromCodePoint(Number.parseInt(dec, 10))
		)
		.replace(/&quot;/g, '"')
		.replace(/&#39;|&apos;/g, "'")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&amp;/g, "&");
}

function textOf(html) {
	return decodeHtml(
		html
			// React separates neighbouring text with empty comments.
			.replace(/<!--[\s\S]*?-->/g, "")
			.replace(/<script[\s\S]*?<\/script>/gi, " ")
			.replace(/<style[\s\S]*?<\/style>/gi, " ")
			.replace(/<[^>]*>/g, " ")
	)
		.replace(/\s+/g, " ")
		.trim();
}

function normalize(value) {
	return value.replace(/\s+/g, " ").trim();
}

function htmlPath(route) {
	return path.join(ROOT, "dist", route.replace(/^\/+/, ""), "index.html");
}

function readRouteHtml(route) {
	const file = htmlPath(route);
	assert.ok(
		fs.existsSync(file),
		`Missing ${file}; jalankan npm run build:static`
	);
	return fs.readFileSync(file, "utf8");
}

function getAttr(openingTag, name) {
	const match = new RegExp(`\\b${name}="([^"]*)"`).exec(openingTag);
	return match ? decodeHtml(match[1]) : null;
}

function extractBlocks(html, tag, attrName) {
	const pattern = new RegExp(
		`<${tag}\\b[^>]*\\b${attrName}\\b[^>]*>[\\s\\S]*?</${tag}>`,
		"gi"
	);
	return html.match(pattern) ?? [];
}

function openingTag(block) {
	return block.slice(0, block.indexOf(">") + 1);
}

function hrefsIn(html) {
	return Array.from(html.matchAll(/\bhref="([^"]*)"/g), (match) =>
		decodeHtml(match[1])
	);
}

function extractTitle(html) {
	const match = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
	assert.ok(match, "title tag missing");
	return textOf(match[1]);
}

function extractDescription(html) {
	const match =
		/<meta[^>]*\bname="description"[^>]*>/i.exec(html) ??
		/<meta[^>]*\bcontent="([^"]*)"[^>]*\bname="description"[^>]*>/i.exec(html);
	assert.ok(match, "description meta missing");
	const content = /\bcontent="([^"]*)"/i.exec(match[0]);
	assert.ok(content, "description content missing");
	return decodeHtml(content[1]);
}

function extractH1(html) {
	const matches = Array.from(
		html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi),
		(match) => textOf(match[1])
	);
	assert.equal(matches.length, 1, "halaman harus punya satu H1");
	return matches[0];
}

function extractJsonLd(html) {
	const blocks = Array.from(
		html.matchAll(
			/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi
		),
		(match) => match[1]
	);
	assert.ok(blocks.length > 0, "JSON-LD missing");
	return blocks.map((block) => JSON.parse(block));
}

function rowKey(row) {
	return `${row.jenis}|${row.wilayah}|${row.provinsi}|${row.tahun}`;
}

function parseListEntries(html) {
	const provinces = new Map(
		extractBlocks(html, "section", "data-umk-province").map((block) => [
			getAttr(openingTag(block), "data-umk-province"),
			block,
		])
	);
	return [
		...extractBlocks(html, "article", "data-umk-entry"),
		...extractBlocks(html, "li", "data-umk-entry"),
	].map((block) => {
		const tag = openingTag(block);
		const jenis = getAttr(tag, "data-jenis");
		// Sumber UMK ditulis sekali di kepala provinsi.
		const sourceBlock =
			jenis === "UMK" ? provinces.get(getAttr(tag, "data-provinsi")) : block;
		return {
			block,
			sourceText: textOf(sourceBlock),
			sourceHrefs: hrefsIn(sourceBlock),
			jenis,
			wilayah: getAttr(tag, "data-wilayah"),
			provinsi: getAttr(tag, "data-provinsi"),
			tahun: Number(getAttr(tag, "data-tahun")),
			text: textOf(block),
		};
	});
}

function parseCents(nominal) {
	const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(nominal);
	assert.ok(match, `nominal tidak valid: ${nominal}`);
	return (
		BigInt(match[1]) * 100n + BigInt((match[2] ?? "").padEnd(2, "0") || "0")
	);
}

function parseRupiahToCents(formatted) {
	const match = /^Rp([\d.]+)(?:,(\d+))?$/.exec(formatted);
	assert.ok(match, `format rupiah tidak valid: ${formatted}`);
	return (
		BigInt(match[1].replaceAll(".", "")) * 100n +
		BigInt((match[2] ?? "").padEnd(2, "0") || "0")
	);
}

function hiddenFormattedValues() {
	return dataset.baris
		.filter(
			(row) =>
				(row.verifikasi === "diragukan" ||
					row.verifikasi === "konflik_sumber") &&
				row.nominal
		)
		.map((row) => umk.formatRupiah(row.nominal));
}

test("UMK-001: daftar dan 270 halaman wilayah cocok dengan CSV", () => {
	const expectedPages = umk.UMK_REGION_PAGES;
	assert.equal(expectedPages.length, 270);
	assert.equal(new Set(expectedPages.map((page) => page.slug)).size, 270);
	for (const page of expectedPages) {
		assert.doesNotMatch(page.slug, /20\d{2}/);
		const row = umk.getRegionRow(dataset, page, 2027);
		assert.ok(row, `baris 2027 tidak ada untuk ${page.slug}`);
		assert.equal(row.jenis, page.jenis);
		assert.equal(row.provinsi, page.provinsi);
		assert.equal(umk.getRegionPage(page.slug), page);
	}
	const expectedFromCsv = dataset.baris.filter(
		(row) =>
			row.tahun === 2027 &&
			row.verifikasi === "ok" &&
			(row.jenis === "UMK" || row.jenis === "UMP")
	);
	assert.equal(expectedFromCsv.length, 270);
	assert.equal(expectedPages.filter((page) => page.jenis === "UMP").length, 34);
	for (const wilayah of [
		"Sulawesi Tengah",
		"Papua Barat",
		"Papua Tengah",
		"Papua Pegunungan",
	]) {
		assert.equal(umk.getRegionPage(umk.slugify(wilayah)), null, wilayah);
		assert.ok(
			!routes.ID_ONLY_PAGES.some(
				(page) => page.path === `/tools/umk/${umk.slugify(wilayah)}`
			),
			wilayah
		);
	}
	assert.deepEqual(
		new Set(
			expectedFromCsv.map(
				(row) => `${row.jenis}|${row.wilayah}|${row.provinsi}`
			)
		),
		new Set(
			expectedPages.map(
				(page) =>
					`${page.jenis}|${page.jenis === "UMP" ? page.provinsi : page.wilayah}|${page.provinsi}`
			)
		)
	);
	const umkRoutes = routes.ID_ONLY_PAGES.map((page) => page.path).filter((p) =>
		p.startsWith("/tools/umk")
	);
	const expectedRoutePaths = [
		"/tools/umk",
		...expectedPages.map((page) => `/tools/umk/${page.slug}`),
	];
	assert.deepEqual(umkRoutes.slice().sort(), expectedRoutePaths.slice().sort());
	assert.equal(umkRoutes.length, 271);
	const prerender = routes.getPrerenderPaths();
	for (const routePath of expectedRoutePaths)
		assert.ok(prerender.includes(`/id${routePath}`));
	assert.equal(umk.getRegionPage("kota-palembang"), null);
	assert.equal(umk.getRegionPage("kabupaten-buleleng"), null);
	assert.ok(
		!routes.ID_ONLY_PAGES.some((page) => page.path.includes("kota-palembang"))
	);
	const notFound = fs.readFileSync(path.join(ROOT, "dist/404.html"), "utf8");
	assert.match(notFound, /noindex/);
});

test("UMK-002: slug tanpa tahun, title dan H1 memuat nama serta 2027", () => {
	const listHtml = readRouteHtml(listRoute);
	const listTitle = extractTitle(listHtml);
	const listH1 = extractH1(listHtml);
	for (const value of [listTitle, listH1]) {
		assert.match(value, /UMK/);
		assert.match(value, /UMP/);
		assert.match(value, /2027/);
	}
	for (const page of umk.UMK_REGION_PAGES) {
		assert.doesNotMatch(page.slug, /20\d{2}/);
		const html = readRouteHtml(`${listRoute}/${page.slug}`);
		const title = extractTitle(html);
		const h1 = extractH1(html);
		assert.ok(title.includes(page.label), `${page.slug}: title ${title}`);
		assert.ok(title.includes("2027"), `${page.slug}: title ${title}`);
		assert.ok(
			title.length <= 62,
			`${page.slug}: title ${title.length} ${title}`
		);
		if (page.jenis === "UMP") {
			assert.ok(title.includes("UMP"), `${page.slug}: title ${title}`);
			assert.ok(title.includes("UMR"), `${page.slug}: title ${title}`);
		}
		const description = extractDescription(html);
		assert.ok(
			description.length >= 90 && description.length <= 155,
			`${page.slug}: description ${description.length} ${description}`
		);
		assert.ok(h1.includes(page.label), `${page.slug}: H1 ${h1}`);
		assert.ok(h1.includes("2027"), `${page.slug}: H1 ${h1}`);
	}
	for (const page of umk.UMK_REGION_PAGES) {
		const html = readRouteHtml(`${listRoute}/${page.slug}`);
		const { row2027 } = umk.buildRegionView(umk.UMK_DATASET, page);
		const sk = umk.getSkNumber(row2027);
		const promised = extractTitle(html).includes("Nomor SK");
		assert.ok(!promised || sk, `${page.slug}: judul menjanjikan nomor SK`);
		if (sk) assert.ok(extractDescription(html).includes(sk), page.slug);
	}
	const bekasiHtml = readRouteHtml(`${listRoute}/kabupaten-bekasi`);
	assert.ok(extractTitle(bekasiHtml).includes("Kabupaten Bekasi (Cikarang)"));
	assert.ok(extractH1(bekasiHtml).includes("Kabupaten Bekasi (Cikarang)"));
});

test("UMK-003: 2027.json sama dengan 2027.csv dan regenerate identik", () => {
	const regenerated = generateData(csvText);
	assert.equal(
		normalizeNewlines(serialize(regenerated)),
		normalizeNewlines(jsonText)
	);
	assert.deepEqual(dataset, regenerated);
	assert.equal(dataset.baris.length, 1092);
	assert.equal(dataset.tanggal_data, "2026-12-30");
	assert.equal(dataset.sumber.repo, "algonacci/riset-panggil-net");
	assert.match(dataset.sumber.commit, /^[0-9a-f]{7}$/);
	assert.equal(dataset.sumber.file, "hasil/upah-minimum-2027-2026-12-22.csv");
	assert.equal(dataset.sumber.csv_lokal, "src/data/upah-minimum/2027.csv");
	assert.equal(dataset.sumber.tanggal_akses, "2026-12-22");
	const statusCounts = {};
	for (const row of dataset.baris) {
		statusCounts[row.verifikasi] = (statusCounts[row.verifikasi] ?? 0) + 1;
	}
	assert.deepEqual(statusCounts, {
		ok: 558,
		konflik_sumber: 7,
		diragukan: 5,
		ikut_ump: 498,
		estimasi: 24,
	});
	const keys = new Set(dataset.baris.map(rowKey));
	assert.equal(keys.size, 1092);
	const check = spawnSync(
		process.execPath,
		[path.join(ROOT, "scripts/umk-data.cjs"), "--check"],
		{ encoding: "utf8" }
	);
	assert.equal(check.status, 0, check.stderr || check.stdout);
});

test("UMK-004: file UMK bebas fetch, XMLHttpRequest, dan sendBeacon", () => {
	for (const relative of [
		"src/lib/tools/umk.ts",
		"src/pages/tools/UmkShared.tsx",
		"src/pages/tools/UmkList.tsx",
		"src/pages/tools/UmkRegion.tsx",
		"scripts/umk-data.cjs",
	]) {
		const content = fs.readFileSync(path.join(ROOT, relative), "utf8");
		assert.doesNotMatch(
			content,
			/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon/,
			relative
		);
	}
});

test("UMK-005: diragukan dan konflik_sumber tidak dirender sebagai angka final", () => {
	for (const row of dataset.baris) {
		if (row.verifikasi === "diragukan") {
			const display = umk.describeNominal(dataset, row);
			assert.equal(display.kind, "belum-ada-sk");
			assert.equal(display.label, "Belum ada SK resmi");
			assert.equal(display.formatted, null);
		}
		if (row.verifikasi === "konflik_sumber") {
			const display = umk.describeNominal(dataset, row);
			assert.equal(display.kind, "belum-final");
			assert.equal(display.formatted, null);
		}
	}
	const hidden = hiddenFormattedValues();
	for (const route of allRoutes) {
		const html = readRouteHtml(route);
		const text = textOf(html);
		for (const value of hidden) {
			assert.ok(!text.includes(value), `${route} memuat ${value}`);
		}
	}
	const listHtml = readRouteHtml(listRoute);
	for (const row of dataset.baris) {
		if (row.verifikasi === "diragukan" && row.tahun === 2027) {
			const entry = parseListEntries(listHtml).find(
				(item) =>
					item.jenis === row.jenis &&
					item.wilayah === row.wilayah &&
					item.provinsi === row.provinsi &&
					item.tahun === row.tahun
			);
			assert.ok(entry, `baris ${row.wilayah} tidak ada di daftar`);
			assert.ok(entry.text.includes("Belum ada SK resmi"));
		}
	}
	const papua = parseListEntries(listHtml).find(
		(entry) => entry.wilayah === "Papua Pegunungan" && entry.tahun === 2027
	);
	assert.ok(papua, "Papua Pegunungan 2027 harus tampil di daftar");
	assert.ok(papua.text.includes("Belum ada SK resmi"));
});

test("UMK-006: ikut_ump menampilkan pesan UMP provinsi dan hanya di daftar", () => {
	const ikutRows = dataset.baris.filter(
		(row) => row.tahun === 2027 && row.verifikasi === "ikut_ump"
	);
	assert.equal(ikutRows.length, 248);
	const listHtml = readRouteHtml(listRoute);
	const entries = parseListEntries(listHtml);
	for (const row of ikutRows) {
		const display = umk.describeNominal(dataset, row);
		assert.equal(display.kind, "ikut-ump");
		const ump = umk.findUmpRow(dataset, row.provinsi, 2027);
		const umpFinal = ump.verifikasi === "ok";
		const nominal = umpFinal ? umk.formatRupiah(ump.nominal) : null;
		const expected = nominal ? `Ikut UMP ${nominal}` : "Ikut UMP, belum final";
		assert.equal(display.label, expected);
		assert.equal(display.formatted, nominal);
		assert.equal(display.referencedRow, umpFinal ? ump : null);
		const entry = entries.find(
			(item) =>
				item.jenis === row.jenis &&
				item.wilayah === row.wilayah &&
				item.provinsi === row.provinsi &&
				item.tahun === row.tahun
		);
		assert.ok(entry, `baris ${row.wilayah} tidak ada di daftar`);
		assert.ok(entry.text.includes(expected), `${row.wilayah}: pesan`);
		assert.ok(
			entry.sourceText.includes(normalize(umk.sourceText(row))),
			`${row.wilayah}: SK UMK`
		);
		if (umpFinal) {
			assert.ok(
				entry.sourceText.includes(normalize(umk.sourceText(ump))),
				`${row.wilayah}: SK UMP`
			);
			assert.ok(
				entry.sourceHrefs.includes(ump.url_sumber),
				`${row.wilayah}: url UMP`
			);
		}
		assert.ok(
			entry.sourceHrefs.includes(row.url_sumber),
			`${row.wilayah}: url UMK`
		);
		assert.ok(
			entry.sourceText.includes(formatTanggalIndonesia(row.tanggal_akses))
		);
		const slug = umk.slugify(row.wilayah);
		assert.equal(umk.getRegionPage(slug), null);
		assert.ok(!regionRoutes.includes(`${listRoute}/${slug}`));
	}
	const ikut2026 = dataset.baris.find(
		(row) => row.tahun === 2026 && row.verifikasi === "ikut_ump"
	);
	assert.ok(ikut2026);
	assert.equal(umk.describeNominal(dataset, ikut2026).kind, "tidak-tampil");
	assert.equal(umk.describeNominal(dataset, ikut2026).formatted, null);
});

test("UMK-018: gaji bersih dan lembur tiap halaman dihitung dari nominal halamannya", () => {
	const rupiah = (value) =>
		`Rp${String(value).replace(/\B(?=(\d{3})+$)/g, ".")}`;
	for (const page of umk.UMK_REGION_PAGES) {
		const { row2027 } = umk.buildRegionView(dataset, page);
		const upah = Math.round(Number(row2027.nominal));
		const html = readRouteHtml(`${listRoute}/${page.slug}`);
		const text = textOf(html);
		const iuran = [
			Math.round(upah * 0.01),
			Math.round(upah * 0.02),
			Math.round(upah * 0.01),
		];
		const pph = /PPh 21, TER [\d,]+% ?Rp([\d.]+)/.exec(text);
		assert.ok(pph, `${page.slug}: PPh 21`);
		const pajak = Number(pph[1].replaceAll(".", ""));
		const bersih = upah - iuran[0] - iuran[1] - iuran[2] - pajak;
		assert.ok(
			text.includes(`Gaji bersih per bulan ${rupiah(bersih)}`) ||
				text.includes(`Gaji bersih per bulan${rupiah(bersih)}`),
			`${page.slug}: gaji bersih ${rupiah(bersih)}`
		);
		for (const kali of [1.5, 3.5, 5.5]) {
			const nilai = rupiah(Math.round((upah / 173) * kali));
			assert.ok(text.includes(nilai), `${page.slug}: lembur ${kali}x`);
		}
	}
});

test("UMK-017: estimasi selalu berlabel, tanpa halaman, dan tidak di bawah UMP", () => {
	const entries = parseListEntries(readRouteHtml(listRoute));
	const rows = dataset.baris.filter((row) => row.verifikasi === "estimasi");
	assert.ok(rows.length > 0);
	for (const row of rows) {
		assert.equal(row.tahun, 2027, row.wilayah);
		assert.match(row.dasar_hukum, /^Estimasi.*SK gubernur belum ditemukan$/);
		assert.equal(umk.getRegionPage(umk.slugify(row.wilayah)), null);
		assert.equal(umk.hitungKenaikan(row, { ...row, verifikasi: "ok" }), null);
		const entry = entries.find((item) => item.wilayah === row.wilayah);
		assert.ok(
			entry.text.includes(`Estimasi ${umk.formatRupiah(row.nominal)}`),
			row.wilayah
		);
		const ump = umk.findUmpRow(dataset, row.provinsi, 2027);
		assert.ok(Number(row.nominal) >= Number(ump.nominal), row.wilayah);
	}
});

test("UMK-007: pembanding 2026 hanya dari baris ok dan tampil di semua halaman wilayah", () => {
	for (const page of umk.UMK_REGION_PAGES) {
		const row2026 = umk.findUmkRow(
			dataset,
			page.jenis,
			page.jenis === "UMP" ? page.provinsi : page.wilayah,
			page.provinsi,
			2026
		);
		assert.ok(row2026);
		const html = readRouteHtml(`${listRoute}/${page.slug}`);
		const comparison = extractBlocks(html, "section", "data-umk-comparison");
		const view = umk.buildRegionView(dataset, page);
		if (row2026.verifikasi === "ok" && row2026.nominal) {
			assert.equal(umk.getComparison2026(dataset, page), row2026);
			assert.equal(view.row2026, row2026);
			assert.equal(
				view.display2026?.formatted,
				umk.formatRupiah(row2026.nominal)
			);
			assert.equal(comparison.length, 1, `${page.slug}: pembanding 2026`);
			const block = comparison[0];
			assert.ok(textOf(block).includes(umk.formatRupiah(row2026.nominal)));
			assert.ok(textOf(block).includes(normalize(umk.sourceText(row2026))));
			assert.ok(hrefsIn(block).includes(row2026.url_sumber));
			assert.ok(
				textOf(block).includes(formatTanggalIndonesia(row2026.tanggal_akses))
			);
		} else {
			assert.equal(umk.getComparison2026(dataset, page), null);
			assert.equal(view.row2026, null);
			assert.equal(view.display2026, null);
			assert.equal(comparison.length, 0, `${page.slug}: 2026 tidak ok`);
			assert.ok(
				textOf(html).includes(
					"Angka 2026 belum ditampilkan karena sumbernya belum bisa dipastikan."
				),
				`${page.slug}: catatan 2026`
			);
			if (row2026.nominal) {
				assert.ok(
					!textOf(html).includes(umk.formatRupiah(row2026.nominal)),
					`${page.slug}: angka 2026 tidak final`
				);
			}
		}
	}
	for (const row of dataset.baris.filter((item) => item.tahun === 2026)) {
		if (row.verifikasi === "ok") {
			assert.equal(umk.describeNominal(dataset, row).kind, "nominal");
		} else if (row.verifikasi === "ikut_ump") {
			assert.equal(umk.describeNominal(dataset, row).kind, "tidak-tampil");
		} else {
			assert.equal(umk.describeNominal(dataset, row).formatted, null);
		}
	}
});

test("UMK-008: nominal berdesimal diformat apa adanya tanpa pembulatan", () => {
	const decimalRows = dataset.baris.filter((row) => row.nominal?.includes("."));
	assert.equal(decimalRows.length, 92);
	for (const row of dataset.baris) {
		if (!row.nominal) continue;
		const formatted = umk.formatRupiah(row.nominal);
		assert.equal(parseRupiahToCents(formatted), parseCents(row.nominal));
		if (row.nominal.includes(".")) {
			const decimals = row.nominal.split(".")[1];
			assert.ok(
				formatted.endsWith(`,${decimals}`),
				`${row.wilayah} ${row.tahun}`
			);
		}
	}
	assert.equal(umk.formatRupiah("5659011.72"), "Rp5.659.011,72");
	assert.equal(umk.formatRupiah("3100881.40"), "Rp3.100.881,40");
	const checks = [
		["kota-surabaya", "Rp5.659.011,72"],
		["kota-tangerang", "Rp5.750.389,31"],
		["kabupaten-gianyar", "Rp4.651.719,23"],
		["kabupaten-tabanan", "Rp4.589.011,78"],
	];
	for (const [slug, value] of checks) {
		const html = readRouteHtml(`${listRoute}/${slug}`);
		const main = extractBlocks(html, "section", "data-umk-main")[0];
		assert.ok(textOf(main).includes(value), `${slug}: ${value}`);
	}
	const listHtml = readRouteHtml(listRoute);
	const listText = textOf(listHtml);
	for (const row of decimalRows.filter(
		(item) => item.tahun === 2027 && item.verifikasi === "ok"
	)) {
		assert.ok(
			listText.includes(umk.formatRupiah(row.nominal)),
			`${row.wilayah}: daftar`
		);
	}
});

test("UMK-009: setiap angka memuat SK, tautan sumber, dan tanggal dari CSV", () => {
	const listHtml = readRouteHtml(listRoute);
	const entries = parseListEntries(listHtml);
	assert.equal(entries.length, 546);
	for (const entry of entries) {
		const row = dataset.baris.find(
			(item) =>
				item.jenis === entry.jenis &&
				item.wilayah === entry.wilayah &&
				item.provinsi === entry.provinsi &&
				item.tahun === entry.tahun
		);
		assert.ok(row, `baris untuk ${entry.wilayah} tidak ditemukan`);
		assert.ok(
			entry.sourceText.includes(normalize(umk.sourceText(row))),
			`${entry.wilayah}: SK`
		);
		assert.ok(
			entry.sourceHrefs.includes(row.url_sumber),
			`${entry.wilayah}: url`
		);
		assert.ok(
			entry.sourceText.includes(formatTanggalIndonesia(row.tanggal_akses)),
			`${entry.wilayah}: tanggal`
		);
		const display = umk.describeNominal(dataset, row);
		if (display.referencedRow) {
			assert.ok(
				entry.sourceText.includes(
					normalize(umk.sourceText(display.referencedRow))
				),
				`${entry.wilayah}: SK rujukan`
			);
			assert.ok(
				entry.sourceHrefs.includes(display.referencedRow.url_sumber),
				`${entry.wilayah}: url rujukan`
			);
		}
		if (display.kind === "nominal") {
			assert.ok(textOf(entry.block).includes(display.formatted ?? ""));
		}
	}
	for (const page of umk.UMK_REGION_PAGES) {
		const html = readRouteHtml(`${listRoute}/${page.slug}`);
		const mainBlock = extractBlocks(html, "section", "data-umk-main")[0];
		assert.ok(mainBlock, `${page.slug}: main`);
		const view = umk.buildRegionView(dataset, page);
		assert.ok(
			textOf(mainBlock).includes(normalize(umk.sourceText(view.row2027)))
		);
		assert.ok(hrefsIn(mainBlock).includes(view.row2027.url_sumber));
		assert.ok(
			textOf(mainBlock).includes(
				formatTanggalIndonesia(view.row2027.tanggal_akses)
			)
		);
	}
});

test("UMK-010: menjelaskan UMR, UMP, UMK, dan dasar hukum di semua halaman", () => {
	const required = [
		"UMR",
		"UMP",
		"UMK",
		"UU 27/2026",
		"PP 36/2021",
		"PP 49/2025",
		"KEP-226/MEN/2000",
		"istilah resmi",
		"sebutan populer",
	];
	for (const route of allRoutes) {
		const text = textOf(readRouteHtml(route));
		for (const phrase of required) {
			assert.ok(text.includes(phrase), `${route} tidak memuat ${phrase}`);
		}
		assert.doesNotMatch(
			text,
			/UMR\s+(adalah\s+|merupakan\s+|sebagai\s+)?istilah\s+resmi/i
		);
		assert.doesNotMatch(text, /istilah\s+resmi\s+UMR/i);
	}
});

test("UMK-011: semua halaman UMK menaut ke empat CTA", () => {
	const expected = [
		"/id/tools/kalkulator-pph-21",
		"/id/tools/kalkulator-thr",
		"/id/tools/slip-gaji-online",
		"/id/modules/hris",
	];
	for (const route of allRoutes) {
		const html = readRouteHtml(route);
		const hrefs = hrefsIn(html);
		for (const target of expected) {
			assert.ok(hrefs.includes(target), `${route} tidak menaut ke ${target}`);
		}
	}
});

test("UMK-012: JSON-LD valid dan tanpa klaim karangan", () => {
	const forbiddenKeys = new Set([
		"aggregateRating",
		"review",
		"awards",
		"award",
	]);
	const forbiddenTypes = new Set([
		"AggregateRating",
		"Review",
		"Award",
		"Person",
	]);
	const hidden = hiddenFormattedValues();
	for (const route of allRoutes) {
		const html = readRouteHtml(route);
		const blocks = extractJsonLd(html);
		const serialized = blocks.map((block) => JSON.stringify(block)).join("\n");
		for (const value of hidden)
			assert.ok(!serialized.includes(value), `${route} JSON-LD ${value}`);
		for (const block of blocks) {
			assert.equal(block["@context"], "https://schema.org");
			const visit = (value) => {
				if (Array.isArray(value)) {
					value.forEach(visit);
				} else if (value && typeof value === "object") {
					for (const [key, child] of Object.entries(value)) {
						assert.ok(!forbiddenKeys.has(key), `${route}: JSON-LD key ${key}`);
						if (key === "@type" && typeof child === "string") {
							assert.ok(
								!forbiddenTypes.has(child),
								`${route}: JSON-LD type ${child}`
							);
						}
						visit(child);
					}
				}
			};
			visit(block);
		}
		if (route === listRoute) {
			assert.ok(
				!/Rp[\d.]+/.test(serialized),
				"JSON-LD daftar memuat angka rupiah"
			);
		} else {
			const page = umk.getRegionPage(route.split("/").slice(-1)[0]);
			assert.ok(page);
			const view = umk.buildRegionView(dataset, page);
			const allowed = new Set(
				[
					view.display2027?.formatted,
					view.display2026?.formatted,
					view.kenaikan?.rupiah,
				].filter(Boolean)
			);
			const amounts = serialized.match(/Rp[\d.]+(?:,\d+)?/g) ?? [];
			for (const amount of amounts) {
				assert.ok(allowed.has(amount), `${route}: JSON-LD memuat ${amount}`);
			}
		}
	}
});

test("UMK-013: 271 URL UMK hanya di sitemap-id, routes, dan tanpa hreflang EN/ZH", () => {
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
	const blocks = Array.from(
		idMap.matchAll(/<url>[\s\S]*?<\/url>/g),
		(match) => match[0]
	);
	for (const route of allRoutes) {
		const loc = `https://omniflow.id${route}`;
		const matches = blocks.filter((block) =>
			block.includes(`<loc>${loc}</loc>`)
		);
		assert.equal(matches.length, 1, `${route}: jumlah entri sitemap`);
		assert.ok(
			!matches[0].includes("hreflang="),
			`${route}: hreflang tidak boleh ada`
		);
		assert.ok(
			fs.existsSync(htmlPath(route)),
			`${route}: halaman tidak diprerender`
		);
	}
	assert.ok(!enMap.includes("/tools/umk"));
	assert.ok(!zhMap.includes("/tools/umk"));
	assert.ok(!enMap.includes("/tools/umk") && !zhMap.includes("/tools/umk"));
	const idOnly = routes.ID_ONLY_PAGES.filter((page) =>
		page.path.includes("/tools/umk")
	);
	assert.equal(idOnly.length, 271);
});

test("UMK-014: daftar memuat 546 baris 2027, 270 tautan, dan pencarian alias", () => {
	const html = readRouteHtml(listRoute);
	const entries = parseListEntries(html);
	assert.equal(entries.length, 546);
	assert.equal(entries.filter((entry) => entry.jenis === "UMP").length, 38);
	assert.equal(entries.filter((entry) => entry.jenis === "UMK").length, 508);
	const entryKeys = new Set(
		entries.map(
			(entry) =>
				`${entry.jenis}|${entry.wilayah}|${entry.provinsi}|${entry.tahun}`
		)
	);
	const expectedKeys = new Set(
		dataset.baris.filter((row) => row.tahun === 2027).map(rowKey)
	);
	assert.deepEqual(entryKeys, expectedKeys);
	const linkHrefs = hrefsIn(html).filter((href) =>
		href.startsWith(`${listRoute}/`)
	);
	assert.equal(new Set(linkHrefs).size, 270);
	assert.deepEqual(
		new Set(linkHrefs),
		new Set(umk.UMK_REGION_PAGES.map((page) => `${listRoute}/${page.slug}`))
	);
	assert.match(html, /id="umk-search"/);
	const searchEntries = umk.getDirectoryEntries(dataset);
	const cari = (query) => umk.searchDirectory(searchEntries, query);
	assert.deepEqual(
		cari("umr cikarang 2027").map((entry) => entry.page?.slug),
		["kabupaten-bekasi"]
	);
	assert.ok(
		cari("umr jakarta").some((entry) => entry.page?.slug === "dki-jakarta")
	);
	assert.ok(cari("umr bali").some((entry) => entry.page?.slug === "bali"));
	assert.ok(
		cari("umr jogja 2027").some((entry) => entry.page?.slug === "di-yogyakarta")
	);
	assert.ok(
		cari("ump jabar 2027").some((entry) => entry.page?.slug === "jawa-barat")
	);
	assert.ok(
		cari("ump jateng 2027").some((entry) => entry.page?.slug === "jawa-tengah")
	);
	assert.ok(
		cari("ump jatim 2027").some((entry) => entry.page?.slug === "jawa-timur")
	);
	assert.ok(
		cari("ump sumut 2027").some(
			(entry) => entry.page?.slug === "sumatera-utara"
		)
	);
	assert.ok(
		cari("ump sulsel 2027").some(
			(entry) => entry.page?.slug === "sulawesi-selatan"
		)
	);
	assert.ok(
		cari("ump kaltim 2027").some(
			(entry) => entry.page?.slug === "kalimantan-timur"
		)
	);
	assert.ok(
		cari("umk surabaya 2027").some(
			(entry) => entry.page?.slug === "kota-surabaya"
		)
	);
	assert.ok(textOf(html).includes("Kabupaten Bekasi (Cikarang)"));
});

test("UMK-015: teks sumber dan HTML halaman UMK bebas em dash", () => {
	const files = [
		"src/lib/tools/umk.ts",
		"src/pages/tools/UmkShared.tsx",
		"src/pages/tools/UmkList.tsx",
		"src/pages/tools/UmkRegion.tsx",
		"scripts/umk-data.cjs",
		"src/data/upah-minimum/2027.csv",
		"src/data/upah-minimum/2027.json",
	];
	for (const relative of files) {
		const content = fs.readFileSync(path.join(ROOT, relative), "utf8");
		assert.ok(!content.includes("\u2014"), `${relative} memuat em dash`);
	}
	for (const route of allRoutes) {
		const html = readRouteHtml(route);
		assert.ok(!html.includes("\u2014"), `${route} memuat em dash`);
	}
});

test("UMK-016: kenaikan 2026 ke 2027 dihitung dari data dan tampil", () => {
	for (const page of umk.UMK_REGION_PAGES) {
		const view = umk.buildRegionView(dataset, page);
		const html = readRouteHtml(`${listRoute}/${page.slug}`);
		const section = extractBlocks(html, "section", "data-umk-increase");
		if (view.row2026) {
			assert.ok(view.row2027 && view.kenaikan);
			const current = parseCents(view.row2027.nominal);
			const previous = parseCents(view.row2026.nominal);
			const difference = current - previous;
			assert.equal(
				parseRupiahToCents(view.kenaikan.rupiah),
				difference,
				page.slug
			);
			const expectedBp =
				(difference * 10000n * 2n + previous) / (previous * 2n);
			const whole = expectedBp / 100n;
			const decimal = String(expectedBp % 100n).padStart(2, "0");
			assert.equal(view.kenaikan.persen, `${whole},${decimal}%`, page.slug);
			assert.equal(section.length, 1, `${page.slug}: bagian kenaikan`);
			assert.ok(
				textOf(section[0]).includes(
					`${view.kenaikan.rupiah} (${view.kenaikan.persen})`
				),
				`${page.slug}: teks kenaikan`
			);
		} else {
			assert.equal(view.kenaikan, null, page.slug);
			assert.equal(section.length, 0, `${page.slug}: kenaikan tanpa 2026 ok`);
		}
	}
	const bekasi = umk.buildRegionView(
		dataset,
		umk.getRegionPage("kabupaten-bekasi")
	);
	assert.deepEqual(bekasi.kenaikan, { rupiah: "Rp488.771", persen: "8,23%" });
	const surabaya = umk.buildRegionView(
		dataset,
		umk.getRegionPage("kota-surabaya")
	);
	assert.deepEqual(surabaya.kenaikan, {
		rupiah: "Rp370.215,72",
		persen: "7,00%",
	});
	const doubtful2027 = dataset.baris.find(
		(row) =>
			row.jenis === "UMP" &&
			row.wilayah === "Papua Tengah" &&
			row.tahun === 2027
	);
	const ok2026 = dataset.baris.find(
		(row) =>
			row.jenis === "UMP" &&
			row.wilayah === "Papua Tengah" &&
			row.tahun === 2026
	);
	assert.equal(umk.hitungKenaikan(doubtful2027, ok2026), null);
	const conflict2026 = dataset.baris.find(
		(row) => row.verifikasi === "konflik_sumber" && row.tahun === 2026
	);
	const conflict2027 = dataset.baris.find(
		(row) =>
			row.jenis === conflict2026.jenis &&
			row.wilayah === conflict2026.wilayah &&
			row.tahun === 2027
	);
	assert.equal(umk.hitungKenaikan(conflict2027, conflict2026), null);
});

test("UMK-017: daftar provinsi urut nominal dan ikut_ump paling akhir", () => {
	for (const group of umk.groupByProvince(
		umk
			.getDirectoryEntries(dataset)
			.filter((entry) => entry.row.jenis === "UMK")
	)) {
		const cents = group.entries.map(({ row }) =>
			row.nominal ? parseCents(row.nominal) : 0n
		);
		for (let i = 1; i < cents.length; i += 1) {
			assert.ok(cents[i - 1] >= cents[i], `${group.provinsi}: urutan ${i}`);
		}
	}
});

test("UMK-018: halaman wilayah menaut semua halaman UMK lain di provinsinya", () => {
	for (const page of umk.UMK_REGION_PAGES) {
		const html = readRouteHtml(`${listRoute}/${page.slug}`);
		const [block = ""] = extractBlocks(html, "ul", "data-umk-siblings");
		const expected = umk.UMK_REGION_PAGES.filter(
			(other) =>
				other.jenis === "UMK" &&
				other.provinsi === page.provinsi &&
				other !== page
		).map((other) => `${listRoute}/${other.slug}`);
		assert.deepEqual(hrefsIn(block).sort(), expected.sort(), page.slug);
	}
});
