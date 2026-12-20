export type EmploymentStatus = "masih-bekerja" | "sudah-berhenti";

export interface EmploymentLetterInput {
	namaPerusahaan: string;
	alamatPerusahaan: string;
	kotaPerusahaan: string;
	namaPenandatangan: string;
	jabatanPenandatangan: string;
	namaKaryawan: string;
	jabatanKaryawan: string;
	nomorIndukKaryawan?: string;
	tanggalMulaiKerja: string;
	status: EmploymentStatus;
	tanggalBerhenti?: string;
	keperluan?: string;
	nomorSurat?: string;
	tempatSurat: string;
	tanggalSurat: string;
}

export interface LetterIdentityRow {
	label: string;
	value: string;
}

export interface EmploymentLetter {
	variant: EmploymentStatus;
	judul: string;
	nomorSurat: string | null;
	perusahaan: { nama: string; alamat: string; kota: string };
	tempatTanggalSurat: string;
	pembukaPenandatangan: string;
	identitasPenandatangan: LetterIdentityRow[];
	pembukaKaryawan: string;
	identitasKaryawan: LetterIdentityRow[];
	isi: string[];
	penandatangan: { nama: string; jabatan: string };
	teks: string;
}

export interface EmploymentLetterResult {
	status: "valid" | "invalid";
	message?: string;
	errors: string[];
	letter: EmploymentLetter | null;
}

const BULAN = [
	"Januari",
	"Februari",
	"Maret",
	"April",
	"Mei",
	"Juni",
	"Juli",
	"Agustus",
	"September",
	"Oktober",
	"November",
	"Desember",
];

const REQUIRED_FIELDS: Array<{
	key: keyof EmploymentLetterInput;
	label: string;
}> = [
	{ key: "namaPerusahaan", label: "Nama perusahaan" },
	{ key: "alamatPerusahaan", label: "Alamat perusahaan" },
	{ key: "kotaPerusahaan", label: "Kota perusahaan" },
	{ key: "namaPenandatangan", label: "Nama penandatangan" },
	{ key: "jabatanPenandatangan", label: "Jabatan penandatangan" },
	{ key: "namaKaryawan", label: "Nama karyawan" },
	{ key: "jabatanKaryawan", label: "Jabatan karyawan" },
	{ key: "tanggalMulaiKerja", label: "Tanggal mulai kerja" },
	{ key: "tempatSurat", label: "Tempat surat" },
	{ key: "tanggalSurat", label: "Tanggal surat" },
];

