import rawDataset from "../../data/upah-minimum/2027.json" with {
	type: "json",
};

export type UmkJenis = "UMP" | "UMK";
export type UmkVerifikasi =
	| "ok"
	| "konflik_sumber"
	| "diragukan"
	| "ikut_ump"
	| "estimasi";

export interface UmkRow {
	jenis: UmkJenis;
	wilayah: string;
	provinsi: string;
	tahun: number;
	nominal: string | null;
	verifikasi: UmkVerifikasi;
	jenis_sumber: string;
	dasar_hukum: string;
	url_sumber: string;
	tanggal_akses: string;
	catatan: string;
}

export interface UmkDataset {
	sumber: {
		repo: string;
		commit: string;
		file: string;
		csv_lokal: string;
		tanggal_akses: string;
	};
	tanggal_data: string;
	baris: UmkRow[];
}

export interface UmkRegionPage {
	slug: string;
	jenis: UmkJenis;
	wilayah: string;
	provinsi: string;
	label: string;
	aliases: string[];
}

export const UMK_LIST_PATH = "/id/tools/umk";

export const UMK_DATASET = rawDataset as unknown as UmkDataset;

const PAGE_NAMES: Record<string, { label?: string; aliases: string[] }> = {
	"kabupaten-bekasi": {
		label: "Kabupaten Bekasi (Cikarang)",
		aliases: ["cikarang"],
	},
	"dki-jakarta": { aliases: ["jakarta"] },
	bali: { aliases: ["umr bali"] },
	"di-yogyakarta": { aliases: ["jogja", "yogya", "diy"] },
	"jawa-barat": { aliases: ["jabar"] },
	"jawa-tengah": { aliases: ["jateng"] },
	"jawa-timur": { aliases: ["jatim"] },
	"sumatera-utara": { aliases: ["sumut"] },
	"sumatera-barat": { aliases: ["sumbar"] },
	"sumatera-selatan": { aliases: ["sumsel"] },
	"kepulauan-riau": { aliases: ["kepri"] },
	"kepulauan-bangka-belitung": { aliases: ["babel"] },
	"nusa-tenggara-barat": { aliases: ["ntb"] },
	"nusa-tenggara-timur": { aliases: ["ntt"] },
	"kalimantan-barat": { aliases: ["kalbar"] },
	"kalimantan-tengah": { aliases: ["kalteng"] },
	"kalimantan-selatan": { aliases: ["kalsel"] },
	"kalimantan-timur": { aliases: ["kaltim"] },
	"kalimantan-utara": { aliases: ["kaltara"] },
	"sulawesi-utara": { aliases: ["sulut"] },
	"sulawesi-barat": { aliases: ["sulbar"] },
	"sulawesi-selatan": { aliases: ["sulsel"] },
	"sulawesi-tenggara": { aliases: ["sultra"] },
	"maluku-utara": { aliases: ["malut"] },
	"papua-barat-daya": { aliases: ["pbd"] },
};

