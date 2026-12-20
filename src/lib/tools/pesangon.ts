import { hitungMasaKerja } from "./pkwt.ts";

export type AlasanPhk =
	| "merger-pekerja-menolak"
	| "merger-pemberi-kerja-menolak"
	| "tutup-rugi"
	| "tutup-permanen"
	| "kahar"
	| "pkpu-pailit"
	| "permohonan-pekerja"
	| "permohonan-tidak-terbukti"
	| "mengundurkan-diri"
	| "mangkir"
	| "pelanggaran"
	| "ditahan-merugikan"
	| "ditahan-tidak-merugikan"
	| "ditahan-bersalah"
	| "sakit-berkepanjangan"
	| "pensiun"
	| "meninggal";

export interface AturanAlasan {
	label: string;
	pasal: string;
	faktorPesangon: number;
	faktorPenghargaan: number;
	uangPisah: boolean;
}

export const ATURAN_ALASAN: Record<AlasanPhk, AturanAlasan> = {
	"merger-pekerja-menolak": {
		label:
			"Penggabungan, peleburan, pengambilalihan, atau pemisahan, pekerja tidak bersedia melanjutkan",
		pasal: "Pasal 236 ayat 1",
		faktorPesangon: 1,
		faktorPenghargaan: 1,
		uangPisah: false,
	},
	"merger-pemberi-kerja-menolak": {
		label:
			"Penggabungan, peleburan, pengambilalihan, atau pemisahan, pemberi kerja tidak bersedia menerima pekerja",
		pasal: "Pasal 236 ayat 2",
		faktorPesangon: 2,
		faktorPenghargaan: 1,
		uangPisah: false,
	},
	"tutup-rugi": {
		label: "Perusahaan tutup karena rugi 2 tahun berturut-turut",
		pasal: "Pasal 237",
		faktorPesangon: 1,
		faktorPenghargaan: 1,
		uangPisah: false,
	},
	"tutup-permanen": {
		label: "Perusahaan tutup permanen atas keputusan pemilik",
		pasal: "Pasal 238",
		faktorPesangon: 1,
		faktorPenghargaan: 1.5,
		uangPisah: false,
	},
	kahar: {
		label: "Keadaan memaksa (kahar)",
		pasal: "Pasal 239",
		faktorPesangon: 1,
		faktorPenghargaan: 1,
		uangPisah: false,
	},
	"pkpu-pailit": {
		label: "Penundaan kewajiban pembayaran utang atau pailit",
		pasal: "Pasal 240",
		faktorPesangon: 1,
		faktorPenghargaan: 1,
		uangPisah: false,
	},
	"permohonan-pekerja": {
		label: "Permohonan PHK oleh pekerja karena perbuatan pemberi kerja",
		pasal: "Pasal 241 ayat 1",
		faktorPesangon: 2,
		faktorPenghargaan: 1,
		uangPisah: false,
	},
	"permohonan-tidak-terbukti": {
		label:
			"Permohonan pekerja ditolak lembaga penyelesaian perselisihan, lalu pemberi kerja melakukan PHK",
		pasal: "Pasal 241 ayat 2",
		faktorPesangon: 0,
		faktorPenghargaan: 0,
		uangPisah: true,
	},
	"mengundurkan-diri": {
		label: "Mengundurkan diri atas kemauan sendiri",
		pasal: "Pasal 242",
		faktorPesangon: 0,
		faktorPenghargaan: 0,
		uangPisah: true,
	},
	mangkir: {
		label: "Mangkir 5 hari kerja berturut-turut dan sudah dipanggil 2 kali",
		pasal: "Pasal 243",
		faktorPesangon: 0,
		faktorPenghargaan: 0,
		uangPisah: true,
	},
	pelanggaran: {
		label: "Pelanggaran setelah surat peringatan pertama, kedua, dan ketiga",
		pasal: "Pasal 244",
		faktorPesangon: 1,
		faktorPenghargaan: 1,
		uangPisah: false,
	},
	"ditahan-merugikan": {
		label: "Ditahan 6 bulan dan menyebabkan kerugian perusahaan",
		pasal: "Pasal 245 ayat 3",
		faktorPesangon: 0,
		faktorPenghargaan: 0,
		uangPisah: true,
	},
	"ditahan-tidak-merugikan": {
		label: "Ditahan 6 bulan dan tidak menyebabkan kerugian perusahaan",
		pasal: "Pasal 245 ayat 4",
		faktorPesangon: 0,
		faktorPenghargaan: 1,
		uangPisah: false,
	},
	"ditahan-bersalah": {
		label: "Diputus bersalah oleh pengadilan sebelum 6 bulan penahanan",
		pasal: "Pasal 245 ayat 6",
		faktorPesangon: 0,
		faktorPenghargaan: 0,
		uangPisah: true,
	},
	"sakit-berkepanjangan": {
		label:
			"Sakit berkepanjangan atau disabilitas akibat kecelakaan kerja lebih dari 12 bulan",
		pasal: "Pasal 246",
		faktorPesangon: 2,
		faktorPenghargaan: 2,
		uangPisah: false,
	},
	pensiun: {
		label: "Memasuki usia pensiun",
		pasal: "Pasal 247",
		faktorPesangon: 2,
		faktorPenghargaan: 1,
		uangPisah: false,
	},
	meninggal: {
		label: "Meninggal dunia (dibayarkan kepada ahli waris)",
		pasal: "Pasal 249",
		faktorPesangon: 2,
		faktorPenghargaan: 1,
		uangPisah: false,
	},
};

