import { ArrowRight, Calculator, FileText, ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";

const TOOLS = [
	{
		slug: "/id/tools/kalkulator-thr",
		title: "Kalkulator THR",
		description:
			"Hitung Tunjangan Hari Raya penuh maupun proporsional sesuai Permenaker No. 6 Tahun 2016 lengkap dengan rincian rumus.",
		badge: "Gratis · Tanpa Login",
		icon: Calculator,
	},
	{
		slug: "/id/tools/slip-gaji-online",
		title: "Slip Gaji Online",
		description:
			"Buat dan cetak slip gaji karyawan ke PDF secara instan. Tambah komponen pendapatan dan potongan sesuai kebutuhan perusahaan.",
		badge: "Gratis · Siap Cetak PDF",
		icon: FileText,
	},
];

export default function ToolsHubPage() {
	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	return (
		<>
			<SEOHead
				title="Alat HR Gratis — Kalkulator THR & Slip Gaji Online"
				description="Kumpulan alat HR gratis dari Omniflow untuk pemilik bisnis, UMKM, dan tim HR Indonesia. Hitung THR proporsional dan buat slip gaji online langsung di browser tanpa login."
				keywords="alat hr gratis, kalkulator thr online, slip gaji online gratis, generator slip gaji, tool payroll indonesia"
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
								Alat HR Gratis untuk Bisnis Indonesia
							</h1>
							<p className="mt-5 text-lg text-slate-600">
								Hitung THR sesuai regulasi ketenagakerjaan dan susun slip gaji
								rapi dalam hitungan detik. Gratis, tanpa daftar, dan privasi
								data karyawan tetap di perangkat Anda.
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
										<h2 className="mt-6 text-2xl font-bold text-slate-900">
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
									Butuh payroll, absensi, dan cuti yang otomatis?
								</h2>
								<p className="mt-2 max-w-2xl text-slate-600">
									Omniflow HRIS menyatukan data karyawan, kehadiran, lembur, dan
									penggajian dalam satu platform untuk tim yang terus
									berkembang.
								</p>
							</div>
							<div className="mt-6 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
								<Link to="/id/modules/hris" className="btn-primary">
									Lihat Omniflow HRIS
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
