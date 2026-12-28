import { formatTanggalIndonesia } from "./employment-letter.ts";
import { invalidDate, requireText } from "./letter-common.ts";

export interface QuotationItem {
	id: string;
	nama: string;
	jumlah: number;
	satuan: string;
	harga: number;
}

export interface QuotationInput {
	namaPerusahaan: string;
	alamatPerusahaan?: string;
	nomorSurat?: string;
	tempatSurat: string;
	tanggalSurat: string;
	namaPenerima: string;
	perusahaanPenerima?: string;
	barang: QuotationItem[];
	/** Persen pajak yang ditambahkan; null bila tidak dihitung. */
	pajakPersen: number | null;
	berlakuHari: number;
	pembayaran?: string;
	pengiriman?: string;
	namaPenandatangan: string;
	jabatanPenandatangan: string;
}

const REQUIRED: Array<{ key: keyof QuotationInput; label: string }> = [
	{ key: "namaPerusahaan", label: "Nama perusahaan" },
	{ key: "tempatSurat", label: "Tempat surat" },
	{ key: "tanggalSurat", label: "Tanggal surat" },
	{ key: "namaPenerima", label: "Nama penerima" },
	{ key: "namaPenandatangan", label: "Nama penanda tangan" },
	{ key: "jabatanPenandatangan", label: "Jabatan penanda tangan" },
];

export function calculateItems(
	barang: QuotationItem[],
	pajakPersen: number | null,
	diskon = 0
) {
	const errors: string[] = [];
	if (barang.length === 0) errors.push("Barang atau jasa wajib diisi.");
	barang.forEach(({ nama, jumlah, harga }, index) => {
		if (nama.trim() === "")
			errors.push(`Nama barang ${index + 1} wajib diisi.`);
		if (!Number.isFinite(jumlah) || jumlah <= 0)
			errors.push(`Jumlah barang ${index + 1} harus lebih dari 0.`);
		if (!Number.isSafeInteger(harga) || harga < 0)
			errors.push(`Harga barang ${index + 1} tidak valid.`);
	});

	if (
		pajakPersen !== null &&
		!(Number.isFinite(pajakPersen) && pajakPersen >= 0 && pajakPersen <= 100)
	)
		errors.push("Pajak harus 0 sampai 100 persen.");

	if (!Number.isSafeInteger(diskon) || diskon < 0)
		errors.push("Diskon harus berupa rupiah positif atau nol.");
	if (errors.length) return { errors, totals: null };
	const baris = barang.map((item) => ({
		...item,
		total: Math.round(item.jumlah * item.harga),
	}));
	const subtotal = baris.reduce((sum, item) => sum + item.total, 0);
	const pajak =
		pajakPersen === null
			? 0
			: Math.round(((subtotal - diskon) * pajakPersen) / 100);

	const total = subtotal - diskon + pajak;
	if (!Number.isSafeInteger(subtotal) || !Number.isSafeInteger(total))
		errors.push("Total terlalu besar. Periksa jumlah dan harga.");
	if (diskon > subtotal) errors.push("Diskon tidak boleh melebihi subtotal.");
	return {
		errors,
		totals: errors.length
			? null
			: { baris, subtotal, diskon, pajakPersen, pajak, total },
	};
}

export function buildQuotation(input: QuotationInput) {
	const errors = [
		...requireText(input, REQUIRED),
		...invalidDate(input.tanggalSurat, "Tanggal surat"),
	];
	const { errors: itemErrors, totals } = calculateItems(
		input.barang,
		input.pajakPersen
	);
	errors.push(...itemErrors);
	if (!Number.isInteger(input.berlakuHari) || input.berlakuHari < 1)
		errors.push("Masa berlaku penawaran minimal 1 hari.");
	if (!totals || errors.length > 0) return { errors, letter: null };

	const text = (value?: string) => (value ?? "").trim();
	const akhir = (value: string) => value.replace(/[.\s]+$/, "");
	const perusahaan = text(input.namaPerusahaan);
	const pembayaran = akhir(text(input.pembayaran));
	const pengiriman = akhir(text(input.pengiriman));
	const syarat = [
		`Penawaran ini berlaku ${input.berlakuHari} hari sejak tanggal surat.`,
		input.pajakPersen === null ? "Harga di atas belum termasuk pajak." : "",
		pembayaran ? `Pembayaran: ${pembayaran}.` : "",
		pengiriman ? `Pengiriman: ${pengiriman}.` : "",
	].filter(Boolean);
	return {
		errors: [],
		letter: {
			perusahaan,
			alamatPerusahaan: text(input.alamatPerusahaan) || null,
			nomorSurat: text(input.nomorSurat) || null,
			tempatTanggalSurat: `${text(input.tempatSurat)}, ${formatTanggalIndonesia(input.tanggalSurat)}`,
			perihal: "Penawaran Harga",
			penerimaBaris: [
				text(input.namaPenerima),
				...(text(input.perusahaanPenerima)
					? [text(input.perusahaanPenerima)]
					: []),
			],
			kopSurat: true,
			salamPembuka: "Dengan hormat,",
			isi: [
				`Bersama surat ini ${perusahaan} mengajukan penawaran harga dengan rincian berikut.`,
				syarat.join(" "),
				"Jika ada yang ingin disesuaikan, silakan hubungi kami. Atas perhatian Bapak/Ibu, kami ucapkan terima kasih.",
			],
			salamPenutup: "Hormat kami,",
			organisasiPenutup: perusahaan,
			penandatangan: {
				nama: text(input.namaPenandatangan),
				jabatan: text(input.jabatanPenandatangan),
			},
			...totals,
		},
	};
}
