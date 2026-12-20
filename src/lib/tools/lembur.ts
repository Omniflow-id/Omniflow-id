export type SistemKerja = "6-hari" | "5-hari";
export type JenisHariLembur =
	| "hari-kerja"
	| "hari-libur"
	| "libur-hari-terpendek";
export type JenisUpahLembur = "bulanan" | "harian" | "satuan-hasil";

export interface BarisLembur {
	jenisHari: JenisHariLembur;
	jam: number;
	jumlahHari: number;
}

export interface LemburInput {
	sistemKerja: SistemKerja;
	jenisUpah: JenisUpahLembur;
	upahPokok: number;
	tunjanganTetap: number;
	tunjanganTidakTetap: number;
	upahHarian: number;
	rataRataSatuanHasil: number;
	upahMinimum: number;
	baris: BarisLembur[];
}

export interface LemburError {
	field: string;
	message: string;
}

export interface BarisLemburResult {
	index: number;
	jenisHari: JenisHariLembur;
	jam: number;
	jumlahHari: number;
	rincian: string;
	kaliUpahSejam: number;
	nilai: number;
}

export interface LemburResult {
	status: "valid" | "invalid";
	errors: LemburError[];
	peringatan: string[];
	upahSebulan: number;
	upahSebulanMemakaiUpahMinimum: boolean;
	upahSejam: number;
	dasar75Persen: number | null;
	baris: BarisLemburResult[];
	totalJam: number;
	total: number | null;
}

export const MAKS_BARIS = 10;

export function maksJam(
	sistem: SistemKerja,
	jenisHari: JenisHariLembur
): number | null {
	if (jenisHari === "hari-kerja") return 4;
	if (jenisHari === "libur-hari-terpendek") {
		return sistem === "6-hari" ? 9 : null;
	}
	return sistem === "6-hari" ? 11 : 12;
}

export function pengali(
	sistem: SistemKerja,
	jenisHari: JenisHariLembur,
	jamKe: number
): number | null {
	if (jenisHari === "hari-kerja") return jamKe === 1 ? 1.5 : 2;
	const maks = maksJam(sistem, jenisHari);
	if (maks === null || jamKe > maks) return null;
	if (jamKe === maks - 3) return 3;
	return jamKe > maks - 3 ? 4 : 2;
}

function formatAngka(n: number): string {
	return String(n).replace(".", ",");
}

function rincianBaris(
	sistem: SistemKerja,
	jenisHari: JenisHariLembur,
	jam: number
): { rincian: string; kali: number } | null {
	const kelompok: { pengali: number; jam: number }[] = [];
	let kali = 0;
	for (let jamKe = 1; jamKe <= jam; jamKe += 1) {
		const p = pengali(sistem, jenisHari, jamKe);
		if (p === null) return null;
		kali += p;
		const last = kelompok[kelompok.length - 1];
		if (last && last.pengali === p) last.jam += 1;
		else kelompok.push({ pengali: p, jam: 1 });
	}
	return {
		kali,
		rincian: kelompok
			.map((k) => `${k.jam} jam × ${formatAngka(k.pengali)}`)
			.join(" + "),
	};
}

function hitungUpahSebulan(input: LemburInput): {
	upah: number;
	memakaiUpahMinimum: boolean;
} {
	if (input.jenisUpah === "harian") {
		return {
			upah: input.upahHarian * (input.sistemKerja === "6-hari" ? 25 : 21),
			memakaiUpahMinimum: false,
		};
	}
	if (input.jenisUpah === "satuan-hasil") {
		const memakai =
			input.upahMinimum > 0 && input.rataRataSatuanHasil < input.upahMinimum;
		return {
			upah: memakai ? input.upahMinimum : input.rataRataSatuanHasil,
			memakaiUpahMinimum: memakai,
		};
	}
	return {
		upah: input.upahPokok + input.tunjanganTetap,
		memakaiUpahMinimum: false,
	};
}

