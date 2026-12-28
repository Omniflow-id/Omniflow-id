import { formatTanggalIndonesia } from "./employment-letter.ts";
import { dayNumber, invalidDate, requireText } from "./letter-common.ts";
import { akhirSetelahBulan } from "./pkwt.ts";

export type TingkatSp = 1 | 2 | 3;

export interface WarningLetterInput {
	tingkat: TingkatSp;
	namaPerusahaan: string;
	alamatPerusahaan?: string;
	nomorSurat?: string;
	tempatSurat: string;
	tanggalSurat: string;
	namaKaryawan: string;
	jabatan: string;
	nomorIndukKaryawan?: string;
	pelanggaran: string;
	tanggalPelanggaran: string;
	aturan?: string;
	perbaikan?: string;
	masaBerlakuBulan: number;
	tanggalSpSebelumnya?: string;
	namaPenandatangan: string;
	jabatanPenandatangan: string;
}

const ROMAWI = { 1: "I", 2: "II", 3: "III" } as const;
const URUTAN = { 1: "pertama", 2: "kedua", 3: "ketiga" } as const;

const REQUIRED: Array<{ key: keyof WarningLetterInput; label: string }> = [
	{ key: "namaPerusahaan", label: "Nama perusahaan" },
	{ key: "tempatSurat", label: "Tempat surat" },
	{ key: "tanggalSurat", label: "Tanggal surat" },
	{ key: "namaKaryawan", label: "Nama karyawan" },
	{ key: "jabatan", label: "Jabatan karyawan" },
	{ key: "pelanggaran", label: "Pelanggaran" },
	{ key: "tanggalPelanggaran", label: "Tanggal pelanggaran" },
	{ key: "namaPenandatangan", label: "Nama penanda tangan" },
	{ key: "jabatanPenandatangan", label: "Jabatan penanda tangan" },
];

export function buildWarningLetter(input: WarningLetterInput) {
	const { tingkat } = input;
	const sebelumnya =
		tingkat > 1 ? (input.tanggalSpSebelumnya ?? "").trim() : "";
	const errors = [
		...requireText(input, REQUIRED),
		...invalidDate(input.tanggalSurat, "Tanggal surat"),
		...invalidDate(input.tanggalPelanggaran, "Tanggal pelanggaran"),
		...invalidDate(sebelumnya, "Tanggal SP sebelumnya"),
	];
	const surat = dayNumber(input.tanggalSurat);
	const kejadian = dayNumber(input.tanggalPelanggaran);
	const lama = dayNumber(sebelumnya);
	if (surat !== null && kejadian !== null && kejadian > surat)
		errors.push("Tanggal pelanggaran tidak boleh setelah tanggal surat.");
	if (tingkat > 1 && !sebelumnya)
		errors.push(`Tanggal SP ${tingkat - 1} wajib diisi.`);
	if (surat !== null && lama !== null && lama >= surat)
		errors.push("Tanggal SP sebelumnya harus lebih awal dari tanggal surat.");
	if (
		!Number.isInteger(input.masaBerlakuBulan) ||
		input.masaBerlakuBulan < 1 ||
		input.masaBerlakuBulan > 6
	)
		errors.push("Masa berlaku harus 1 sampai 6 bulan.");
	if (errors.length > 0)
		return { errors, warnings: [], berlakuSampai: null, letter: null };

	const text = (value?: string) => (value ?? "").trim();
	const kalimat = (value: string) => value.replace(/[.\s]+$/, "");
	const tanggalSurat = input.tanggalSurat.trim();
	const berlakuSampai = akhirSetelahBulan(tanggalSurat, input.masaBerlakuBulan);
	const spLamaSampai = sebelumnya
		? akhirSetelahBulan(sebelumnya, input.masaBerlakuBulan)
		: "";
	const warnings: string[] = [];
	if (spLamaSampai && Date.parse(spLamaSampai) < Date.parse(tanggalSurat))
		warnings.push(
			`SP ${tingkat - 1} sudah berakhir pada ${formatTanggalIndonesia(spLamaSampai)}. Penjelasan Pasal 52 PP 35/2021 mengembalikan pelanggaran setelah masa itu ke peringatan pertama.`
		);

	const perusahaan = text(input.namaPerusahaan);
	const nama = text(input.namaKaryawan);
	const jabatan = text(input.jabatan);
	const aturan = kalimat(text(input.aturan));
	const perbaikan = kalimat(text(input.perbaikan));
	const isi = [
		`Surat ini adalah peringatan ${URUTAN[tingkat]} atas pelanggaran yang Saudara lakukan pada ${formatTanggalIndonesia(input.tanggalPelanggaran)}, yaitu: ${kalimat(text(input.pelanggaran))}.${aturan ? ` Perbuatan tersebut melanggar ${aturan}.` : ""}`,
	];
	if (sebelumnya)
		isi.push(
			`Sebelumnya Saudara telah menerima Surat Peringatan ${ROMAWI[(tingkat - 1) as 1 | 2]} tertanggal ${formatTanggalIndonesia(sebelumnya)}.`
		);
	if (perbaikan) isi.push(`Kami meminta Saudara untuk ${perbaikan}.`);
	isi.push(
		`Surat peringatan ini berlaku sejak ${formatTanggalIndonesia(tanggalSurat)} sampai ${formatTanggalIndonesia(berlakuSampai)}. ${
			tingkat === 3
				? "Jika Saudara kembali melakukan pelanggaran dalam masa tersebut, perusahaan dapat memproses pemutusan hubungan kerja sesuai peraturan perundang-undangan."
				: `Jika Saudara kembali melakukan pelanggaran dalam masa tersebut, perusahaan dapat menerbitkan surat peringatan ${URUTAN[(tingkat + 1) as 2 | 3]}.`
		}`,
		"Demikian surat ini kami sampaikan agar Saudara perhatikan."
	);
	const nomorInduk = text(input.nomorIndukKaryawan);
	return {
		errors: [],
		warnings,
		berlakuSampai,
		letter: {
			perusahaan,
			alamatPerusahaan: text(input.alamatPerusahaan) || null,
			nomorSurat: text(input.nomorSurat) || null,
			tempatTanggalSurat: `${text(input.tempatSurat)}, ${formatTanggalIndonesia(tanggalSurat)}`,
			perihal: `Surat Peringatan ${ROMAWI[tingkat]} (SP ${tingkat})`,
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
			penandatangan: {
				nama: text(input.namaPenandatangan),
				jabatan: text(input.jabatanPenandatangan),
			},
		},
	};
}