export function slugify(name: string): string {
	return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export const UMK_REGION_PAGES: readonly UmkRegionPage[] = UMK_DATASET.baris
	.filter(
		(row) =>
			row.tahun === 2027 &&
			row.verifikasi === "ok" &&
			(row.jenis === "UMK" || row.jenis === "UMP")
	)
	.map(({ jenis, wilayah, provinsi }) => {
		const slug = slugify(wilayah);
		const names = PAGE_NAMES[slug];
		return {
			slug,
			jenis,
			wilayah,
			provinsi,
			label: names?.label ?? wilayah,
			aliases: names?.aliases ?? [],
		};
	});

/** Halaman UMK lain di provinsi yang sama, urut nama. */
export function getSiblingPages(page: UmkRegionPage): UmkRegionPage[] {
	return UMK_REGION_PAGES.filter(
		(other) =>
			other.jenis === "UMK" &&
			other.provinsi === page.provinsi &&
			other.slug !== page.slug
	).sort((a, b) => a.label.localeCompare(b.label, "id"));
}

export function getRegionPage(slug: string): UmkRegionPage | null {
	return UMK_REGION_PAGES.find((page) => page.slug === slug) ?? null;
}

export function findUmkRow(
	dataset: UmkDataset,
	jenis: UmkJenis,
	wilayah: string,
	provinsi: string,
	tahun: number
): UmkRow | null {
	return (
		dataset.baris.find(
			(row) =>
				row.jenis === jenis &&
				row.wilayah === wilayah &&
				row.provinsi === provinsi &&
				row.tahun === tahun
		) ?? null
	);
}

export function findUmpRow(
	dataset: UmkDataset,
	provinsi: string,
	tahun: number
): UmkRow | null {
	return (
		dataset.baris.find(
			(row) =>
				row.jenis === "UMP" && row.provinsi === provinsi && row.tahun === tahun
		) ?? null
	);
}

export function getRegionRow(
	dataset: UmkDataset,
	page: UmkRegionPage,
	tahun: number
): UmkRow | null {
	const wilayah = page.jenis === "UMP" ? page.provinsi : page.wilayah;
	return findUmkRow(dataset, page.jenis, wilayah, page.provinsi, tahun);
}

export function formatRupiah(nominal: string | null | undefined): string {
	if (!nominal || !/^\d+(?:\.\d+)?$/.test(nominal)) return "";
	const [whole, decimal] = nominal.split(".");
	const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
	return `Rp${grouped}${decimal === undefined ? "" : `,${decimal}`}`;
}

function parseNominalToCents(nominal: string): bigint | null {
	const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(nominal);
	if (!match) return null;
	const decimal = (match[2] ?? "").padEnd(2, "0");
	return BigInt(match[1]) * 100n + BigInt(decimal || "0");
}

function formatRupiahFromCents(cents: bigint, withDecimals: boolean): string {
	const negative = cents < 0n;
	const absolute = negative ? -cents : cents;
	const whole = absolute / 100n;
	const decimal = absolute % 100n;
	const grouped = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
	const suffix = withDecimals ? `,${decimal.toString().padStart(2, "0")}` : "";
	return `${negative ? "-" : ""}Rp${grouped}${suffix}`;
}

function divideRounded(numerator: bigint, denominator: bigint): bigint {
	if (denominator === 0n) return 0n;
	const negative = numerator < 0n !== denominator < 0n;
	const n = numerator < 0n ? -numerator : numerator;
	const d = denominator < 0n ? -denominator : denominator;
	const rounded = (n * 2n + d) / (d * 2n);
	return negative ? -rounded : rounded;
}

export function formatPersenBasisPoints(basisPoints: bigint): string {
	const negative = basisPoints < 0n;
	const absolute = negative ? -basisPoints : basisPoints;
	const whole = absolute / 100n;
	const decimal = (absolute % 100n).toString().padStart(2, "0");
	return `${negative ? "-" : ""}${whole},${decimal}%`;
}

export interface UmkIncrease {
	rupiah: string;
	persen: string;
}

export function hitungKenaikan(
	row2027: UmkRow | null | undefined,
	row2026: UmkRow | null | undefined
): UmkIncrease | null {
	if (
		!row2027 ||
		!row2026 ||
		row2027.verifikasi !== "ok" ||
		row2026.verifikasi !== "ok" ||
		!row2027.nominal ||
		!row2026.nominal
	) {
		return null;
	}
	const current = parseNominalToCents(row2027.nominal);
	const previous = parseNominalToCents(row2026.nominal);
	if (current === null || previous === null || previous <= 0n) return null;
	const difference = current - previous;
	const hasDecimal =
		row2027.nominal.includes(".") || row2026.nominal.includes(".");
	const basisPoints = divideRounded(difference * 10000n, previous);
	return {
		rupiah: formatRupiahFromCents(difference, hasDecimal),
		persen: formatPersenBasisPoints(basisPoints),
	};
}

export type UmkNominalKind =
	| "nominal"
	| "estimasi"
	| "belum-ada-sk"
	| "belum-final"
	| "ikut-ump"
	| "tidak-tampil"
	| "tidak-tersedia";

export interface UmkNominalDisplay {
	kind: UmkNominalKind;
	label: string;
	formatted: string | null;
	referencedRow: UmkRow | null;
}

export function describeNominal(
	dataset: UmkDataset,
	row: UmkRow
): UmkNominalDisplay {
	if (row.verifikasi === "ok") {
		if (!row.nominal || formatRupiah(row.nominal) === "") {
			return {
				kind: "tidak-tersedia",
				label: "Nominal belum tersedia",
				formatted: null,
				referencedRow: null,
			};
		}
		const formatted = formatRupiah(row.nominal);
		return {
			kind: "nominal",
			label: formatted,
			formatted,
			referencedRow: null,
		};
	}
	if (row.verifikasi === "estimasi") {
		const formatted = formatRupiah(row.nominal);
		return {
			kind: "estimasi",
			label: `Estimasi ${formatted}`,
			formatted,
			referencedRow: null,
		};
	}
	if (row.verifikasi === "diragukan") {
		return {
			kind: "belum-ada-sk",
			label: "Belum ada SK resmi",
			formatted: null,
			referencedRow: null,
		};
	}
	if (row.verifikasi === "konflik_sumber") {
		return {
			kind: "belum-final",
			label: "Belum final, menunggu pengecekan SK",
			formatted: null,
			referencedRow: null,
		};
	}
	if (row.verifikasi === "ikut_ump") {
		if (row.tahun !== 2027) {
			return {
				kind: "tidak-tampil",
				label: "",
				formatted: null,
				referencedRow: null,
			};
		}
		const ump = findUmpRow(dataset, row.provinsi, row.tahun);
		if (ump && ump.verifikasi === "ok" && ump.nominal) {
			const formatted = formatRupiah(ump.nominal);
			return {
				kind: "ikut-ump",
				label: `Ikut UMP ${formatted}`,
				formatted,
				referencedRow: ump,
			};
		}
		return {
			kind: "ikut-ump",
			label: "Ikut UMP, belum final",
			formatted: null,
			referencedRow: null,
		};
	}
	return {
		kind: "tidak-tersedia",
		label: "Nominal belum tersedia",
		formatted: null,
		referencedRow: null,
	};
}

export function getComparison2026(
	dataset: UmkDataset,
	page: UmkRegionPage
): UmkRow | null {
	const row = getRegionRow(dataset, page, 2026);
	if (!row || row.verifikasi !== "ok" || !row.nominal) return null;
	return row;
}

export interface UmkRegionView {
	page: UmkRegionPage;
	row2027: UmkRow | null;
	display2027: UmkNominalDisplay | null;
	row2026: UmkRow | null;
	display2026: UmkNominalDisplay | null;
	kenaikan: UmkIncrease | null;
}

export function buildRegionView(
	dataset: UmkDataset,
	page: UmkRegionPage
): UmkRegionView {
	const row2027 = getRegionRow(dataset, page, 2027);
	const row2026 = getComparison2026(dataset, page);
	return {
		page,
		row2027,
		display2027: row2027 ? describeNominal(dataset, row2027) : null,
		row2026,
		display2026: row2026 ? describeNominal(dataset, row2026) : null,
		kenaikan: hitungKenaikan(row2027, row2026),
	};
}

export interface UmkDirectoryEntry {
	row: UmkRow;
	page: UmkRegionPage | null;
	label: string;
	display: UmkNominalDisplay;
	searchTerms: string[];
}

function normalizeSearch(value: string): string {
	return value
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/[^a-z0-9]+/g, " ")
		.trim();
}

