import { formatTanggalIndonesia } from "./employment-letter.ts";
import {
	dayNumber,
	hariKerjaSebelum,
	invalidDate,
	requireText,
} from "./letter-common.ts";
import { ATURAN_ALASAN } from "./pesangon.ts";

export const HARI_KERJA_PEMBERITAHUAN = 14;

/** Alasan yang datang dari pemberi kerja, dengan kalimat untuk isi surat. */
export const ALASAN_SURAT = {
	pelanggaran:
		"Saudara kembali melakukan pelanggaran setelah menerima surat peringatan pertama, kedua, dan ketiga",
	"tutup-rugi":
		"perusahaan tutup karena mengalami kerugian terus-menerus selama 2 tahun",
	"tutup-permanen": "perusahaan tutup permanen atas keputusan pemilik",
	pensiun: "Saudara telah memasuki usia pensiun",
} as const;

export type AlasanSurat = keyof typeof ALASAN_SURAT;

export interface TerminationLetterInput {
	alasan: AlasanSurat;
	keterangan?: string;
	namaPerusahaan: string;
	alamatPerusahaan?: string;
	nomorSurat?: string;
	tempatSurat: string;
	tanggalSurat: string;
	namaKaryawan: string;
	jabatan: string;
	nomorIndukKaryawan?: string;
	tanggalBerakhir: string;
	tanggalBipartit?: string;
	namaPenandatangan: string;
	jabatanPenandatangan: string;
}

const REQUIRED: Array<{ key: keyof TerminationLetterInput; label: string }> = [
	{ key: "namaPerusahaan", label: "Nama perusahaan" },
	{ key: "tempatSurat", label: "Tempat surat" },
	{ key: "tanggalSurat", label: "Tanggal surat" },
	{ key: "namaKaryawan", label: "Nama karyawan" },
	{ key: "jabatan", label: "Jabatan karyawan" },
	{ key: "tanggalBerakhir", label: "Tanggal berakhir hubungan kerja" },
	{ key: "namaPenandatangan", label: "Nama penanda tangan" },
	{ key: "jabatanPenandatangan", label: "Jabatan penanda tangan" },
];

export function buildTerminationLetter(input: TerminationLetterInput) {
	const perluBipartit = input.alasan !== "pensiun";
	const bipartit = perluBipartit ? (input.tanggalBipartit ?? "").trim() : "";
	const errors = [
		...requireText(input, REQUIRED),
		...invalidDate(input.tanggalSurat, "Tanggal surat"),
		...invalidDate(input.tanggalBerakhir, "Tanggal berakhir hubungan kerja"),
		...invalidDate(bipartit, "Tanggal perundingan"),
	];
	const surat = dayNumber(input.tanggalSurat);
	const akhir = dayNumber(input.tanggalBerakhir);
	const runding = dayNumber(bipartit);
	if (surat !== null && akhir !== null && akhir < surat)
		errors.push(
			"Tanggal berakhir hubungan kerja tidak boleh sebelum tanggal surat."
		);
	if (surat !== null && runding !== null && runding > surat)
		errors.push("Tanggal perundingan tidak boleh setelah tanggal surat.");
	if (errors.length > 0)
		return { errors, warnings: [], hariKerja: null, letter: null };

	const text = (value?: string) => (value ?? "").trim();
	const aturan = ATURAN_ALASAN[input.alasan];
	const hariKerja = hariKerjaSebelum(input.tanggalSurat, input.tanggalBerakhir);
	const warnings: string[] = [];
	if (hariKerja < HARI_KERJA_PEMBERITAHUAN)
		warnings.push(
			`Jarak surat ke tanggal berakhir baru ${hariKerja} hari kerja. PP 35/2021 Pasal 37 meminta surat disampaikan paling lama ${HARI_KERJA_PEMBERITAHUAN} hari kerja sebelumnya.`
		);
	if (perluBipartit && !bipartit)
		warnings.push(
			"Tanggal perundingan bipartit belum diisi. Pasal 228 UU 27/2026 mewajibkan perundingan untuk alasan ini."
		);

	const perusahaan = text(input.namaPerusahaan);
	const berakhir = formatTanggalIndonesia(input.tanggalBerakhir);
	const keterangan = text(input.keterangan).replace(/[.\s]+$/, "");
	const kali = (faktor: number) => faktor.toLocaleString("id-ID");
	const isi = [
		`Dengan surat ini kami memberitahukan bahwa hubungan kerja Saudara dengan ${perusahaan} berakhir pada ${berakhir}.`,
		`Alasan pemutusan hubungan kerja ini adalah ${ALASAN_SURAT[input.alasan]} (${aturan.pasal} UU 27/2026).${keterangan ? ` ${keterangan}.` : ""}`,
	];
	if (bipartit)
		isi.push(
			`Pemberitahuan ini disampaikan setelah perundingan bipartit pada ${formatTanggalIndonesia(bipartit)}.`
		);
	isi.push(
		`Saudara berhak atas uang pesangon ${kali(aturan.faktorPesangon)} kali, uang penghargaan masa kerja ${kali(aturan.faktorPenghargaan)} kali, dan uang penggantian hak sesuai Pasal 232 UU 27/2026. Rincian jumlahnya kami sampaikan dalam lampiran terpisah.`,
		`Mohon selesaikan serah terima pekerjaan dan inventaris perusahaan sebelum ${berakhir}.`,
		"Demikian pemberitahuan ini kami sampaikan. Terima kasih atas pekerjaan Saudara selama ini."
	);
	const nomorInduk = text(input.nomorIndukKaryawan);
	return {
		errors: [],
		warnings,
		hariKerja,
		letter: {
			perusahaan,
			alamatPerusahaan: text(input.alamatPerusahaan) || null,
			nomorSurat: text(input.nomorSurat) || null,
			tempatTanggalSurat: `${text(input.tempatSurat)}, ${formatTanggalIndonesia(input.tanggalSurat)}`,
			perihal: "Pemberitahuan Pemutusan Hubungan Kerja",
			penerimaBaris: [
				text(input.namaKaryawan),
				text(input.jabatan),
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
