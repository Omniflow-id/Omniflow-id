import { formatIdr } from "./thr.ts";

export type JenisUpah =
	| "pokok-tunjangan-tetap"
	| "tanpa-komponen"
	| "pokok-tunjangan-tidak-tetap";

export interface PkwtPeriodInput {
	mulai: string;
	berakhir: string;
	upahPokok: number;
	tunjangan: number;
	jenisUpah: JenisUpah;
}

export interface PkwtInput {
	periode: PkwtPeriodInput[];
	tka: boolean;
	usahaMikroKecil: boolean;
	tanggalBerakhirSebenarnya?: string | null;
}

export interface PkwtFieldError {
	field: string;
	message: string;
}

export interface MasaKerja {
	bulanPenuh: number;
	sisaHari: number;
	panjangBulanSisa: number;
}

export interface PkwtPeriodResult extends MasaKerja {
	index: number;
	label: string;
	mulai: string;
	berakhirRencana: string;
	berakhirDihitung: string;
	dasarUpah: number;
	kompensasi: number | null;
	kurangDariSebulan: boolean;
	rumus: string;
	batasPemberitahuan: string;
	jedaHari: number;
}

export type PkwtWarningCode =
	| "periode-awal"
	| "perpanjangan"
	| "jumlah-perpanjangan"
	| "total";

export interface PkwtWarning {
	kode: PkwtWarningCode;
	periodeIndex: number | null;
	pesan: string;
}

export interface PkwtResult {
	status: "valid" | "invalid";
	errors: PkwtFieldError[];
	periode: PkwtPeriodResult[];
	total: number | null;
	peringatan: PkwtWarning[];
	catatanPeralihan: boolean;
	diakhiriLebihAwal: boolean;
	tka: boolean;
	usahaMikroKecil: boolean;
}

export const MAKS_PERIODE = 10;
export const TANGGAL_BERLAKU_UU27 = "2026-10-28";

interface Ymd {
	year: number;
	month: number;
	day: number;
}

const DAY_MS = 86_400_000;

function parseYmd(value: string): Ymd | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((value ?? "").trim());
	if (!match) return null;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	if (month < 1 || month > 12 || day < 1) return null;
	const check = new Date(Date.UTC(year, month - 1, day));
	if (
		check.getUTCFullYear() !== year ||
		check.getUTCMonth() !== month - 1 ||
		check.getUTCDate() !== day
	) {
		return null;
	}
	return { year, month, day };
}

function toDayNumber(date: Ymd): number {
	return Date.UTC(date.year, date.month - 1, date.day) / DAY_MS;
}

function fromDayNumber(dayNumber: number): Ymd {
	const date = new Date(dayNumber * DAY_MS);
	return {
		year: date.getUTCFullYear(),
		month: date.getUTCMonth() + 1,
		day: date.getUTCDate(),
	};
}

function toIso(date: Ymd): string {
	const mm = String(date.month).padStart(2, "0");
	const dd = String(date.day).padStart(2, "0");
	return `${date.year}-${mm}-${dd}`;
}

