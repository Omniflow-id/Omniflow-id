import { formatIdr, parseIdrInput } from "./thr.ts";

export { formatIdr, parseIdrInput };

export type JenisUpah =
	| "pokok-tunjangan-tetap"
	| "pokok-tunjangan-tidak-tetap"
	| "tanpa-komponen";

export interface PkwtPeriodInput {
	tanggalMulai: string;
	tanggalBerakhir: string;
	jenisUpah: JenisUpah;
	upahPokok: string;
	tunjangan: string;
}

export interface PkwtInput {
	periods: PkwtPeriodInput[];
	pekerjaTka: boolean;
	usahaMikroKecil: boolean;
	diakhiriLebihAwal: boolean;
	tanggalBerakhirSebenarnya?: string;
}

export interface MasaKerja {
	bulanPenuh: number;
	sisaHari: number;
	panjangBulanSisa: number;
	label: string;
}

export interface PkwtPeriodErrors {
	tanggalMulai?: string;
	tanggalBerakhir?: string;
	upahPokok?: string;
	tunjangan?: string;
	jenisUpah?: string;
}

export interface PkwtErrors {
	periods?: string;
	periodErrors: PkwtPeriodErrors[];
	tanggalBerakhirSebenarnya?: string;
}

export interface PkwtPeriodResult {
	nomor: number;
	tanggalMulai: string;
	tanggalBerakhirRencana: string;
	tanggalBerakhir: string;
	masaKerja: MasaKerja;
	jenisUpah: JenisUpah;
	dasarUpah: number;
	kompensasi: number | null;
	kompensasiLabel: string;
	formula: string;
	alasan: string | null;
	batasPemberitahuan: string;
	pesanPemberitahuan: string;
	jedaSebelumHari: number;
	diakhiriLebihAwal: boolean;
}

export interface PkwtResult {
	status: "valid" | "invalid";
	errors: PkwtErrors;
	periods: PkwtPeriodResult[];
	totalKompensasi: number | null;
	totalLabel: string;
	warnings: string[];
	jedaNotes: string[];
	transitionNote: string | null;
	pasal90Note: string | null;
	mikroKecilLabel: string | null;
	tkaLabel: string | null;
}

export const PKWT_TANGGAL_DATA = "2026-12-20";
export const PKWT_TANGGAL_DATA_TEKS = "20 Desember 2026";
export const PKWT_DASAR_HUKUM =
	"UU 27/2026 Pasal 82, 88, 90, 310, dan PP 35/2021 Pasal 15 sampai 17";
export const PKWT_CATATAN_PP =
	"Rumus dapat berubah saat peraturan pemerintah pelaksana UU 27/2026 terbit, paling lambat 28 Oktober 2027 (Pasal 312).";
export const PKWT_TKA_LABEL =
	"Tidak berlaku untuk tenaga kerja asing (PP 35/2021 Pasal 15 ayat 5)";
export const PKWT_MIKRO_LABEL =
	"acuan rumus; besaran untuk usaha mikro dan kecil sesuai kesepakatan (PP 35/2021 Pasal 16 ayat 6)";

const JENIS_UPAH: readonly JenisUpah[] = [
	"pokok-tunjangan-tetap",
	"pokok-tunjangan-tidak-tetap",
	"tanpa-komponen",
];

interface Tanggal {
	year: number;
	month: number;
	day: number;
}

function isLeapYear(year: number): boolean {
	return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function jumlahHariBulan(year: number, month: number): number {
	const days = [
		31,
		isLeapYear(year) ? 29 : 28,
		31,
		30,
		31,
		30,
		31,
		31,
		30,
		31,
		30,
		31,
	];
	return days[month - 1] ?? 0;
}

function parseTanggal(value: string): Tanggal | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
	if (!match) return null;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	if (month < 1 || month > 12) return null;
	if (day < 1 || day > jumlahHariBulan(year, month)) return null;
	return { year, month, day };
}

