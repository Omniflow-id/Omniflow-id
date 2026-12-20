export const PTKP_STATUSES = [
	"TK/0",
	"TK/1",
	"TK/2",
	"TK/3",
	"K/0",
	"K/1",
	"K/2",
	"K/3",
] as const;

export type PtkpStatus = (typeof PTKP_STATUSES)[number];
export type TerCategory = "A" | "B" | "C";

type TerRow = readonly [upperBound: number, rateBasisPoints: number];

// PP 58/2023 Lampiran A-C. Upper bound inclusive; rate in basis points (100 = 1%).
const TER_TABLES: Record<TerCategory, readonly TerRow[]> = {
	A: [
		[5_400_000, 0],
		[5_650_000, 25],
		[5_950_000, 50],
		[6_300_000, 75],
		[6_750_000, 100],
		[7_500_000, 125],
		[8_550_000, 150],
		[9_650_000, 175],
		[10_050_000, 200],
		[10_350_000, 225],
		[10_700_000, 250],
		[11_050_000, 300],
		[11_600_000, 350],
		[12_500_000, 400],
		[13_750_000, 500],
		[15_100_000, 600],
		[16_950_000, 700],
		[19_750_000, 800],
		[24_150_000, 900],
		[26_450_000, 1000],
		[28_000_000, 1100],
		[30_050_000, 1200],
		[32_400_000, 1300],
		[35_400_000, 1400],
		[39_100_000, 1500],
		[43_850_000, 1600],
		[47_800_000, 1700],
		[51_400_000, 1800],
		[56_300_000, 1900],
		[62_200_000, 2000],
		[68_600_000, 2100],
		[77_500_000, 2200],
		[89_000_000, 2300],
		[103_000_000, 2400],
		[125_000_000, 2500],
		[157_000_000, 2600],
		[206_000_000, 2700],
		[337_000_000, 2800],
		[454_000_000, 2900],
		[550_000_000, 3000],
		[695_000_000, 3100],
		[910_000_000, 3200],
		[1_400_000_000, 3300],
		[Number.POSITIVE_INFINITY, 3400],
	],
	B: [
		[6_200_000, 0],
		[6_500_000, 25],
		[6_850_000, 50],
		[7_300_000, 75],
		[9_200_000, 100],
		[10_750_000, 150],
		[11_250_000, 200],
		[11_600_000, 250],
		[12_600_000, 300],
		[13_600_000, 400],
		[14_950_000, 500],
		[16_400_000, 600],
		[18_450_000, 700],
		[21_850_000, 800],
		[26_000_000, 900],
		[27_700_000, 1000],
		[29_350_000, 1100],
		[31_450_000, 1200],
		[33_950_000, 1300],
		[37_100_000, 1400],
		[41_100_000, 1500],
		[45_800_000, 1600],
		[49_500_000, 1700],
		[53_800_000, 1800],
		[58_500_000, 1900],
		[64_000_000, 2000],
		[71_000_000, 2100],
		[80_000_000, 2200],
		[93_000_000, 2300],
		[109_000_000, 2400],
		[129_000_000, 2500],
		[163_000_000, 2600],
		[211_000_000, 2700],
		[374_000_000, 2800],
		[459_000_000, 2900],
		[555_000_000, 3000],
		[704_000_000, 3100],
		[957_000_000, 3200],
		[1_405_000_000, 3300],
		[Number.POSITIVE_INFINITY, 3400],
	],
	C: [
		[6_600_000, 0],
		[6_950_000, 25],
		[7_350_000, 50],
		[7_800_000, 75],
		[8_850_000, 100],
		[9_800_000, 125],
		[10_950_000, 150],
		[11_200_000, 175],
		[12_050_000, 200],
		[12_950_000, 300],
		[14_150_000, 400],
		[15_550_000, 500],
		[17_050_000, 600],
		[19_500_000, 700],
		[22_700_000, 800],
		[26_600_000, 900],
		[28_100_000, 1000],
		[30_100_000, 1100],
		[32_600_000, 1200],
		[35_400_000, 1300],
		[38_900_000, 1400],
		[43_000_000, 1500],
		[47_400_000, 1600],
		[51_200_000, 1700],
		[55_800_000, 1800],
		[60_400_000, 1900],
		[66_700_000, 2000],
		[74_500_000, 2100],
		[83_200_000, 2200],
		[95_600_000, 2300],
		[110_000_000, 2400],
		[134_000_000, 2500],
		[169_000_000, 2600],
		[221_000_000, 2700],
		[390_000_000, 2800],
		[463_000_000, 2900],
		[561_000_000, 3000],
		[709_000_000, 3100],
		[965_000_000, 3200],
		[1_419_000_000, 3300],
		[Number.POSITIVE_INFINITY, 3400],
	],
};

const CATEGORY_BY_STATUS: Record<PtkpStatus, TerCategory> = {
	"TK/0": "A",
	"TK/1": "A",
	"K/0": "A",
	"TK/2": "B",
	"TK/3": "B",
	"K/1": "B",
	"K/2": "B",
	"K/3": "C",
};

const PTKP_SELF = 54_000_000;
const PTKP_STEP = 4_500_000;

// UU HPP Pasal 17 ayat (1) huruf a: [upper bound of layer, rate %].
const PASAL_17_LAYERS: readonly (readonly [number, number])[] = [
	[60_000_000, 5],
	[250_000_000, 15],
	[500_000_000, 25],
	[5_000_000_000, 30],
	[Number.POSITIVE_INFINITY, 35],
];