function daysInMonth(year: number, month: number): number {
	return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function addMonths(date: Ymd, months: number): Ymd {
	const index = date.year * 12 + (date.month - 1) + months;
	const year = Math.floor(index / 12);
	const month = (index % 12) + 1;
	return { year, month, day: Math.min(date.day, daysInMonth(year, month)) };
}

function lastDayOfMonths(start: Ymd, months: number): number {
	return toDayNumber(addMonths(start, months)) - 1;
}

export function akhirSetelahBulan(mulai: string, bulan: number): string {
	const start = parseYmd(mulai);
	if (!start) return "";
	return toIso(fromDayNumber(lastDayOfMonths(start, bulan)));
}

export function hitungMasaKerja(mulai: string, berakhir: string): MasaKerja {
	const start = parseYmd(mulai);
	const end = parseYmd(berakhir);
	if (!start || !end || toDayNumber(end) < toDayNumber(start)) {
		return { bulanPenuh: 0, sisaHari: 0, panjangBulanSisa: 0 };
	}
	const endDay = toDayNumber(end);
	let n = Math.max(
		0,
		(end.year - start.year) * 12 + (end.month - start.month) + 1
	);
	while (n > 0 && lastDayOfMonths(start, n) > endDay) n -= 1;
	while (lastDayOfMonths(start, n + 1) <= endDay) n += 1;
	const awalSisa = toDayNumber(addMonths(start, n));
	return {
		bulanPenuh: n,
		sisaHari: endDay - awalSisa + 1,
		panjangBulanSisa: toDayNumber(addMonths(start, n + 1)) - awalSisa,
	};
}

export function hitungDasarUpah(
	jenisUpah: JenisUpah,
	upahPokok: number,
	tunjangan: number
): number {
	if (jenisUpah === "pokok-tunjangan-tetap") return upahPokok + tunjangan;
	return upahPokok;
}

export function hitungKompensasi(dasarUpah: number, masa: MasaKerja): number {
	if (masa.bulanPenuh < 1) return 0;
	const pembilang =
		dasarUpah * (masa.bulanPenuh * masa.panjangBulanSisa + masa.sisaHari);
	const penyebut = 12 * masa.panjangBulanSisa;
	const hasilBagi = Math.floor(pembilang / penyebut);
	const sisa = pembilang - hasilBagi * penyebut;
	return 2 * sisa >= penyebut ? hasilBagi + 1 : hasilBagi;
}

function labelPeriode(index: number): string {
	return index === 0 ? "Periode awal" : `Perpanjangan ke-${index}`;
}

function rumusKompensasi(dasarUpah: number, masa: MasaKerja): string {
	if (masa.bulanPenuh < 1) return "Masa kerja kurang dari 1 bulan = Rp0";
	const masaText =
		masa.sisaHari === 0
			? `${masa.bulanPenuh}`
			: `(${masa.bulanPenuh} + ${masa.sisaHari}/${masa.panjangBulanSisa})`;
	return `${formatIdr(dasarUpah)} × ${masaText} / 12`;
}

function invalid(errors: PkwtFieldError[], input: PkwtInput): PkwtResult {
	return {
		status: "invalid",
		errors,
		periode: [],
		total: null,
		peringatan: [],
		catatanPeralihan: false,
		diakhiriLebihAwal: false,
		tka: Boolean(input.tka),
		usahaMikroKecil: Boolean(input.usahaMikroKecil),
	};
}

export function hitungKompensasiPkwt(input: PkwtInput): PkwtResult {
	const errors: PkwtFieldError[] = [];
	const periode = Array.isArray(input.periode) ? input.periode : [];

	if (periode.length < 1) {
		errors.push({
			field: "periode",
			message: "Isi minimal satu periode PKWT.",
		});
	}
	if (periode.length > MAKS_PERIODE) {
		errors.push({
			field: "periode",
			message: `Kalkulator menerima paling banyak ${MAKS_PERIODE} periode.`,
		});
	}
	if (errors.length > 0) return invalid(errors, input);

	const parsed = periode.map((item, index) => {
		const label = labelPeriode(index);
		const mulai = parseYmd(item.mulai);
		const berakhir = parseYmd(item.berakhir);
		if (!mulai) {
			errors.push({
				field: `periode.${index}.mulai`,
				message: `${label}: tanggal mulai tidak valid.`,
			});
		}
		if (!berakhir) {
			errors.push({
				field: `periode.${index}.berakhir`,
				message: `${label}: tanggal berakhir tidak valid.`,
			});
		}
		if (mulai && berakhir && toDayNumber(berakhir) < toDayNumber(mulai)) {
			errors.push({
				field: `periode.${index}.berakhir`,
				message: `${label}: tanggal berakhir tidak boleh sebelum tanggal mulai.`,
			});
		}
		if (!Number.isSafeInteger(item.upahPokok) || item.upahPokok <= 0) {
			errors.push({
				field: `periode.${index}.upahPokok`,
				message: `${label}: upah wajib diisi dengan angka rupiah lebih dari 0.`,
			});
		}
		if (
			item.jenisUpah !== "tanpa-komponen" &&
			(!Number.isSafeInteger(item.tunjangan) || item.tunjangan < 0)
		) {
			errors.push({
				field: `periode.${index}.tunjangan`,
				message: `${label}: tunjangan wajib angka rupiah 0 atau lebih.`,
			});
		}
		return { item, mulai, berakhir };
	});

	for (let index = 1; index < parsed.length; index += 1) {
		const prev = parsed[index - 1];
		const current = parsed[index];
		if (
			prev.berakhir &&
			current.mulai &&
			toDayNumber(current.mulai) <= toDayNumber(prev.berakhir)
		) {
			errors.push({
				field: `periode.${index}.mulai`,
				message: `${labelPeriode(index)}: harus dimulai setelah ${labelPeriode(index - 1).toLowerCase()} berakhir.`,
			});
		}
	}

	const akhirSebenarnyaRaw = input.tanggalBerakhirSebenarnya;
	const terakhir = parsed[parsed.length - 1];
	let akhirSebenarnya: Ymd | null = null;
	if (akhirSebenarnyaRaw !== null && akhirSebenarnyaRaw !== undefined) {
		akhirSebenarnya = parseYmd(akhirSebenarnyaRaw);
		if (!akhirSebenarnya) {
			errors.push({
				field: "tanggalBerakhirSebenarnya",
				message: "Isi tanggal berakhir sebenarnya dengan tanggal yang valid.",
			});
		} else if (
			terakhir.mulai &&
			terakhir.berakhir &&
			(toDayNumber(akhirSebenarnya) < toDayNumber(terakhir.mulai) ||
				toDayNumber(akhirSebenarnya) > toDayNumber(terakhir.berakhir))
		) {
			errors.push({
				field: "tanggalBerakhirSebenarnya",
				message:
					"Tanggal berakhir sebenarnya harus berada di dalam periode terakhir.",
			});
		}
	}

	if (errors.length > 0) return invalid(errors, input);

	const tka = Boolean(input.tka);
	const hasil: PkwtPeriodResult[] = [];
	for (let index = 0; index < parsed.length; index += 1) {
		const { item, mulai, berakhir } = parsed[index] as {
			item: PkwtPeriodInput;
			mulai: Ymd;
			berakhir: Ymd;
		};
		const isLast = index === parsed.length - 1;
		const berakhirDihitung =
			isLast && akhirSebenarnya ? akhirSebenarnya : berakhir;
		const masa = hitungMasaKerja(toIso(mulai), toIso(berakhirDihitung));
		const dasarUpah = hitungDasarUpah(
			item.jenisUpah,
			item.upahPokok,
			item.tunjangan
		);
		const prevEnd = index > 0 ? parsed[index - 1].berakhir : null;
		hasil.push({
			index,
			label: labelPeriode(index),
			mulai: toIso(mulai),
			berakhirRencana: toIso(berakhir),
			berakhirDihitung: toIso(berakhirDihitung),
			...masa,
			dasarUpah,
			kompensasi: tka ? null : hitungKompensasi(dasarUpah, masa),
			kurangDariSebulan: masa.bulanPenuh < 1,
			rumus: rumusKompensasi(dasarUpah, masa),
			batasPemberitahuan: toIso(fromDayNumber(toDayNumber(berakhir) - 7)),
			jedaHari: prevEnd ? toDayNumber(mulai) - toDayNumber(prevEnd) - 1 : 0,
		});
	}

	const peringatan: PkwtWarning[] = [];
	const first = hasil[0];
	const firstStart = parseYmd(first.mulai) as Ymd;
	if (
		toDayNumber(parseYmd(first.berakhirRencana) as Ymd) >
		lastDayOfMonths(firstStart, 24)
	) {
		peringatan.push({
			kode: "periode-awal",
			periodeIndex: 0,
			pesan:
				"Periode awal lebih dari 2 tahun. UU 27/2026 Pasal 82 ayat (2) membatasi PKWT paling lama 2 tahun.",
		});
	}
	for (const item of hasil.slice(1)) {
		const start = parseYmd(item.mulai) as Ymd;
		if (
			toDayNumber(parseYmd(item.berakhirRencana) as Ymd) >
			lastDayOfMonths(start, 12)
		) {
			peringatan.push({
				kode: "perpanjangan",
				periodeIndex: item.index,
				pesan: `${item.label} lebih dari 1 tahun. UU 27/2026 Pasal 82 ayat (2) membatasi setiap perpanjangan paling lama 1 tahun.`,
			});
		}
	}
	if (hasil.length - 1 > 2) {
		peringatan.push({
			kode: "jumlah-perpanjangan",
			periodeIndex: null,
			pesan: `Ada ${hasil.length - 1} kali perpanjangan. UU 27/2026 Pasal 82 ayat (2) hanya membolehkan perpanjangan 2 kali, berapa pun total lamanya.`,
		});
	}
	const last = hasil[hasil.length - 1];
	if (
		toDayNumber(parseYmd(last.berakhirRencana) as Ymd) >
		lastDayOfMonths(firstStart, 48)
	) {
		peringatan.push({
			kode: "total",
			periodeIndex: null,
			pesan:
				"Total kontrak lebih dari 4 tahun. Batas UU 27/2026 Pasal 82 ayat (2) adalah 2 tahun ditambah 2 perpanjangan masing-masing paling lama 1 tahun.",
		});
	}

	const diakhiriLebihAwal = Boolean(
		akhirSebenarnya && last.berakhirDihitung !== last.berakhirRencana
	);

	return {
		status: "valid",
		errors: [],
		periode: hasil,
		total: tka
			? null
			: hasil.reduce((sum, item) => sum + (item.kompensasi ?? 0), 0),
		peringatan,
		catatanPeralihan: first.mulai < TANGGAL_BERLAKU_UU27,
		diakhiriLebihAwal,
		tka,
		usahaMikroKecil: Boolean(input.usahaMikroKecil),
	};
}
