const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const CSV_PATH = path.join(ROOT, "src/data/upah-minimum/2027.csv");
const JSON_PATH = path.join(ROOT, "src/data/upah-minimum/2027.json");
const COLUMNS = [
	"jenis",
	"wilayah",
	"provinsi",
	"tahun",
	"nominal",
	"verifikasi",
	"jenis_sumber",
	"dasar_hukum",
	"url_sumber",
	"tanggal_akses",
	"catatan",
];

function parseCsv(text) {
	const rows = [];
	let row = [];
	let field = "";
	let quoted = false;
	const source = text.replace(/^\uFEFF/, "");

	for (let i = 0; i < source.length; i += 1) {
		const char = source[i];
		if (quoted) {
			if (char === '"') {
				if (source[i + 1] === '"') {
					field += '"';
					i += 1;
				} else {
					quoted = false;
				}
			} else {
				field += char;
			}
			continue;
		}
		if (char === '"') {
			quoted = true;
		} else if (char === ",") {
			row.push(field);
			field = "";
		} else if (char === "\n" || char === "\r") {
			if (char === "\r" && source[i + 1] === "\n") i += 1;
			row.push(field);
			rows.push(row);
			row = [];
			field = "";
		} else {
			field += char;
		}
	}
	if (field !== "" || row.length > 0) {
		row.push(field);
		rows.push(row);
	}
	return rows.filter((fields) => fields.some((value) => value !== ""));
}

function generateData(csvText) {
	const rows = parseCsv(csvText);
	const header = rows.shift() ?? [];
	if (header.length !== COLUMNS.length || header.some((name, i) => name !== COLUMNS[i])) {
		throw new Error(`Header CSV tidak cocok: ${header.join(",")}`);
	}
	const baris = rows.map((fields, index) => {
		if (fields.length !== COLUMNS.length) {
			throw new Error(`Baris ${index + 2} memiliki ${fields.length} kolom, harus ${COLUMNS.length}`);
		}
		const values = Object.fromEntries(COLUMNS.map((name, i) => [name, fields[i]]));
		const tahun = Number(values.tahun);
		if (tahun !== 2026 && tahun !== 2027) {
			throw new Error(`Tahun tidak valid di baris ${index + 2}: ${values.tahun}`);
		}
		return {
			jenis: values.jenis,
			wilayah: values.wilayah,
			provinsi: values.provinsi,
			tahun,
			nominal: values.nominal === "" ? null : values.nominal,
			verifikasi: values.verifikasi,
			jenis_sumber: values.jenis_sumber,
			dasar_hukum: values.dasar_hukum,
			url_sumber: values.url_sumber,
			tanggal_akses: values.tanggal_akses,
			catatan: values.catatan,
		};
	});

	return {
		sumber: {
			repo: "algonacci/riset-panggil-net",
			commit: "e2e7d96",
			file: "hasil/upah-minimum-2027-2026-12-22.csv",
			csv_lokal: "src/data/upah-minimum/2027.csv",
			tanggal_akses: "2026-12-22",
		},
		tanggal_data: "2026-12-22",
		baris,
	};
}

const UMP_PAGE_PROVINCES = ["DKI Jakarta", "Bali"];

function regionSlugs(data) {
	return data.baris
		.filter(
			(row) =>
				row.tahun === 2027 &&
				row.verifikasi === "ok" &&
				(row.jenis === "UMK" || UMP_PAGE_PROVINCES.includes(row.wilayah))
		)
		.map((row) => row.wilayah.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
}

function normalizeNewlines(text) {
	return text.replace(/\r\n/g, "\n");
}

function serialize(data) {
	return `${JSON.stringify(data, null, 2)}\n`;
}

function main() {
	const csvText = fs.readFileSync(CSV_PATH, "utf8");
	const json = serialize(generateData(csvText));
	const check = process.argv.includes("--check");
	if (check) {
		const current = fs.existsSync(JSON_PATH)
			? fs.readFileSync(JSON_PATH, "utf8")
			: "";
		if (normalizeNewlines(current) !== normalizeNewlines(json)) {
			console.error("src/data/upah-minimum/2027.json tidak sama dengan hasil generate.");
			process.exit(1);
		}
		console.log("src/data/upah-minimum/2027.json identik dengan hasil generate.");
		return;
	}
	fs.writeFileSync(JSON_PATH, json, "utf8");
	const data = JSON.parse(json);
	console.log(`src/data/upah-minimum/2027.json: ${data.baris.length} baris.`);
}

if (require.main === module) main();

module.exports = {
	CSV_PATH,
	JSON_PATH,
	COLUMNS,
	generateData,
	regionSlugs,
	serialize,
	parseCsv,
	normalizeNewlines,
};