const BIAYA_JABATAN_MONTHLY_CAP = 500_000;

export function terCategory(status: PtkpStatus): TerCategory {
	return CATEGORY_BY_STATUS[status];
}

export function terTable(category: TerCategory): readonly TerRow[] {
	return TER_TABLES[category];
}

export function ptkpAmount(status: PtkpStatus): number {
	const married = status.startsWith("K/");
	const dependents = Number(status.split("/")[1]);
	return PTKP_SELF + (married ? PTKP_STEP : 0) + dependents * PTKP_STEP;
}

export function terRateBasisPoints(category: TerCategory, bruto: number): number {
	for (const [upper, rate] of TER_TABLES[category]) {
		if (bruto <= upper) return rate;
	}
	return 0;
}

export function formatTerRate(basisPoints: number): string {
	return `${(basisPoints / 100).toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`;
}

function isValidAmount(value: number): boolean {
	return Number.isFinite(value) && value >= 0;
}

export interface MonthlyTerResult {
	status: "valid" | "invalid";
	category: TerCategory;
	bruto: number;
	rateBasisPoints: number;
	tax: number;
	message?: string;
}

export function calculateMonthlyTer(
	status: PtkpStatus,
	bruto: number
): MonthlyTerResult {
	const category = terCategory(status);
	if (!isValidAmount(bruto)) {
		return {
			status: "invalid",
			category,
			bruto: 0,
			rateBasisPoints: 0,
			tax: 0,
			message: "Penghasilan bruto harus berupa angka dan tidak negatif.",
		};
	}
	const rateBasisPoints = terRateBasisPoints(category, bruto);
	return {
		status: "valid",
		category,
		bruto,
		rateBasisPoints,
		tax: Math.floor((bruto * rateBasisPoints) / 10_000),
	};
}

export function pasal17Tax(pkp: number): number {
	let remaining = Math.max(0, pkp);
	let lower = 0;
	let tax = 0;
	for (const [upper, rate] of PASAL_17_LAYERS) {
		if (remaining <= 0) break;
		const layer = Math.min(remaining, upper - lower);
		tax += Math.floor((layer * rate) / 100);
		remaining -= layer;
		lower = upper;
	}
	return tax;
}

export interface AnnualInput {
	status: PtkpStatus;
	// Gross income per month worked, in order; the last entry is the final tax period.
	monthlyBruto: number[];
	pensionContribution: number;
	zakat: number;
}

export interface AnnualMonthRow {
	index: number;
	bruto: number;
	rateBasisPoints: number | null;
	tax: number;
}

export interface AnnualResult {
	status: "valid" | "invalid";
	category: TerCategory;
	rows: AnnualMonthRow[];
	totalBruto: number;
	biayaJabatan: number;
	pensionContribution: number;
	zakat: number;
	neto: number;
	ptkp: number;
	pkp: number;
	annualTax: number;
	withheldBeforeFinal: number;
	finalPeriodTax: number;
	message?: string;
}

export function calculateAnnual(input: AnnualInput): AnnualResult {
	const { status, monthlyBruto, pensionContribution, zakat } = input;
	const category = terCategory(status);
	const empty: AnnualResult = {
		status: "invalid",
		category,
		rows: [],
		totalBruto: 0,
		biayaJabatan: 0,
		pensionContribution: 0,
		zakat: 0,
		neto: 0,
		ptkp: ptkpAmount(status),
		pkp: 0,
		annualTax: 0,
		withheldBeforeFinal: 0,
		finalPeriodTax: 0,
	};

	if (monthlyBruto.length < 1 || monthlyBruto.length > 12) {
		return { ...empty, message: "Jumlah bulan bekerja harus 1 sampai 12." };
	}
	if (
		!monthlyBruto.every(isValidAmount) ||
		!isValidAmount(pensionContribution) ||
		!isValidAmount(zakat)
	) {
		return {
			...empty,
			message: "Semua nominal harus berupa angka dan tidak negatif.",
		};
	}

	const lastIndex = monthlyBruto.length - 1;
	const rows: AnnualMonthRow[] = monthlyBruto.map((bruto, index) => {
		if (index === lastIndex) {
			return { index, bruto, rateBasisPoints: null, tax: 0 };
		}
		const monthly = calculateMonthlyTer(status, bruto);
		return {
			index,
			bruto,
			rateBasisPoints: monthly.rateBasisPoints,
			tax: monthly.tax,
		};
	});

	const totalBruto = monthlyBruto.reduce((sum, value) => sum + value, 0);
	const biayaJabatan = Math.min(
		(totalBruto * 5) / 100,
		BIAYA_JABATAN_MONTHLY_CAP * monthlyBruto.length
	);
	const neto = Math.max(0, totalBruto - biayaJabatan - pensionContribution - zakat);
	const ptkp = ptkpAmount(status);
	const pkp = Math.max(0, Math.floor((neto - ptkp) / 1000) * 1000);
	const annualTax = pasal17Tax(pkp);
	const withheldBeforeFinal = rows
		.slice(0, lastIndex)
		.reduce((sum, row) => sum + row.tax, 0);
	const finalPeriodTax = annualTax - withheldBeforeFinal;
	rows[lastIndex].tax = finalPeriodTax;

	return {
		status: "valid",
		category,
		rows,
		totalBruto,
		biayaJabatan,
		pensionContribution,
		zakat,
		neto,
		ptkp,
		pkp,
		annualTax,
		withheldBeforeFinal,
		finalPeriodTax,
	};
}
