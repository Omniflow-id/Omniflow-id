import { formatTanggalIndonesia } from "./employment-letter.ts";
import { akhirSetelahBulan } from "./pkwt.ts";

export type JenisSuratKontrak = "perpanjang" | "tidak-diperpanjang" | "lamaran";

export interface ContractExtensionInput {
	jenis: JenisSuratKontrak;
	namaPerusahaan: string;
	alamatPerusahaan?: string;
	nomorSurat?: string;
	tempatSurat: string;
	tanggalSurat: string;
	namaKaryawan: string;
	jabatan: string;
	nomorIndukKaryawan?: string;
	tanggalBerakhir: string;
	perpanjanganKe: 1 | 2;
	perpanjanganBerakhir: string;
	batasKonfirmasi?: string;
	sertakanKompensasi: boolean;
	mintaSerahTerima: boolean;
	namaPenandatangan: string;
	jabatanPenandatangan: string;
}

export type ContractExtensionWarningCode =
	| "pemberitahuan"
	| "lama-perpanjangan";

export interface ContractExtensionWarning {
	code: ContractExtensionWarningCode;
	message: string;
}

export interface ContractExtensionLetter {
	perusahaan: string;
	alamatPerusahaan: string | null;
	nomorSurat: string | null;
	tempatTanggalSurat: string;
	perihal: string;
	penerima: { nama: string; jabatan: string; nomorInduk: string | null };
	penerimaBaris: string[];
	kopSurat: boolean;
	salamPembuka: string | null;
	isi: string[];
	salamPenutup: string;
	organisasiPenutup: string | null;
	penandatangan: { nama: string; jabatan: string };
	teks: string;
}

export interface ContractExtensionResult {
	status: "valid" | "invalid";
	message?: string;
	errors: string[];
	warnings: ContractExtensionWarning[];
	hariSebelumBerakhir: number | null;
	batasPemberitahuan: string | null;
	perpanjanganMulai: string | null;
	letter: ContractExtensionLetter | null;
}

const DAY_MS = 86_400_000;

const REQUIRED_FIELDS: Array<{
	key: keyof ContractExtensionInput;
	label: string;
}> = [
	{ key: "namaPerusahaan", label: "Nama perusahaan" },
	{ key: "tempatSurat", label: "Tempat surat" },
	{ key: "tanggalSurat", label: "Tanggal surat" },
	{ key: "namaKaryawan", label: "Nama karyawan" },
	{ key: "jabatan", label: "Jabatan" },
	{ key: "tanggalBerakhir", label: "Tanggal berakhir PKWT" },
	{ key: "namaPenandatangan", label: "Nama penanda tangan" },
	{ key: "jabatanPenandatangan", label: "Jabatan penanda tangan" },
];

function toDayNumber(value: string): number | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((value ?? "").trim());
	if (!match) return null;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	const date = new Date(Date.UTC(year, month - 1, day));
	if (
		month < 1 ||
		month > 12 ||
		date.getUTCFullYear() !== year ||
		date.getUTCMonth() !== month - 1 ||
		date.getUTCDate() !== day
	) {
		return null;
	}
	return date.getTime() / DAY_MS;
}

function fromDayNumber(dayNumber: number): string {
	return new Date(dayNumber * DAY_MS).toISOString().slice(0, 10);
}

export function akhirPerpanjanganSatuTahun(tanggalBerakhir: string): string {
	const berakhir = toDayNumber(tanggalBerakhir);
	if (berakhir === null) return "";
	return akhirSetelahBulan(fromDayNumber(berakhir + 1), 12);
}

function invalid(errors: string[]): ContractExtensionResult {
	return {
		status: "invalid",
		message: errors.join(" "),
		errors,
		warnings: [],
		hariSebelumBerakhir: null,
		batasPemberitahuan: null,
		perpanjanganMulai: null,
		letter: null,
	};
}

