export interface PriceComparison {
	slug: string;
	product: string;
	keyword: string;
	metaTitle: string;
	description: string;
	h1: string;
	intro: string;
	sources: { label: string; url: string }[];
	priceTitle: string;
	priceNote: string;
	prices: { item: string; price: string; note: string }[];
	example?: { title: string; rows: [string, number][]; note: string };
	compare: { aspect: string; competitor: string; omniflow: string }[];
	fit: { competitor: string; omniflow: string };
	modules: { slug: string; label: string; text: string }[];
	whatsapp: { label: string; message: string };
}

/** Semua angka dibaca dari situs resmi pada tanggal ini. Perbarui bersama isinya. */
export const PRICE_CHECKED_AT = "28 Desember 2026";

const OMNIFLOW_PRICE =
	"Implementasi mulai dari Rp5.000.000 per modul, untuk satu lingkungan, 14 hari kerja. Lisensi atau langganan dihitung terpisah dan belum termasuk di angka ini.";

export const PRICE_COMPARISONS: PriceComparison[] = [
	{
		slug: "harga-accurate-online",
		product: "Accurate Online",
		keyword: "harga accurate online, biaya accurate online, accurate online",
		metaTitle: "Harga Accurate Online dan Biaya Add-On per Bulan",
		description:
			"Harga Accurate Online Rp333.000 per bulan untuk 1 pengguna, dicek 28 Desember 2026. Lihat biaya add-on, contoh hitungan, dan bedanya dengan Omniflow.",
		h1: "Harga Accurate Online dibandingkan Omniflow",
		intro:
			"Paket dasar Accurate Online Rp333.000 per bulan, termasuk PPN 11%, untuk 1 data usaha dan 1 pengguna. Cabang, kasir, dan pengguna tambahan dibayar terpisah.",
		sources: [
			{ label: "Halaman harga Accurate", url: "https://accurate.id/harga/" },
		],
		priceTitle: "Daftar harga Accurate Online",
		priceNote:
			"Accurate menagih per bulan dan menyediakan masa coba gratis 30 hari.",
		prices: [
			{
				item: "Paket dasar",
				price: "Rp333.000",
				note: "1 data usaha, 1 pengguna",
			},
			{
				item: "Pengguna Back Office",
				price: "Rp22.200",
				note: "Akun tambahan",
			},
			{
				item: "Multi Branch",
				price: "Rp99.900",
				note: "Dikenakan untuk setiap cabang tambahan",
			},
			{
				item: "Cost & Profit Center",
				price: "Rp111.000",
				note: "Laporan per kelompok biaya",
			},
			{ item: "Accurate POS", price: "Rp222.000", note: "Transaksi kasir" },
			{
				item: "Accurate Manufaktur",
				price: "Rp2,22 juta",
				note: "Proses produksi",
			},
		],
		example: {
			title: "Contoh: 3 pengguna, 1 cabang tambahan, dan kasir",
			rows: [
				["Paket dasar", 333_000],
				["2 pengguna tambahan", 44_400],
				["1 cabang tambahan", 99_900],
				["Accurate POS", 222_000],
			],
			note: "Hitungan ini menganggap tarif pengguna berlaku per akun dan kasir dipakai di satu lokasi. Pastikan jumlah akhirnya ke Accurate.",
		},
		compare: [
			{
				aspect: "Harga",
				competitor: "Tertulis di situs, mulai Rp333.000 per bulan",
				omniflow: OMNIFLOW_PRICE,
			},
			{
				aspect: "Cara menambah fungsi",
				competitor: "Add-on di atas paket dasar akuntansi",
				omniflow: "Modul terpisah yang bisa dipilih sesuai pekerjaan tim",
			},
			{
				aspect: "Kasir",
				competitor: "Add-on Accurate POS",
				omniflow: "Modul PoS",
			},
			{
				aspect: "Data karyawan dan cuti",
				competitor: "Tidak ada di daftar add-on halaman harga",
				omniflow: "Modul HRIS",
			},
			{
				aspect: "Coba sendiri",
				competitor: "Gratis 30 hari",
				omniflow: "Lewat demo dengan tim Omniflow",
			},
		],
		fit: {
			competitor:
				"Anda butuh pembukuan dulu, ingin tahu biaya bulanannya hari ini, dan ingin mencoba sendiri tanpa bertemu sales.",
			omniflow:
				"Pembukuan perlu berjalan bersama stok, kasir, penjualan, atau data karyawan, dan Anda ingin membahas modulnya dalam satu penawaran.",
		},
		modules: [
			{
				slug: "accounting",
				label: "Accounting",
				text: "Buku besar, transaksi, dan laporan keuangan.",
			},
			{ slug: "pos", label: "PoS", text: "Transaksi kasir." },
			{
				slug: "inventory",
				label: "Inventory",
				text: "Stok di beberapa lokasi.",
			},
			{
				slug: "analytics",
				label: "Analytics",
				text: "Mencocokkan e-statement PDF BCA dari KlikBisnis dengan catatan pembayaran.",
			},
		],
		whatsapp: {
			label: "Minta Penawaran Accounting via WhatsApp",
			message:
				"Halo Omniflow, saya sedang membandingkan harga Accurate Online dan ingin penawaran untuk Omniflow Accounting.",
		},
	},
	{
		slug: "harga-mekari-talenta",
		product: "Mekari Talenta",
		keyword: "harga mekari talenta, biaya talenta, paket mekari talenta",
		metaTitle: "Harga Mekari Talenta: Paket dan Cara Mendapatkannya",
		description:
			"Mekari Talenta tidak menulis harga di situsnya. Lihat isi paket Essential, Plus, dan Talenta 360, lalu bandingkan penawarannya dengan Omniflow HRIS.",
		h1: "Harga Mekari Talenta dibandingkan Omniflow HRIS",
		intro:
			"Mekari Talenta tidak mencantumkan angka harga. Semua paketnya ditulis “harga menyesuaikan kebutuhan tim Anda”, jadi biayanya baru diketahui setelah menghubungi sales.",
		sources: [
			{
				label: "Halaman harga Mekari Talenta",
				url: "https://www.talenta.co/harga/",
			},
			{ label: "Halaman harga Mekari", url: "https://mekari.com/harga/" },
		],
		priceTitle: "Paket Mekari Talenta",
		priceNote:
			"Recruitment dan Talent Development dijual sebagai solusi modular di luar tiga paket utama.",
		prices: [
			{
				item: "Essential",
				price: "Hubungi sales",
				note: "Absensi dan shift, payroll, layanan mandiri karyawan",
			},
			{
				item: "Plus",
				price: "Hubungi sales",
				note: "Beberapa unit bisnis, eBupot, perencanaan tenaga kerja",
			},
			{
				item: "Talenta 360",
				price: "Hubungi sales",
				note: "Manajemen kinerja, rekrutmen, validasi wajah dengan AI",
			},
			{
				item: "Recruitment",
				price: "Hubungi sales",
				note: "ATS dan integrasi portal lowongan",
			},
			{
				item: "Talent Development",
				price: "Hubungi sales",
				note: "KPI, OKR, penilaian kinerja, LMS",
			},
		],
		compare: [
			{
				aspect: "Harga",
				competitor: "Tidak dicantumkan, lewat sales",
				omniflow: OMNIFLOW_PRICE,
			},
			{
				aspect: "Susunan produk",
				competitor: "Tiga paket utama dan dua solusi modular",
				omniflow: "Modul HRIS, dengan modul bisnis lain bila diperlukan",
			},
			{
				aspect: "Rekrutmen",
				competitor: "Unggulan Talenta 360, atau solusi modular Recruitment",
				omniflow: "Bagian dari modul HRIS",
			},
			{
				aspect: "Pelatihan karyawan",
				competitor: "LMS di solusi Talent Development",
				omniflow: "Modul LMS",
			},
			{
				aspect: "Pembukuan",
				competitor: "Produk Mekari lain, Mekari Jurnal",
				omniflow: "Modul Accounting",
			},
		],
		fit: {
			competitor:
				"Anda mencari software khusus HR dengan paket yang sudah disusun, termasuk eBupot dan perencanaan tenaga kerja.",
			omniflow:
				"Data karyawan perlu berada bersama pembukuan, kasir, atau stok, dan Anda ingin memulai dari modul HRIS dulu.",
		},
		modules: [
			{
				slug: "hris",
				label: "HRIS",
				text: "Rekrutmen, dokumen karyawan, cuti, dan kehadiran.",
			},
			{ slug: "lms", label: "LMS", text: "Kuis dan pelatihan karyawan." },
			{
				slug: "accounting",
				label: "Accounting",
				text: "Buku besar dan laporan keuangan.",
			},
		],
		whatsapp: {
			label: "Minta Penawaran HRIS via WhatsApp",
			message:
				"Halo Omniflow, saya sedang membandingkan harga Mekari Talenta dan ingin penawaran untuk Omniflow HRIS.",
		},
	},
];