function formatTanggal(date: Tanggal): string {
	return `${String(date.year).padStart(4, "0")}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
}

function serialTanggal(date: Tanggal): number {
	return Math.floor(Date.UTC(date.year, date.month - 1, date.day) / 86400000);
}

function tanggalDariSerial(serial: number): Tanggal {
	const date = new Date(serial * 86400000);
	return {
		year: date.getUTCFullYear(),
		month: date.getUTCMonth() + 1,
		day: date.getUTCDate(),
	};
}

function tambahHariTanggal(date: Tanggal, hari: number): Tanggal {
	return tanggalDariSerial(serialTanggal(date) + hari);
}

function tambahBulanTanggal(date: Tanggal, bulan: number): Tanggal {
	const total = date.year * 12 + (date.month - 1) + bulan;
	const year = Math.floor(total / 12);
	const month = ((total % 12) + 12) % 12 + 1;
	const day = Math.min(date.day, jumlahHariBulan(year, month));
	return { year, month, day };
}

export function tanggalTambahHari(
	tanggal: string,
	hari: number
): string | null {
	const date = parseTanggal(tanggal);
	if (!date) return null;
	return formatTanggal(tambahHariTanggal(date, hari));
}

export function tanggalTambahBulan(
	tanggal: string,
	bulan: number
): string | null {
	const date = parseTanggal(tanggal);
	if (!date) return null;
	return formatTanggal(tambahBulanTanggal(date, bulan));
}

export function masaKerjaPeriode(
	tanggalMulai: string,
	tanggalBerakhir: string
): MasaKerja | null {
	const start = parseTanggal(tanggalMulai);
	const end = parseTanggal(tanggalBerakhir);
	if (!start || !end) return null;
	const startSerial = serialTanggal(start);
	const endSerial = serialTanggal(end);
	if (endSerial < startSerial) return null;

	let bulanPenuh = Math.max(
		0,
		(end.year - start.year) * 12 + (end.month - start.month)
	);
	while (
		bulanPenuh > 0 &&
		serialTanggal(tambahHariTanggal(tambahBulanTanggal(start, bulanPenuh), -1)) >
			endSerial
	) {
		bulanPenuh -= 1;
	}
	while (
		serialTanggal(
			tambahHariTanggal(tambahBulanTanggal(start, bulanPenuh + 1), -1)
		) <= endSerial
	) {
		bulanPenuh += 1;
	}

	const batas = tambahBulanTanggal(start, bulanPenuh);
	const batasSerial = serialTanggal(batas);
	const sisaHari = batasSerial <= endSerial ? endSerial - batasSerial + 1 : 0;
	const berikutnya = tambahBulanTanggal(start, bulanPenuh + 1);
	const panjangBulanSisa = serialTanggal(berikutnya) - batasSerial;
	return {
		bulanPenuh,
		sisaHari,
		panjangBulanSisa,
		label: `${bulanPenuh} bulan ${sisaHari} hari`,
	};
}

export function hitungDasarUpah(
	jenisUpah: JenisUpah,
	upahPokok: number,
	tunjangan: number
): number {
	if (jenisUpah === "pokok-tunjangan-tetap") {
		return upahPokok + tunjangan;
	}
	return upahPokok;
}

function bagiDibulatkanSetengahKeAtas(
	numerator: bigint,
	denominator: bigint
): bigint {
	if (denominator === 0n) return 0n;
	const negative = (numerator < 0n) !== (denominator < 0n);
	const n = numerator < 0n ? -numerator : numerator;
	const d = denominator < 0n ? -denominator : denominator;
	const hasil = (n * 2n + d) / (d * 2n);
	return negative ? -hasil : hasil;
}

export function hitungKompensasi(
	dasarUpah: number,
	masaKerja: MasaKerja
): number {
	if (
		!Number.isFinite(dasarUpah) ||
		dasarUpah < 0 ||
		!Number.isFinite(masaKerja.bulanPenuh) ||
		!Number.isFinite(masaKerja.sisaHari) ||
		!Number.isFinite(masaKerja.panjangBulanSisa) ||
		masaKerja.bulanPenuh < 1 ||
		masaKerja.panjangBulanSisa <= 0
	) {
		return 0;
	}
	const dasar = BigInt(Math.round(dasarUpah));
	const unit =
		BigInt(masaKerja.bulanPenuh) * BigInt(masaKerja.panjangBulanSisa) +
		BigInt(masaKerja.sisaHari);
	const numerator = dasar * unit;
	const denominator = 12n * BigInt(masaKerja.panjangBulanSisa);
	return Number(bagiDibulatkanSetengahKeAtas(numerator, denominator));
}

function adaGalat(errors: PkwtErrors): boolean {
	if (errors.periods) return true;
	if (errors.tanggalBerakhirSebenarnya) return true;
	return errors.periodErrors.some((item) => Object.keys(item).length > 0);
}

function hasilInvalid(
	errors: PkwtErrors,
	input: PkwtInput
): PkwtResult {
	return {
		status: "invalid",
		errors,
		periods: [],
		totalKompensasi: null,
		totalLabel: "",
		warnings: [],
		jedaNotes: [],
		transitionNote: null,
		pasal90Note: null,
		mikroKecilLabel: input.usahaMikroKecil ? PKWT_MIKRO_LABEL : null,
		tkaLabel: input.pekerjaTka ? PKWT_TKA_LABEL : null,
	};
}

export function calculatePkwt(input: PkwtInput): PkwtResult {
	const periodErrors: PkwtPeriodErrors[] = input.periods.map(() => ({}));
	const errors: PkwtErrors = { periodErrors };

	if (input.periods.length < 1 || input.periods.length > 10) {
		errors.periods = "Jumlah periode harus 1 sampai 10.";
	}

	const startDates: Array<Tanggal | null> = [];
	const endDates: Array<Tanggal | null> = [];
	const upahValues: number[] = [];
	const tunjanganValues: number[] = [];
	const jedaPeriode: number[] = [0];
	const tanggalSebelumnyaValid: Array<Tanggal | null> = [];

	for (let i = 0; i < input.periods.length; i += 1) {
		const period = input.periods[i];
		const fieldErrors = periodErrors[i];
		const start = parseTanggal(period.tanggalMulai);
		const end = parseTanggal(period.tanggalBerakhir);
		startDates.push(start);
		endDates.push(end);
		if (!start) {
			fieldErrors.tanggalMulai =
				(period.tanggalMulai ?? "").trim() === ""
					? "Tanggal mulai wajib diisi."
					: "Tanggal mulai tidak valid.";
		}
		if (!end) {
			fieldErrors.tanggalBerakhir =
				(period.tanggalBerakhir ?? "").trim() === ""
					? "Tanggal berakhir wajib diisi."
					: "Tanggal berakhir tidak valid.";
		}
		if (start && end && serialTanggal(end) < serialTanggal(start)) {
			fieldErrors.tanggalBerakhir =
				"Tanggal berakhir tidak boleh sebelum tanggal mulai.";
		}

		if (!JENIS_UPAH.includes(period.jenisUpah)) {
			fieldErrors.jenisUpah = "Jenis susunan upah tidak valid.";
		}

		const upahRaw = (period.upahPokok ?? "").trim();
		if (upahRaw === "") {
			fieldErrors.upahPokok = "Upah pokok wajib diisi.";
			upahValues.push(Number.NaN);
		} else {
			const upah = parseIdrInput(upahRaw);
			if (Number.isNaN(upah)) {
				fieldErrors.upahPokok = "Format rupiah tidak valid.";
				upahValues.push(Number.NaN);
			} else if (upah <= 0) {
				fieldErrors.upahPokok = "Upah pokok harus lebih dari 0.";
				upahValues.push(upah);
			} else {
				upahValues.push(upah);
			}
		}

		const tunjanganRaw = (period.tunjangan ?? "").trim();
		if (tunjanganRaw === "") {
			tunjanganValues.push(0);
		} else {
			const tunjangan = parseIdrInput(tunjanganRaw);
			if (Number.isNaN(tunjangan)) {
				fieldErrors.tunjangan = "Format rupiah tidak valid.";
				tunjanganValues.push(Number.NaN);
			} else if (tunjangan < 0) {
				fieldErrors.tunjangan = "Tunjangan tidak boleh negatif.";
				tunjanganValues.push(tunjangan);
			} else {
				tunjanganValues.push(tunjangan);
			}
		}

		let jeda = 0;
		if (i > 0) {
			const previousEnd = endDates[i - 1];
			if (start && previousEnd) {
				const previousSerial = serialTanggal(previousEnd);
				const currentSerial = serialTanggal(start);
				if (currentSerial <= previousSerial) {
					fieldErrors.tanggalMulai =
						"Tanggal mulai harus setelah tanggal berakhir periode sebelumnya.";
				} else {
					jeda = currentSerial - previousSerial - 1;
				}
			}
		}
		jedaPeriode.push(jeda);
		tanggalSebelumnyaValid.push(end);
	}

	const lastIndex = input.periods.length - 1;
	let actualEnd: Tanggal | null = null;
	if (input.diakhiriLebihAwal) {
		actualEnd = parseTanggal(input.tanggalBerakhirSebenarnya ?? "");
		if (!actualEnd) {
			errors.tanggalBerakhirSebenarnya =
				(input.tanggalBerakhirSebenarnya ?? "").trim() === ""
					? "Tanggal berakhir sebenarnya wajib diisi."
					: "Tanggal berakhir sebenarnya tidak valid.";
		} else if (lastIndex >= 0) {
			const lastStart = startDates[lastIndex];
			const lastEnd = endDates[lastIndex];
			if (lastStart && lastEnd) {
				const actualSerial = serialTanggal(actualEnd);
				if (
					actualSerial < serialTanggal(lastStart) ||
					actualSerial > serialTanggal(lastEnd)
				) {
					errors.tanggalBerakhirSebenarnya =
						"Tanggal berakhir sebenarnya harus di antara tanggal mulai dan tanggal berakhir rencana periode terakhir.";
				}
			}
		}
	}

	if (adaGalat(errors)) {
		return hasilInvalid(errors, input);
	}

	const periods: PkwtPeriodResult[] = [];
	const warnings: string[] = [];
	const jedaNotes: string[] = [];

	for (let i = 0; i < input.periods.length; i += 1) {
		const period = input.periods[i];
		const start = startDates[i] as Tanggal;
		const plannedEnd = endDates[i] as Tanggal;
		const isEarly = input.diakhiriLebihAwal && i === lastIndex;
		const effectiveEnd = isEarly ? (actualEnd as Tanggal) : plannedEnd;
		const startText = formatTanggal(start);
		const plannedEndText = formatTanggal(plannedEnd);
		const effectiveEndText = formatTanggal(effectiveEnd);
		const masaKerja = masaKerjaPeriode(startText, effectiveEndText);
		if (!masaKerja) {
			errors.periodErrors[i].tanggalBerakhir = "Masa kerja tidak valid.";
			return hasilInvalid(errors, input);
		}
		const upahPokok = upahValues[i];
		const tunjangan = tunjanganValues[i];
		const dasarUpah = hitungDasarUpah(
			period.jenisUpah,
			upahPokok,
			tunjangan
		);
		const batasPemberitahuan =
			tanggalTambahHari(effectiveEndText, -7) ?? effectiveEndText;
		const gap = jedaPeriode[i] ?? 0;
		if (gap > 0) {
			jedaNotes.push(
				`Catatan: ada jeda ${gap} hari; UU 27/2026 tidak mengatur pembaruan setelah jeda.`
			);
		}

		let kompensasi: number | null;
		let kompensasiLabel: string;
		let formula: string;
		let alasan: string | null = null;
		if (input.pekerjaTka) {
			kompensasi = null;
			kompensasiLabel = PKWT_TKA_LABEL;
			formula = PKWT_TKA_LABEL;
		} else if (masaKerja.bulanPenuh < 1) {
			kompensasi = 0;
			kompensasiLabel = formatIdr(0);
			formula = "Masa kerja kurang dari 1 bulan = Rp0";
			alasan = "masa kerja kurang dari 1 bulan";
		} else {
			kompensasi = hitungKompensasi(dasarUpah, masaKerja);
			kompensasiLabel = formatIdr(kompensasi);
			formula =
				masaKerja.sisaHari > 0
					? `${formatIdr(dasarUpah)} x (${masaKerja.bulanPenuh} x ${masaKerja.panjangBulanSisa} + ${masaKerja.sisaHari}) / (12 x ${masaKerja.panjangBulanSisa})`
					: `${formatIdr(dasarUpah)} x ${masaKerja.bulanPenuh} / 12`;
		}

		periods.push({
			nomor: i + 1,
			tanggalMulai: startText,
			tanggalBerakhirRencana: plannedEndText,
			tanggalBerakhir: effectiveEndText,
			masaKerja,
			jenisUpah: period.jenisUpah,
			dasarUpah,
			kompensasi,
			kompensasiLabel,
			formula,
			alasan,
			batasPemberitahuan,
			pesanPemberitahuan: `Pemberitahuan tertulis perpanjangan paling lambat ${batasPemberitahuan}`,
			jedaSebelumHari: gap,
			diakhiriLebihAwal: isEarly,
		});
	}

	const firstStart = startDates[0] as Tanggal;
	const firstLimit = serialTanggal(
		tambahHariTanggal(tambahBulanTanggal(firstStart, 24), -1)
	);
	const secondStart = startDates[1];
	if (serialTanggal(endDates[0] as Tanggal) > firstLimit) {
		warnings.push(
			"Peringatan: periode awal lebih dari 2 tahun (Pasal 82 ayat 2)."
		);
	}
	for (let i = 1; i < periods.length; i += 1) {
		const start = startDates[i] as Tanggal;
		const limit = serialTanggal(
			tambahHariTanggal(tambahBulanTanggal(start, 12), -1)
		);
		if (serialTanggal(endDates[i] as Tanggal) > limit) {
			warnings.push(
				`Peringatan: perpanjangan lebih dari 1 tahun pada periode ${i + 1} (Pasal 82 ayat 2).`
			);
		}
	}
	if (input.periods.length - 1 > 2) {
		warnings.push(
			"Peringatan: lebih dari 2 kali perpanjangan (Pasal 82 ayat 2)."
		);
	}
	const totalLimit = serialTanggal(
		tambahHariTanggal(tambahBulanTanggal(firstStart, 48), -1)
	);
	const lastPlannedEnd = endDates[lastIndex] as Tanggal;
	if (serialTanggal(lastPlannedEnd) > totalLimit) {
		warnings.push(
			"Peringatan: total masa kontrak lebih dari 4 tahun (Pasal 82 ayat 2)."
		);
	}
	void secondStart;

	let totalKompensasi: number | null = null;
	let totalLabel = "";
	if (input.pekerjaTka) {
		totalLabel = PKWT_TKA_LABEL;
	} else {
		totalKompensasi = periods.reduce(
			(sum, item) => sum + (item.kompensasi ?? 0),
			0
		);
		totalLabel = formatIdr(totalKompensasi);
	}

	const transitionNote =
		serialTanggal(firstStart) < serialTanggal({ year: 2026, month: 10, day: 28 })
			? "Kontrak ini dimulai sebelum UU 27/2026 berlaku (28 Okt 2026); perlakuan PKWT yang sudah berjalan saat UU berlaku belum diatur dan masih menunggu peraturan pemerintah."
			: null;

	return {
		status: "valid",
		errors,
		periods,
		totalKompensasi,
		totalLabel,
		warnings,
		jedaNotes,
		transitionNote,
		pasal90Note: input.diakhiriLebihAwal
			? "Pihak yang mengakhiri PKWT lebih awal wajib membayar ganti rugi sebesar upah pekerja sampai batas waktu PKWT (UU 27/2026 Pasal 90)."
			: null,
		mikroKecilLabel: input.usahaMikroKecil ? PKWT_MIKRO_LABEL : null,
		tkaLabel: input.pekerjaTka ? PKWT_TKA_LABEL : null,
	};
}