const SEARCH_STOP_WORDS = new Set([
	"umk",
	"umr",
	"ump",
	"upah",
	"minimum",
	"2027",
	"2026",
	"tahun",
	"di",
	"dan",
	"yang",
]);

export function tokenizeSearch(value: string): string[] {
	return normalizeSearch(value)
		.split(" ")
		.filter((token) => token.length > 0 && !SEARCH_STOP_WORDS.has(token));
}

function regionPageForRow(row: UmkRow): UmkRegionPage | null {
	const wilayah = row.jenis === "UMP" ? row.provinsi : row.wilayah;
	return (
		UMK_REGION_PAGES.find(
			(page) =>
				page.jenis === row.jenis &&
				page.wilayah === wilayah &&
				page.provinsi === row.provinsi
		) ?? null
	);
}

export function getDirectoryEntries(dataset: UmkDataset): UmkDirectoryEntry[] {
	return dataset.baris
		.filter(
			(row) =>
				row.tahun === 2027 && (row.jenis === "UMP" || row.jenis === "UMK")
		)
		.map((row) => {
			const page = regionPageForRow(row);
			const label = page?.label ?? row.wilayah;
			const searchTerms = Array.from(
				new Set(
					normalizeSearch(
						[row.wilayah, row.provinsi, label, ...(page?.aliases ?? [])].join(
							" "
						)
					)
						.split(" ")
						.filter(Boolean)
				)
			);
			return {
				row,
				page,
				label,
				display: describeNominal(dataset, row),
				searchTerms,
			};
		});
}