function parseIsoDate(
	value: string
): { year: number; month: number; day: number } | null {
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

export function formatTanggalIndonesia(value: string): string {
	const date = parseIsoDate(value);
	if (!date) return "";
	return `${date.day} ${BULAN[date.month - 1]} ${date.year}`;
}

function dateBefore(
	left: { year: number; month: number; day: number },
	right: { year: number; month: number; day: number }
): boolean {
	if (left.year !== right.year) return left.year < right.year;
	if (left.month !== right.month) return left.month < right.month;
	return left.day < right.day;
}

export function buildEmploymentLetter(
	input: EmploymentLetterInput
): EmploymentLetterResult {
	const errors: string[] = [];
	const trimmed = (value: string | undefined) => (value ?? "").trim();

	for (const field of REQUIRED_FIELDS) {
		const value = input[field.key];
		if (typeof value !== "string" || value.trim() === "") {
			errors.push(`${field.label} wajib diisi.`);
		}
	}

	const startRaw = trimmed(input.tanggalMulaiKerja);
	const startDate = parseIsoDate(startRaw);
	if (startRaw !== "" && !startDate) {
		errors.push("Tanggal mulai kerja tidak valid.");
	}

	const statusValid =
		input.status === "masih-bekerja" || input.status === "sudah-berhenti";
	if (!statusValid) {
		errors.push("Status karyawan tidak valid.");
	}

	const endRaw = trimmed(input.tanggalBerhenti);
	const endDate = parseIsoDate(endRaw);
	if (input.status === "sudah-berhenti") {
		if (endRaw === "") {
			errors.push(
				"Tanggal berhenti kerja wajib diisi untuk status sudah berhenti."
			);
		} else if (!endDate) {
			errors.push("Tanggal berhenti kerja tidak valid.");
		} else if (startDate && dateBefore(endDate, startDate)) {
			errors.push(
				"Tanggal berhenti kerja tidak boleh lebih awal dari tanggal mulai kerja."
			);
		}
	}

	const letterDateRaw = trimmed(input.tanggalSurat);
	const letterDate = parseIsoDate(letterDateRaw);
	if (letterDateRaw !== "" && !letterDate) {
		errors.push("Tanggal surat tidak valid.");
	}

	if (errors.length > 0) {
		return {
			status: "invalid",
			message: errors.join(" "),
			errors,
			letter: null,
		};
	}

	const namaPerusahaan = trimmed(input.namaPerusahaan);
	const alamatPerusahaan = trimmed(input.alamatPerusahaan);
	const kotaPerusahaan = trimmed(input.kotaPerusahaan);
	const namaPenandatangan = trimmed(input.namaPenandatangan);
	const jabatanPenandatangan = trimmed(input.jabatanPenandatangan);
	const namaKaryawan = trimmed(input.namaKaryawan);
	const jabatanKaryawan = trimmed(input.jabatanKaryawan);
	const nomorInduk = trimmed(input.nomorIndukKaryawan);
	const keperluan = trimmed(input.keperluan);
	const nomorSurat = trimmed(input.nomorSurat) || null;
	const tempatSurat = trimmed(input.tempatSurat);

	const tanggalMulai = formatTanggalIndonesia(startRaw);
	const tanggalBerhenti = formatTanggalIndonesia(endRaw);
	const tanggalSurat = formatTanggalIndonesia(letterDateRaw);
	const variant = input.status;

	const identitasPenandatangan: LetterIdentityRow[] = [
		{ label: "Nama", value: namaPenandatangan },
		{ label: "Jabatan", value: jabatanPenandatangan },
	];

	const identitasKaryawan: LetterIdentityRow[] = [
		{ label: "Nama", value: namaKaryawan },
		{ label: "Jabatan", value: jabatanKaryawan },
	];
	if (nomorInduk !== "") {
		identitasKaryawan.push({
			label: "Nomor Induk Karyawan",
			value: nomorInduk,
		});
	}
	identitasKaryawan.push({
		label: "Tanggal Mulai Kerja",
		value: tanggalMulai,
	});
	if (variant === "sudah-berhenti") {
		identitasKaryawan.push({
			label: "Tanggal Berhenti Kerja",
			value: tanggalBerhenti,
		});
	}

	const judul =
		variant === "masih-bekerja"
			? "SURAT KETERANGAN KERJA"
			: "SURAT KETERANGAN (PAKLARING)";
	const isi =
		variant === "masih-bekerja"
			? [
					`adalah karyawan yang saat ini masih bekerja di ${namaPerusahaan} pada jabatan ${jabatanKaryawan}. Yang bersangkutan telah bekerja di perusahaan kami sejak ${tanggalMulai}.`,
					keperluan !== ""
						? `Surat keterangan ini dibuat untuk keperluan ${keperluan}.`
						: "Surat keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.",
					"Demikian surat keterangan ini kami sampaikan. Atas perhatian dan kerja sama yang baik, kami ucapkan terima kasih.",
				]
			: [
					`adalah karyawan yang telah bekerja di ${namaPerusahaan} pada jabatan ${jabatanKaryawan} sejak ${tanggalMulai} sampai dengan ${tanggalBerhenti}. Yang bersangkutan telah berhenti bekerja di perusahaan kami pada tanggal ${tanggalBerhenti}.`,
					keperluan !== ""
						? `Surat keterangan ini dibuat untuk keperluan ${keperluan}.`
						: "Surat keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.",
					"Demikian surat keterangan ini kami sampaikan. Atas perhatian dan kerja sama yang baik, kami ucapkan terima kasih.",
				];

	const tempatTanggalSurat = `${tempatSurat}, ${tanggalSurat}`;
	const pembukaPenandatangan = "Yang bertanda tangan di bawah ini:";
	const pembukaKaryawan = "Dengan ini menerangkan bahwa:";

	const lines = [
		namaPerusahaan,
		alamatPerusahaan,
		kotaPerusahaan,
		"",
		judul,
		...(nomorSurat ? [`Nomor: ${nomorSurat}`] : []),
		"",
		tempatTanggalSurat,
		"",
		pembukaPenandatangan,
		...identitasPenandatangan.map((row) => `${row.label}: ${row.value}`),
		"",
		pembukaKaryawan,
		...identitasKaryawan.map((row) => `${row.label}: ${row.value}`),
		"",
		...isi,
		"",
		"Hormat kami,",
		namaPerusahaan,
		"",
		"",
		namaPenandatangan,
		jabatanPenandatangan,
	];

	return {
		status: "valid",
		errors: [],
		letter: {
			variant,
			judul,
			nomorSurat,
			perusahaan: {
				nama: namaPerusahaan,
				alamat: alamatPerusahaan,
				kota: kotaPerusahaan,
			},
			tempatTanggalSurat,
			pembukaPenandatangan,
			identitasPenandatangan,
			pembukaKaryawan,
			identitasKaryawan,
			isi,
			penandatangan: {
				nama: namaPenandatangan,
				jabatan: jabatanPenandatangan,
			},
			teks: lines.join("\n"),
		},
	};
}