export function hitungLembur(input: LemburInput): LemburResult {
	const errors: LemburError[] = [];
	const peringatan: string[] = [];
	const nonNegatif = (field: string, value: number, label: string) => {
		if (!Number.isFinite(value) || value < 0) {
			errors.push({ field, message: `${label} tidak valid.` });
		}
	};

	if (input.jenisUpah === "bulanan") {
		if (!(input.upahPokok > 0)) {
			errors.push({ field: "upahPokok", message: "Upah pokok wajib diisi." });
		}
		nonNegatif("tunjanganTetap", input.tunjanganTetap, "Tunjangan tetap");
		nonNegatif(
			"tunjanganTidakTetap",
			input.tunjanganTidakTetap,
			"Tunjangan tidak tetap"
		);
	} else if (input.jenisUpah === "harian") {
		if (!(input.upahHarian > 0)) {
			errors.push({ field: "upahHarian", message: "Upah harian wajib diisi." });
		}
	} else {
		if (!(input.rataRataSatuanHasil > 0)) {
			errors.push({
				field: "rataRataSatuanHasil",
				message: "Rata-rata penghasilan 12 bulan wajib diisi.",
			});
		}
		nonNegatif("upahMinimum", input.upahMinimum, "Upah minimum");
	}

	if (input.baris.length === 0 || input.baris.length > MAKS_BARIS) {
		errors.push({
			field: "baris",
			message: `Isi 1 sampai ${MAKS_BARIS} baris lembur.`,
		});
	}

	const hasilBaris: BarisLemburResult[] = [];
	input.baris.forEach((baris, index) => {
		const prefix = `baris.${index}`;
		if (!Number.isInteger(baris.jam) || baris.jam < 1) {
			errors.push({
				field: `${prefix}.jam`,
				message: "Jam lembur harus bilangan bulat mulai 1.",
			});
			return;
		}
		if (!Number.isInteger(baris.jumlahHari) || baris.jumlahHari < 1) {
			errors.push({
				field: `${prefix}.jumlahHari`,
				message: "Jumlah hari harus bilangan bulat mulai 1.",
			});
			return;
		}
		const maks = maksJam(input.sistemKerja, baris.jenisHari);
		if (maks === null) {
			errors.push({
				field: `${prefix}.jenisHari`,
				message: "Libur di hari kerja terpendek hanya ada pada 6 hari kerja.",
			});
			return;
		}
		if (baris.jenisHari !== "hari-kerja" && baris.jam > maks) {
			errors.push({
				field: `${prefix}.jam`,
				message: `Tarif lembur di hari ini hanya diatur sampai jam ke-${maks}.`,
			});
			return;
		}
		if (baris.jenisHari === "hari-kerja" && baris.jam > 4) {
			peringatan.push(
				`Baris ${index + 1}: lembur ${baris.jam} jam di hari kerja melebihi batas 4 jam per hari (UU 27/2026 Pasal 116 ayat 1).`
			);
		}
		const r = rincianBaris(input.sistemKerja, baris.jenisHari, baris.jam);
		if (!r) return;
		hasilBaris.push({
			index,
			jenisHari: baris.jenisHari,
			jam: baris.jam,
			jumlahHari: baris.jumlahHari,
			rincian: r.rincian,
			kaliUpahSejam: r.kali,
			nilai: 0,
		});
	});

	const { upah, memakaiUpahMinimum } = hitungUpahSebulan(input);
	const upahSejam = upah / 173;
	const totalSemua =
		input.jenisUpah === "bulanan"
			? input.upahPokok + input.tunjanganTetap + input.tunjanganTidakTetap
			: 0;
	const dasar75 =
		input.jenisUpah === "bulanan" &&
		input.tunjanganTidakTetap > 0 &&
		upah < 0.75 * totalSemua
			? 0.75 * totalSemua
			: null;

	if (errors.length > 0) {
		return {
			status: "invalid",
			errors,
			peringatan: [],
			upahSebulan: 0,
			upahSebulanMemakaiUpahMinimum: false,
			upahSejam: 0,
			dasar75Persen: null,
			baris: [],
			totalJam: 0,
			total: null,
		};
	}

	let total = 0;
	let totalJam = 0;
	for (const b of hasilBaris) {
		b.nilai = Math.round(b.kaliUpahSejam * upahSejam * b.jumlahHari);
		total += b.nilai;
		totalJam += b.jam * b.jumlahHari;
	}

	return {
		status: "valid",
		errors: [],
		peringatan,
		upahSebulan: upah,
		upahSebulanMemakaiUpahMinimum: memakaiUpahMinimum,
		upahSejam,
		dasar75Persen: dasar75,
		baris: hasilBaris,
		totalJam,
		total,
	};
}