export type JenisUpahPesangon = "bulanan" | "harian" | "satuan-hasil";

export interface PesangonInput {
	alasan: AlasanPhk;
	tanggalMulai: string;
	tanggalBerakhir: string;
	jenisUpah: JenisUpahPesangon;
	upahPokok: number;
	tunjanganTetap: number;
	upahHarian: number;
	rataRataSatuanHasil: number;
	upahMinimum: number;
	uangPisahDiatur: number | null;
	penggantianCuti: number;
	ongkosPulang: number;
	hakLain: number;
	usahaMikroKecil: boolean;
}

export interface PesangonError {
	field: string;
	message: string;
}

export interface PesangonResult {
	status: "valid" | "invalid";
	errors: PesangonError[];
	aturan: AturanAlasan;
	masaKerja: { tahun: number; bulan: number; hari: number };
	dasarUpah: number;
	dasarUpahMemakaiUpahMinimum: boolean;
	bulanPesangon: number;
	bulanPenghargaan: number;
	pesangon: number;
	penghargaan: number;
	penggantianHak: number;
	uangPisah: number;
	uangPisahMinimum: boolean;
	total: number | null;
	usahaMikroKecil: boolean;
}

export function bulanPesangon(tahunMasaKerja: number): number {
	return Math.min(Math.max(tahunMasaKerja, 0) + 1, 9);
}

export function bulanPenghargaan(tahunMasaKerja: number): number {
	if (tahunMasaKerja >= 24) return 10;
	if (tahunMasaKerja < 3) return 0;
	return Math.floor(tahunMasaKerja / 3) + 1;
}

function validDate(value: string): boolean {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((value ?? "").trim());
	if (!match) return false;
	const date = new Date(
		Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
	);
	return date.toISOString().slice(0, 10) === value.trim();
}

function hitungDasarUpah(input: PesangonInput): {
	dasar: number;
	memakaiUpahMinimum: boolean;
} {
	if (input.jenisUpah === "harian") {
		return { dasar: input.upahHarian * 30, memakaiUpahMinimum: false };
	}
	if (input.jenisUpah === "satuan-hasil") {
		const memakai =
			input.upahMinimum > 0 && input.rataRataSatuanHasil < input.upahMinimum;
		return {
			dasar: memakai ? input.upahMinimum : input.rataRataSatuanHasil,
			memakaiUpahMinimum: memakai,
		};
	}
	return {
		dasar: input.upahPokok + input.tunjanganTetap,
		memakaiUpahMinimum: false,
	};
}

