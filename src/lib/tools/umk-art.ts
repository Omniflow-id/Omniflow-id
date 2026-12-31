import type { UmkRegionPage } from "./umk";

export const REGION_ART: Record<string, string> = {
	umk: "Perawat, pekerja bangunan, barista, petani, dan pembatik di depan rumah adat Indonesia",
	"dki-jakarta":
		"Pekerja kantor dan penjual kerak telor di dekat Monas, Jakarta",
	banten: "Penenun Baduy di teras rumah panggung bambu, Banten",
	"kabupaten-tangerang": "Pekerja pabrik sepatu di Kabupaten Tangerang",
	"kota-tangerang-selatan":
		"Pekerja kantor dan perawat anggrek di Tangerang Selatan",
	"jawa-barat": "Perajin angklung di depan rumah Sunda, Jawa Barat",
	"kabupaten-bekasi":
		"Teknisi perakitan sepeda motor di Cikarang, Kabupaten Bekasi",
	"kabupaten-bandung": "Penenun dan pemetik teh di Kabupaten Bandung",
	"kota-depok": "Penumpang kereta dan penjual belimbing di Depok",
	"kabupaten-garut": "Perajin jaket kulit dan peternak domba di Garut",
	"kabupaten-majalengka": "Pembuat genteng Jatiwangi di Majalengka",
	"jawa-tengah": "Pembatik di depan pendopo joglo, Jawa Tengah",
	"kabupaten-karanganyar": "Pemetik teh di lereng Gunung Lawu, Karanganyar",
	"kota-tegal": "Warung makan khas Tegal dan perahu nelayan",
	"kabupaten-magelang": "Pemahat batu di dekat stupa Borobudur, Magelang",
	"kabupaten-cilacap": "Nelayan membongkar tangkapan ikan di Cilacap",
	"kabupaten-brebes": "Petani bawang merah dan pembuat telur asin di Brebes",
	"di-yogyakarta": "Pengemudi becak dan penjual gudeg di dekat Tugu Yogyakarta",
	"jawa-timur":
		"Petani sayur dan pemandu kuda di dekat Gunung Bromo, Jawa Timur",
	"kota-malang": "Pembuat keripik tempe di kampung warna-warni Malang",
	bali: "Pekerja penginapan di dekat candi bentar, Bali",
	riau: "Pemanen kelapa sawit di dekat rumah panggung Melayu, Riau",
	"kepulauan-riau": "Pekerja galangan kapal dan nelayan di Kepulauan Riau",
	"kalimantan-timur":
		"Perajin manik Dayak di depan rumah panjang, Kalimantan Timur",
	"kota-balikpapan": "Teknisi instalasi energi di tepi hutan bakau Balikpapan",
	"kabupaten-sragen": "Pembatik dan peneliti fosil Sangiran di Sragen",
	"kabupaten-gresik": "Penenun sarung dan pekerja pelabuhan di Gresik",
	"kabupaten-sleman":
		"Petani salak dan pengemudi jip di dekat Prambanan dan Merapi, Sleman",
	"kabupaten-jember": "Pekerja tembakau di gudang pengering, Jember",
	"kota-cirebon":
		"Pembatik megamendung dan penjual nasi jamblang di Kota Cirebon",
	"kabupaten-demak": "Petani jambu air di dekat Masjid Agung Demak",
	"kota-tasikmalaya": "Perajin payung geulis di Kota Tasikmalaya",
	"kota-sukabumi": "Pembuat mochi di dekat stasiun tua Kota Sukabumi",
	"kabupaten-boyolali": "Peternak sapi perah di lereng Merbabu, Boyolali",
	"kabupaten-subang": "Petani nanas dan patung sisingaan di Subang",
};

/** Gambar kota sendiri, lalu provinsinya, lalu gambar nasional. */
export function getRegionArt({
	slug,
	provinsi,
}: Pick<UmkRegionPage, "slug" | "provinsi">): string {
	const province = provinsi.toLowerCase().replace(/ /g, "-");
	return [slug, province].find((name) => name in REGION_ART) ?? "umk";
}