export interface UmkProvinceGroup {
	id: string;
	provinsi: string;
	entries: UmkDirectoryEntry[];
	/** Satu baris per sumber yang berbeda, bukan per wilayah. */
	sources: { row: UmkRow; wilayah: string[] }[];
	ump: UmkRow | null;
}

function compareNominal(a: UmkRow, b: UmkRow): number {
	const [x, y] = [a, b].map((row) => parseNominalToCents(row.nominal ?? "0"));
	if (x === y || x == null || y == null) {
		return a.wilayah.localeCompare(b.wilayah, "id");
	}
	return x > y ? -1 : 1;
}

/** UMK per provinsi, dari nominal tertinggi; wilayah yang ikut UMP paling akhir. */
export function groupByProvince(
	entries: UmkDirectoryEntry[]
): UmkProvinceGroup[] {
	const provinces = new Map<string, UmkDirectoryEntry[]>();
	for (const entry of entries) {
		const list = provinces.get(entry.row.provinsi) ?? [];
		list.push(entry);
		provinces.set(entry.row.provinsi, list);
	}
	return [...provinces]
		.sort(([a], [b]) => a.localeCompare(b, "id"))
		.map(([provinsi, list]) => {
			const sources = new Map<string, { row: UmkRow; wilayah: string[] }>();
			for (const { row } of list) {
				const key = `${row.dasar_hukum}|${row.url_sumber}|${row.tanggal_akses}`;
				const source = sources.get(key) ?? { row, wilayah: [] };
				source.wilayah.push(row.wilayah);
				sources.set(key, source);
			}
			return {
				id: provinceAnchor(provinsi),
				provinsi,
				entries: [...list].sort((a, b) => compareNominal(a.row, b.row)),
				sources: [...sources.values()],
				ump:
					list.find((e) => e.display.referencedRow)?.display.referencedRow ??
					null,
			};
		});
}

export function provinceAnchor(provinsi: string): string {
	return `umk-${slugify(provinsi)}`;
}

export function searchDirectory(
	entries: UmkDirectoryEntry[],
	query: string
): UmkDirectoryEntry[] {
	const tokens = tokenizeSearch(query);
	if (tokens.length === 0) return entries;
	return entries.filter((entry) =>
		tokens.every((token) => entry.searchTerms.includes(token))
	);
}

export function sourceText(row: UmkRow): string {
	return row.dasar_hukum.trim() || "Nomor SK belum tersedia";
}

export function getSkNumber(row: UmkRow): string | null {
	const text = row.dasar_hukum
		.split(/ tgl |[,;(]/)[0]
		.replace(/^(?:Keputusan|SK) Gubernur/, "Kepgub")
		.replace(" Nomor ", " No. ")
		.trim();
	return / No\. \S*\d/.test(text) ? text : null;
}
