import {
	ArrowRight,
	Calculator,
	FileText,
	Landmark,
	Receipt,
	ShieldCheck,
} from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";

const TOOLS = [
	{
		slug: "/id/tools/kalkulator-thr",
		category: "HR & Payroll",
		title: "Kalkulator THR",
		description:
			"Hitung Tunjangan Hari Raya penuh maupun proporsional sesuai Permenaker No. 6 Tahun 2016 lengkap dengan rincian rumus.",
		badge: "Gratis · Tanpa Login",
		icon: Calculator,
	},
	{
		slug: "/id/tools/slip-gaji-online",
		category: "HR & Payroll",
		title: "Slip Gaji Online",
		description:
			"Buat dan cetak slip gaji karyawan ke PDF secara instan. Tambah komponen pendapatan dan potongan sesuai kebutuhan perusahaan.",
		badge: "Gratis · Siap Cetak PDF",
		icon: FileText,
	},
	{
		slug: "/id/tools/kalkulator-pph-21",
		category: "HR & Payroll",
		title: "Kalkulator PPh 21",
		description:
			"Hitung PPh 21 karyawan tetap dengan tarif TER PP 58/2023, termasuk potongan Desember dan lebih potong sesuai PMK 168/2023.",
		badge: "Gratis · TER 2026",
		icon: Receipt,
	},
	{
		slug: "/id/tools/surat-keterangan-kerja",
		category: "HR & Payroll",
		title: "Surat Keterangan Kerja",
		description:
			"Buat surat keterangan kerja untuk karyawan aktif atau paklaring untuk karyawan yang sudah berhenti, lalu cetak atau simpan sebagai PDF di browser.",
		badge: "Gratis · Siap Cetak PDF",
		icon: FileText,
	},
	{
		slug: "/id/tools/surat-pengunduran-diri",
		category: "HR & Payroll",
		title: "Surat Pengunduran Diri",
		description:
			"Buat surat resign dengan contoh dan pratinjau langsung, lalu cetak atau simpan sebagai PDF di browser.",
		badge: "Gratis · Siap Cetak PDF",
		icon: FileText,
	},
	{
		slug: "/id/tools/umk",
		category: "HR & Payroll",
		title: "UMK & UMP 2027",
		description:
			"Daftar UMP 2027 38 provinsi dan UMK 2027 wilayah prioritas, lengkap dengan nomor SK, tautan sumber, status verifikasi, dan tanggal data.",
		badge: "Gratis · Cek Upah Minimum",
		icon: Landmark,
	},
	{
		slug: "/id/tools/kalkulator-kompensasi-pkwt",
		category: "HR & Payroll",
		title: "Kalkulator Kompensasi PKWT",
		description:
			"Hitung uang kompensasi karyawan kontrak per periode PKWT dan cek batas 2 tahun plus 2 kali perpanjangan menurut UU 27/2026.",
		badge: "Gratis · UU 27/2026",
		icon: Calculator,
	},
	{
		slug: "/id/tools/surat-perpanjangan-kontrak",
		category: "HR & Payroll",
		title: "Surat Perpanjangan Kontrak Kerja",
		description:
			"Buat surat pemberitahuan perpanjangan PKWT atau kontrak tidak diperpanjang, dengan cek batas pemberitahuan 7 hari.",
		badge: "Gratis · UU 27/2026",
		icon: FileText,
	},
	{
		slug: "/id/tools/kalkulator-lembur",
		category: "HR & Payroll",
		title: "Kalkulator Lembur",
		description:
			"Hitung upah lembur per jam di hari kerja, hari istirahat, dan hari libur resmi untuk 5 atau 6 hari kerja.",
		badge: "Gratis · UU 27/2026",
		icon: Calculator,
	},
	{
		slug: "/id/tools/kalkulator-cuti",
		category: "HR & Payroll",
		title: "Kalkulator Cuti Karyawan",
		description:
			"Cek hak dan sisa cuti tahunan, jadwal istirahat panjang, akhir cuti melahirkan, dan uang pengganti cuti.",
		badge: "Gratis · UU 27/2026",
		icon: FileText,
	},
	{
		slug: "/id/tools/kalkulator-pesangon",
		category: "HR & Payroll",
		title: "Kalkulator Pesangon",
		description:
			"Hitung pesangon, penghargaan masa kerja, uang penggantian hak, dan uang pisah sesuai alasan PHK.",
		badge: "Gratis · UU 27/2026",
		icon: Calculator,
	},
];