export function buildContractExtensionLetter(
	input: ContractExtensionInput
): ContractExtensionResult {
	const errors: string[] = [];
	const trimmed = (value: string | undefined) => (value ?? "").trim();
	const lamaran = input.jenis === "lamaran";
	const perpanjang = input.jenis === "perpanjang" || lamaran;

	for (const field of REQUIRED_FIELDS) {
		if (lamaran && field.key === "namaPenandatangan") continue;
		if (trimmed(input[field.key] as string | undefined) === "") {
			const label =
				lamaran && field.key === "jabatanPenandatangan"
					? "Jabatan penerima surat"
					: field.label;
			errors.push(`${label} wajib diisi.`);
		}
	}
	if (perpanjang && trimmed(input.perpanjanganBerakhir) === "") {
		errors.push("Tanggal berakhir perpanjangan wajib diisi.");
	}

	const suratDay = toDayNumber(input.tanggalSurat);
	const berakhirDay = toDayNumber(input.tanggalBerakhir);
	const perpanjanganDay = perpanjang
		? toDayNumber(input.perpanjanganBerakhir)
		: null;
	const konfirmasiRaw =
		input.jenis === "perpanjang" ? trimmed(input.batasKonfirmasi) : "";
	const konfirmasiDay = konfirmasiRaw ? toDayNumber(konfirmasiRaw) : null;

	if (trimmed(input.tanggalSurat) !== "" && suratDay === null) {
		errors.push("Tanggal surat tidak valid.");
	}
	if (trimmed(input.tanggalBerakhir) !== "" && berakhirDay === null) {
		errors.push("Tanggal berakhir PKWT tidak valid.");
	}
	if (
		perpanjang &&
		trimmed(input.perpanjanganBerakhir) !== "" &&
		perpanjanganDay === null
	) {
		errors.push("Tanggal berakhir perpanjangan tidak valid.");
	}
	if (konfirmasiRaw !== "" && konfirmasiDay === null) {
		errors.push("Batas konfirmasi tidak valid.");
	}
	if (suratDay !== null && berakhirDay !== null && berakhirDay < suratDay) {
		errors.push(
			"Tanggal berakhir PKWT tidak boleh lebih awal dari tanggal surat."
		);
	}
	if (
		perpanjanganDay !== null &&
		berakhirDay !== null &&
		perpanjanganDay <= berakhirDay
	) {
		errors.push(
			"Tanggal berakhir perpanjangan harus setelah tanggal berakhir PKWT."
		);
	}
	if (
		konfirmasiDay !== null &&
		suratDay !== null &&
		berakhirDay !== null &&
		(konfirmasiDay < suratDay || konfirmasiDay > berakhirDay)
	) {
		errors.push(
			"Batas konfirmasi harus di antara tanggal surat dan tanggal berakhir PKWT."
		);
	}

	if (errors.length > 0 || suratDay === null || berakhirDay === null) {
		return invalid(errors);
	}

	const hariSebelumBerakhir = berakhirDay - suratDay;
	const batasPemberitahuan = fromDayNumber(berakhirDay - 7);
	const perpanjanganMulai = perpanjang ? fromDayNumber(berakhirDay + 1) : null;
	const warnings: ContractExtensionWarning[] = [];

	if (input.jenis === "perpanjang" && hariSebelumBerakhir < 7) {
		warnings.push({
			code: "pemberitahuan",
			message: `Surat ini bertanggal ${hariSebelumBerakhir} hari sebelum PKWT berakhir. Rencana perpanjangan wajib diberitahukan tertulis paling lambat 7 hari sebelumnya, yaitu ${formatTanggalIndonesia(batasPemberitahuan)}.`,
		});
	}
	if (perpanjanganMulai && perpanjanganDay !== null) {
		const batasSatuTahun = toDayNumber(
			akhirPerpanjanganSatuTahun(input.tanggalBerakhir)
		);
		if (batasSatuTahun !== null && perpanjanganDay > batasSatuTahun) {
			warnings.push({
				code: "lama-perpanjangan",
				message: `Perpanjangan ini lebih dari 1 tahun. Setiap perpanjangan PKWT paling lama 1 tahun, yaitu sampai ${formatTanggalIndonesia(fromDayNumber(batasSatuTahun))}.`,
			});
		}
	}

	const perusahaan = trimmed(input.namaPerusahaan);
	const alamatPerusahaan = trimmed(input.alamatPerusahaan) || null;
	const nomorSurat = trimmed(input.nomorSurat) || null;
	const nama = trimmed(input.namaKaryawan);
	const jabatan = trimmed(input.jabatan);
	const nomorInduk = trimmed(input.nomorIndukKaryawan) || null;
	const penandatangan = {
		nama: trimmed(input.namaPenandatangan),
		jabatan: trimmed(input.jabatanPenandatangan),
	};
	const tglBerakhir = formatTanggalIndonesia(input.tanggalBerakhir.trim());
	const tempatTanggalSurat = `${trimmed(input.tempatSurat)}, ${formatTanggalIndonesia(input.tanggalSurat.trim())}`;

	const ke = input.perpanjanganKe === 2 ? "kedua" : "pertama";

	if (lamaran && perpanjanganMulai) {
		const namaPenerima = trimmed(input.namaPenandatangan);
		const jabatanPenerima = trimmed(input.jabatanPenandatangan);
		const penerimaBaris = [
			...(namaPenerima ? [namaPenerima] : []),
			jabatanPenerima,
			perusahaan,
			...(alamatPerusahaan ? [alamatPerusahaan] : []),
		];
		const perihal = "Permohonan Perpanjangan Perjanjian Kerja Waktu Tertentu";
		const isiLamaran = [
			`Saya yang bertanda tangan di bawah ini, ${nama}, ${jabatan} di ${perusahaan}${nomorInduk ? ` dengan Nomor Induk Karyawan ${nomorInduk}` : ""}, bekerja berdasarkan perjanjian kerja waktu tertentu (PKWT) yang akan berakhir pada ${tglBerakhir}.`,
			`Dengan surat ini saya mengajukan permohonan perpanjangan ${ke} PKWT tersebut untuk jangka waktu ${formatTanggalIndonesia(perpanjanganMulai)} sampai ${formatTanggalIndonesia(input.perpanjanganBerakhir.trim())}. Saya bersedia melanjutkan pekerjaan sebagai ${jabatan} sesuai perjanjian kerja yang akan disepakati.`,
		];
		if (input.sertakanKompensasi) {
			isiLamaran.push(
				`Saya juga memohon agar uang kompensasi untuk jangka waktu PKWT yang berakhir pada ${tglBerakhir} dibayarkan sesuai ketentuan peraturan perundang-undangan.`
			);
		}
		isiLamaran.push(
			"Demikian permohonan ini saya sampaikan. Atas perhatian Bapak/Ibu, saya ucapkan terima kasih."
		);
		const pengirim = { nama, jabatan };
		const teksLamaran = [
			tempatTanggalSurat,
			"",
			`Perihal: ${perihal}`,
			"",
			"Kepada Yth.",
			...penerimaBaris,
			"",
			"Dengan hormat,",
			"",
			...isiLamaran,
			"",
			"Hormat saya,",
			"",
			"",
			pengirim.nama,
			pengirim.jabatan,
		];
		return {
			status: "valid",
			errors: [],
			warnings,
			hariSebelumBerakhir,
			batasPemberitahuan,
			perpanjanganMulai,
			letter: {
				perusahaan,
				alamatPerusahaan,
				nomorSurat: null,
				tempatTanggalSurat,
				perihal,
				penerima: {
					nama: namaPenerima || jabatanPenerima,
					jabatan: jabatanPenerima,
					nomorInduk: null,
				},
				penerimaBaris,
				kopSurat: false,
				salamPembuka: "Dengan hormat,",
				isi: isiLamaran,
				salamPenutup: "Hormat saya,",
				organisasiPenutup: null,
				penandatangan: pengirim,
				teks: teksLamaran.join("\n"),
			},
		};
	}

	const isi = [
		`Perjanjian kerja waktu tertentu (PKWT) Saudara sebagai ${jabatan} di ${perusahaan} akan berakhir pada ${tglBerakhir}.`,
	];
	let perihal: string;

	if (perpanjang && perpanjanganMulai) {
		perihal = "Pemberitahuan Perpanjangan Perjanjian Kerja Waktu Tertentu";
		isi.push(
			`Dengan surat ini kami memberitahukan rencana perpanjangan ${ke} PKWT tersebut untuk jangka waktu ${formatTanggalIndonesia(perpanjanganMulai)} sampai ${formatTanggalIndonesia(input.perpanjanganBerakhir.trim())}. Perpanjangan akan dituangkan dalam perjanjian kerja tertulis yang ditandatangani kedua belah pihak.`
		);
		if (konfirmasiRaw) {
			isi.push(
				`Mohon sampaikan persetujuan Saudara kepada ${penandatangan.jabatan} paling lambat ${formatTanggalIndonesia(konfirmasiRaw)}.`
			);
		}
		if (input.sertakanKompensasi) {
			isi.push(
				`Uang kompensasi untuk jangka waktu PKWT yang berakhir pada ${tglBerakhir} dibayarkan sesuai ketentuan peraturan perundang-undangan.`
			);
		}
	} else {
		perihal = "Pemberitahuan Berakhirnya Perjanjian Kerja Waktu Tertentu";
		isi.push(
			`Dengan surat ini kami memberitahukan bahwa PKWT tersebut tidak diperpanjang, sehingga hubungan kerja Saudara dengan ${perusahaan} berakhir pada ${tglBerakhir}.`
		);
		if (input.mintaSerahTerima) {
			isi.push(
				`Mohon selesaikan serah terima pekerjaan dan inventaris perusahaan kepada pihak yang ditunjuk sebelum ${tglBerakhir}.`
			);
		}
		if (input.sertakanKompensasi) {
			isi.push(
				"Uang kompensasi atas jangka waktu PKWT Saudara dibayarkan sesuai ketentuan peraturan perundang-undangan."
			);
		}
		isi.push(
			"Demikian pemberitahuan ini kami sampaikan. Terima kasih atas kontribusi Saudara selama bekerja bersama kami."
		);
	}
	if (perpanjang) {
		isi.push(
			"Demikian pemberitahuan ini kami sampaikan. Atas perhatian Saudara, kami ucapkan terima kasih."
		);
	}

	const lines = [
		perusahaan,
		...(alamatPerusahaan ? [alamatPerusahaan] : []),
		"",
		tempatTanggalSurat,
		"",
		...(nomorSurat ? [`Nomor: ${nomorSurat}`] : []),
		`Perihal: ${perihal}`,
		"",
		"Kepada Yth.",
		nama,
		jabatan,
		...(nomorInduk ? [`Nomor Induk Karyawan: ${nomorInduk}`] : []),
		"",
		...isi,
		"",
		"Hormat kami,",
		perusahaan,
		"",
		"",
		penandatangan.nama,
		penandatangan.jabatan,
	];

	return {
		status: "valid",
		errors: [],
		warnings,
		hariSebelumBerakhir,
		batasPemberitahuan,
		perpanjanganMulai,
		letter: {
			perusahaan,
			alamatPerusahaan,
			nomorSurat,
			tempatTanggalSurat,
			perihal,
			penerima: { nama, jabatan, nomorInduk },
			penerimaBaris: [
				nama,
				jabatan,
				...(nomorInduk ? [`Nomor Induk Karyawan: ${nomorInduk}`] : []),
			],
			kopSurat: true,
			salamPembuka: null,
			isi,
			salamPenutup: "Hormat kami,",
			organisasiPenutup: perusahaan,
			penandatangan,
			teks: lines.join("\n"),
		},
	};
}
