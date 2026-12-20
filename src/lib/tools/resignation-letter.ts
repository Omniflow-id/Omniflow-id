import { formatTanggalIndonesia } from "./employment-letter.ts";

export interface ResignationLetterInput {
	namaKaryawan: string;
	jabatan: string;
	namaPerusahaan: string;
	penerimaSurat: string;
	tempatSurat: string;
	tanggalSurat: string;
	hariKerjaTerakhir: string;
	divisi?: string;
	nomorIndukKaryawan?: string;
	alamatPerusahaan?: string;
	alasan?: string;
	bersediaSerahTerima: boolean;
	kontakPribadi?: string;
}

export interface ResignationIdentityRow {
	label: string;
	value: string;
}

export interface ResignationLetter {
	pengirim: {
		nama: string;
		jabatan: string;
		divisi: string | null;
		perusahaan: string;
		alamatPerusahaan: string | null;
		kontakPribadi: string | null;
	};
	tempatTanggalSurat: string;
	penerima: string;
	perihal: string;
	identitas: ResignationIdentityRow[];
	isi: string[];
	jarakPemberitahuanHari: number;
	penandatangan: { nama: string };
	teks: string;
}

export interface ResignationLetterResult {
	status: "valid" | "invalid";
	message?: string;
	errors: string[];
	letter: ResignationLetter | null;
}

interface IsoDate {
	year: number;
	month: number;
	day: number;
}

const REQUIRED_FIELDS: Array<{
	key: keyof ResignationLetterInput;
	label: string;
}> = [
	{ key: "namaKaryawan", label: "Nama karyawan" },
	{ key: "jabatan", label: "Jabatan" },
	{ key: "namaPerusahaan", label: "Nama perusahaan" },
	{ key: "penerimaSurat", label: "Penerima surat" },
	{ key: "tempatSurat", label: "Tempat surat" },
	{ key: "tanggalSurat", label: "Tanggal surat" },
	{ key: "hariKerjaTerakhir", label: "Hari kerja terakhir" },
];

function parseIsoDate(value: string): IsoDate | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
	if (!match) return null;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	if (month < 1 || month > 12 || day < 1) return null;
	const date = new Date(Date.UTC(year, month - 1, day));
	if (
		date.getUTCFullYear() !== year ||
		date.getUTCMonth() !== month - 1 ||
		date.getUTCDate() !== day
	) {
		return null;
	}
	return { year, month, day };
}

function toUtcTime(date: IsoDate): number {
	return Date.UTC(date.year, date.month - 1, date.day);
}

export function buildResignationLetter(
	input: ResignationLetterInput
): ResignationLetterResult {
	const errors: string[] = [];
	const trimmed = (value: string | undefined) => (value ?? "").trim();

	for (const field of REQUIRED_FIELDS) {
		const value = input[field.key];
		if (typeof value !== "string" || value.trim() === "") {
			errors.push(`${field.label} wajib diisi.`);
		}
	}

	const letterDateRaw = trimmed(input.tanggalSurat);
	const lastDayRaw = trimmed(input.hariKerjaTerakhir);
	const letterDate = parseIsoDate(letterDateRaw);
	const lastDay = parseIsoDate(lastDayRaw);

	if (letterDateRaw !== "" && !letterDate) {
		errors.push("Tanggal surat tidak valid.");
	}
	if (lastDayRaw !== "" && !lastDay) {
		errors.push("Hari kerja terakhir tidak valid.");
	}
	if (letterDate && lastDay) {
		const difference = Math.round(
			(toUtcTime(lastDay) - toUtcTime(letterDate)) / 86_400_000
		);
		if (difference < 0) {
			errors.push(
				"Hari kerja terakhir tidak boleh lebih awal dari tanggal surat."
			);
		}
	}

	if (errors.length > 0 || !letterDate || !lastDay) {
		return {
			status: "invalid",
			message: errors.join(" "),
			errors,
			letter: null,
		};
	}

	const namaKaryawan = trimmed(input.namaKaryawan);
	const jabatan = trimmed(input.jabatan);
	const namaPerusahaan = trimmed(input.namaPerusahaan);
	const penerimaSurat = trimmed(input.penerimaSurat);
	const tempatSurat = trimmed(input.tempatSurat);
	const divisi = trimmed(input.divisi) || null;
	const nomorInduk = trimmed(input.nomorIndukKaryawan);
	const alamatPerusahaan = trimmed(input.alamatPerusahaan) || null;
	const alasan = trimmed(input.alasan);
	const kontakPribadi = trimmed(input.kontakPribadi) || null;
	const tanggalSurat = formatTanggalIndonesia(letterDateRaw);
	const tanggalTerakhir = formatTanggalIndonesia(lastDayRaw);
	const jarakPemberitahuanHari = Math.round(
		(toUtcTime(lastDay) - toUtcTime(letterDate)) / 86_400_000
	);

	const identitas: ResignationIdentityRow[] = [
		{ label: "Nama", value: namaKaryawan },
		{ label: "Jabatan", value: jabatan },
	];
	if (divisi) identitas.push({ label: "Divisi", value: divisi });
	if (nomorInduk) {
		identitas.push({ label: "Nomor Induk Karyawan", value: nomorInduk });
	}
	identitas.push({ label: "Perusahaan", value: namaPerusahaan });

	const isi = [
		`Dengan ini saya mengajukan pengunduran diri dari jabatan ${jabatan} di ${namaPerusahaan}, dengan hari kerja terakhir pada ${tanggalTerakhir}.`,
	];
	if (alasan) {
		const titik = /[.!?]$/.test(alasan) ? "" : ".";
		isi.push(`Alasan pengunduran diri: ${alasan}${titik}`);
	}
	if (input.bersediaSerahTerima) {
		isi.push(
			"Saya bersedia melakukan serah terima pekerjaan kepada pihak yang ditunjuk sebelum hari kerja terakhir."
		);
	}
	isi.push(
		"Saya mengucapkan terima kasih atas kesempatan dan pengalaman kerja yang telah diberikan. Semoga perusahaan dan seluruh tim terus berkembang."
	);
	if (kontakPribadi) {
		isi.push(
			`Untuk keperluan komunikasi setelah saya berhenti bekerja, saya dapat dihubungi melalui ${kontakPribadi}.`
		);
	}

	const tempatTanggalSurat = `${tempatSurat}, ${tanggalSurat}`;
	const perihal = "Pengunduran Diri";
	const lines = [
		namaKaryawan,
		`${jabatan}${divisi ? `, Divisi ${divisi}` : ""}`,
		namaPerusahaan,
		...(alamatPerusahaan ? [alamatPerusahaan] : []),
		"",
		tempatTanggalSurat,
		"",
		`Yth. ${penerimaSurat}`,
		`Perihal: ${perihal}`,
		"",
		"Yang bertanda tangan di bawah ini:",
		...identitas.map((row) => `${row.label}: ${row.value}`),
		"",
		...isi,
		"",
		"Hormat saya,",
		"",
		"",
		namaKaryawan,
	];

	return {
		status: "valid",
		errors: [],
		letter: {
			pengirim: {
				nama: namaKaryawan,
				jabatan,
				divisi,
				perusahaan: namaPerusahaan,
				alamatPerusahaan,
				kontakPribadi,
			},
			tempatTanggalSurat,
			penerima: penerimaSurat,
			perihal,
			identitas,
			isi,
			jarakPemberitahuanHari,
			penandatangan: { nama: namaKaryawan },
			teks: lines.join("\n"),
		},
	};
}