export function hitungPesangon(input: PesangonInput): PesangonResult {
	const aturan = ATURAN_ALASAN[input.alasan];
	const errors: PesangonError[] = [];
	const nonNegatif = (field: string, value: number, label: string) => {
		if (!Number.isFinite(value) || value < 0) {
			errors.push({ field, message: `${label} tidak valid.` });
		}
	};

	if (!validDate(input.tanggalMulai)) {
		errors.push({ field: "tanggalMulai", message: "Tanggal mulai kerja tidak valid." });
	}
	if (!validDate(input.tanggalBerakhir)) {
		errors.push({
			field: "tanggalBerakhir",
			message: "Tanggal berakhir hubungan kerja tidak valid.",
		});
	}
	if (
		errors.length === 0 &&
		input.tanggalBerakhir.trim() < input.tanggalMulai.trim()
	) {
		errors.push({
			field: "tanggalBerakhir",
			message: "Tanggal berakhir tidak boleh lebih awal dari tanggal mulai kerja.",
		});
	}

	if (input.jenisUpah === "bulanan") {
		if (!(input.upahPokok > 0)) {
			errors.push({ field: "upahPokok", message: "Upah pokok wajib diisi." });
		}
		nonNegatif("tunjanganTetap", input.tunjanganTetap, "Tunjangan tetap");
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
	nonNegatif("penggantianCuti", input.penggantianCuti, "Uang pengganti cuti");
	nonNegatif("ongkosPulang", input.ongkosPulang, "Ongkos pulang");
	nonNegatif("hakLain", input.hakLain, "Hak lain");
	if (input.uangPisahDiatur !== null) {
		nonNegatif("uangPisahDiatur", input.uangPisahDiatur, "Uang pisah");
	}

	const kosong: PesangonResult = {
		status: "invalid",
		errors,
		aturan,
		masaKerja: { tahun: 0, bulan: 0, hari: 0 },
		dasarUpah: 0,
		dasarUpahMemakaiUpahMinimum: false,
		bulanPesangon: 0,
		bulanPenghargaan: 0,
		pesangon: 0,
		penghargaan: 0,
		penggantianHak: 0,
		uangPisah: 0,
		uangPisahMinimum: false,
		total: null,
		usahaMikroKecil: input.usahaMikroKecil,
	};
	if (errors.length > 0) return kosong;

	const masa = hitungMasaKerja(input.tanggalMulai.trim(), input.tanggalBerakhir.trim());
	const tahun = Math.floor(masa.bulanPenuh / 12);
	const { dasar, memakaiUpahMinimum } = hitungDasarUpah(input);
	const bPesangon = aturan.faktorPesangon > 0 ? bulanPesangon(tahun) : 0;
	const bPenghargaan = aturan.faktorPenghargaan > 0 ? bulanPenghargaan(tahun) : 0;
	const pesangon = Math.round(bPesangon * aturan.faktorPesangon * dasar);
	const penghargaan = Math.round(bPenghargaan * aturan.faktorPenghargaan * dasar);
	const penggantianHak = input.penggantianCuti + input.ongkosPulang + input.hakLain;
	const uangPisahMinimum = aturan.uangPisah && input.uangPisahDiatur === null;
	const uangPisah = aturan.uangPisah
		? (input.uangPisahDiatur ?? Math.round(dasar))
		: 0;

	return {
		...kosong,
		status: "valid",
		masaKerja: { tahun, bulan: masa.bulanPenuh % 12, hari: masa.sisaHari },
		dasarUpah: dasar,
		dasarUpahMemakaiUpahMinimum: memakaiUpahMinimum,
		bulanPesangon: bPesangon,
		bulanPenghargaan: bPenghargaan,
		pesangon,
		penghargaan,
		penggantianHak,
		uangPisah,
		uangPisahMinimum,
		total: input.usahaMikroKecil
			? null
			: pesangon + penghargaan + penggantianHak + uangPisah,
	};
}