export default function ToolsHubPage() {
	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	return (
		<>
			<SEOHead
				title="Tools Gratis Omniflow: Kalkulator dan Alat Bisnis Online"
				description="Kumpulan tools gratis dari Omniflow untuk membantu operasional bisnis, UMKM, dan tim kerja Indonesia. Langsung pakai di browser tanpa login dan tanpa menyimpan data di server."
				keywords="tools bisnis gratis, alat bisnis online, kalkulator bisnis gratis, kalkulator thr online, slip gaji online gratis, kalkulator pph 21, kalkulator kompensasi pkwt, surat keterangan kerja, paklaring, umk 2027, umr 2027"
				type="website"
			/>

			<div className="min-h-screen bg-white">
				<section className="section-hero">
					<div className="container-enterprise">
						<div className="mx-auto max-w-3xl text-center">
							<span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 text-sm font-semibold text-blue-700">
								<ShieldCheck className="h-4 w-4" />
								100% di browser · Data tidak dikirim ke server
							</span>
							<h1 className="mt-6 text-slate-900">
								Tools Gratis untuk Operasional Bisnis
							</h1>
							<p className="mt-5 text-lg text-slate-600">
								Kumpulan kalkulator dan alat bantu praktis dari Omniflow untuk
								mempermudah pekerjaan harian tim Anda, mulai dari HR &amp;
								payroll hingga penjualan dan operasional. Gratis, tanpa daftar,
								dan privasi data tetap di perangkat Anda.
							</p>
						</div>
					</div>
				</section>

				<section className="section-enterprise">
					<div className="container-enterprise">
						<div className="grid grid-cols-1 gap-8 md:grid-cols-2">
							{TOOLS.map((tool) => {
								const Icon = tool.icon;
								return (
									<Link
										key={tool.slug}
										to={tool.slug}
										className="card-feature group flex flex-col"
									>
										<div className="flex items-center justify-between gap-4">
											<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-600 group-hover:text-white">
												<Icon className="h-6 w-6" />
											</div>
											<span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
												{tool.badge}
											</span>
										</div>
										<p className="mt-6 text-xs font-semibold uppercase tracking-wide text-blue-700">
											{tool.category}
										</p>
										<h2 className="mt-1 text-2xl font-bold text-slate-900">
											{tool.title}
										</h2>
										<p className="mt-3 flex-1 text-slate-600">
											{tool.description}
										</p>
										<span className="mt-6 inline-flex items-center gap-2 font-semibold text-blue-700">
											Buka alat
											<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
										</span>
									</Link>
								);
							})}
						</div>

						<div className="mt-16 rounded-2xl border border-blue-100 bg-blue-50 p-8 md:flex md:items-center md:justify-between md:gap-8">
							<div>
								<h2 className="text-2xl font-bold text-slate-900">
									Butuh sistem bisnis yang terhubung otomatis?
								</h2>
								<p className="mt-2 max-w-2xl text-slate-600">
									Jelajahi modul Omniflow untuk menyatukan CRM, HRIS, asesmen
									karyawan, dan operasional perusahaan dalam satu platform
									terintegrasi.
								</p>
							</div>
							<div className="mt-6 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
								<Link to="/id/modules" className="btn-primary">
									Jelajahi Modul
								</Link>
								<Link to="/id/contact" className="btn-secondary">
									Jadwalkan Demo
								</Link>
							</div>
						</div>
					</div>
				</section>
			</div>
		</>
	);
}
