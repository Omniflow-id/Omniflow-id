import {
	ArrowLeft,
	Calculator,
	Check,
	Copy,
	Printer,
	ShieldCheck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";
import {
	calculateThr,
	formatIdr,
	parseIdrInput,
} from "../../lib/tools/thr";

export default function ThrCalculatorPage() {
	const [gajiPokokRaw, setGajiPokokRaw] = useState("6.000.000");
	const [tunjanganRaw, setTunjanganRaw] = useState("0");
	const [masaKerjaRaw, setMasaKerjaRaw] = useState("12");
	const [copied, setCopied] = useState(false);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	const result = useMemo(() => {
		const gajiPokok = parseIdrInput(gajiPokokRaw);
		const tunjanganTetap = parseIdrInput(tunjanganRaw);
		const masaKerjaBulan =
			masaKerjaRaw.trim() === "" ? Number.NaN : Number(masaKerjaRaw);

		return calculateThr({ gajiPokok, tunjanganTetap, masaKerjaBulan });
	}, [gajiPokokRaw, tunjanganRaw, masaKerjaRaw]);

	const handleCopy = async () => {
		if (result.status === "invalid") return;
		const summary = [
			"Ringkasan Perhitungan THR (Permenaker No. 6 Tahun 2016)",
			`Upah tetap bulanan: ${formatIdr(result.upahTetap)}`,
			`Masa kerja: ${masaKerjaRaw} bulan`,
			`Rumus: ${result.formula}`,
			`Estimasi THR: ${formatIdr(result.thrAmount)}`,
		].join("\n");
		try {
			await navigator.clipboard.writeText(summary);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 2000);
		} catch {
			setCopied(false);
		}
	};

	return (
		<>
			<SEOHead
				title="Kalkulator THR Online Gratis — Penuh & Proporsional"
				description="Hitung Tunjangan Hari Raya (THR) penuh atau proporsional sesuai Permenaker No. 6 Tahun 2016. Gratis, instan, tanpa login, dan data tetap di perangkat Anda."
				keywords="kalkulator thr, hitung thr proporsional, rumus thr permenaker 6 2016, thr karyawan baru, kalkulator thr online"
				type="website"
			/>
			<script type="application/ld+json">
				{JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Kalkulator THR Online Omniflow",
					url: "https://omniflow.id/id/tools/kalkulator-thr",
					inLanguage: "id",
					description:
						"Kalkulator THR penuh dan proporsional berbasis browser sesuai Permenaker No. 6 Tahun 2016.",
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: {
						"@type": "Offer",
						price: "0",
						priceCurrency: "IDR",
					},
				}).replace(/</g, "\\u003c")}
			</script>

			<div className="min-h-screen bg-slate-50 pt-28 pb-20 lg:pt-36">
				<div className="container-enterprise">
					<Link
						to="/id/tools"
						className="print:hidden inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
					>
						<ArrowLeft className="h-4 w-4" />
						Kembali ke Alat HR Gratis
					</Link>

					<div className="mt-6 max-w-3xl">
						<span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3.5 py-1 text-xs font-semibold text-blue-700">
							<Calculator className="h-3.5 w-3.5" />
							Permenaker No. 6 Tahun 2016
						</span>
						<h1 className="mt-4 text-slate-900">Kalkulator THR Online</h1>
						<p className="mt-4 text-lg text-slate-600">
							Hitung estimasi Tunjangan Hari Raya (THR) keagamaan penuh maupun
							proporsional berdasarkan gaji pokok, tunjangan tetap, dan masa
							kerja karyawan.
						</p>
					</div>

					<div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
						<div className="card-feature lg:col-span-7">
							<h2 className="text-xl font-bold text-slate-900">
								Masukkan Data Karyawan
							</h2>
							<div className="mt-6 space-y-5">
								<div>
									<label
										htmlFor="gaji-pokok"
										className="block text-sm font-semibold text-slate-700"
									>
										Gaji Pokok per Bulan (Rp)
									</label>
									<input
										id="gaji-pokok"
										type="text"
										inputMode="numeric"
										value={gajiPokokRaw}
										onChange={(e) => setGajiPokokRaw(e.target.value)}
										placeholder="Contoh: 6.000.000"
										className="form-input mt-2"
									/>
								</div>

								<div>
									<label
										htmlFor="tunjangan-tetap"
										className="block text-sm font-semibold text-slate-700"
									>
										Tunjangan Tetap per Bulan (Rp)
									</label>
									<input
										id="tunjangan-tetap"
										type="text"
										inputMode="numeric"
										value={tunjanganRaw}
										onChange={(e) => setTunjanganRaw(e.target.value)}
										placeholder="Contoh: 500.000 (isi 0 jika tidak ada)"
										className="form-input mt-2"
									/>
									<p className="mt-1.5 text-xs text-slate-500">
										Tunjangan tidak tetap (seperti uang makan berbasis kehadiran
										atau lembur) tidak dihitung dalam upah dasar THR.
									</p>
								</div>

								<div>
									<label
										htmlFor="masa-kerja"
										className="block text-sm font-semibold text-slate-700"
									>
										Masa Kerja Terus-Menerus (Bulan Penuh)
									</label>
									<input
										id="masa-kerja"
										type="number"
										min="0"
										step="1"
										value={masaKerjaRaw}
										onChange={(e) => setMasaKerjaRaw(e.target.value)}
										placeholder="Contoh: 6"
										className="form-input mt-2"
									/>
								</div>
							</div>

							<p className="mt-6 flex items-center gap-2 text-xs text-slate-500">
								<ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
								Seluruh perhitungan dilakukan di browser Anda. Tidak ada data yang
								disimpan atau dikirim ke server.
							</p>
						</div>

						<div className="lg:col-span-5">
							<div className="rounded-2xl border border-blue-200 bg-white p-8 shadow-lg">
								<p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
									Estimasi THR Keagamaan
								</p>

								{result.status === "invalid" ? (
									<div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
										{result.message}
									</div>
								) : (
									<>
										<p
											className="mt-3 text-4xl font-bold tracking-tight text-slate-900"
											data-testid="thr-result"
										>
											{formatIdr(result.thrAmount)}
										</p>
										<div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
											<div className="flex items-center justify-between gap-4">
												<span className="text-slate-500">
													Upah tetap bulanan
												</span>
												<span className="font-semibold text-slate-900">
													{formatIdr(result.upahTetap)}
												</span>
											</div>
											<div className="flex items-center justify-between gap-4">
												<span className="text-slate-500">Status</span>
												<span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
													{result.status === "full"
														? "THR Penuh"
														: result.status === "prorated"
															? "THR Proporsional"
															: "Belum Berhak"}
												</span>
											</div>
											<div className="flex items-center justify-between gap-4">
												<span className="text-slate-500">Rumus</span>
												<span className="text-right font-mono text-xs text-slate-700">
													{result.formula}
												</span>
											</div>
										</div>
										<p className="mt-5 text-sm text-slate-600">
											{result.message}
										</p>
										<div className="print:hidden mt-6 flex flex-wrap gap-3">
											<button
												type="button"
												onClick={handleCopy}
												className="btn-secondary !px-5 !py-2.5 text-sm"
											>
												{copied ? (
													<>
														<Check className="mr-2 h-4 w-4 text-emerald-600" />
														Tersalin
													</>
												) : (
													<>
														<Copy className="mr-2 h-4 w-4" />
														Salin Ringkasan
													</>
												)}
											</button>
											<button
												type="button"
												onClick={() => window.print()}
												className="btn-secondary !px-5 !py-2.5 text-sm"
											>
												<Printer className="mr-2 h-4 w-4" />
												Cetak
											</button>
										</div>
									</>
								)}
							</div>

							<div className="print:hidden mt-6 rounded-2xl border border-slate-200 bg-white p-6">
								<h2 className="text-base font-bold text-slate-900">
									Perlu hitung THR untuk puluhan karyawan sekaligus?
								</h2>
								<p className="mt-2 text-sm text-slate-600">
									Di Omniflow HRIS, komponen upah tetap dan masa kerja tersimpan
									otomatis untuk perhitungan payroll dan slip gaji.
								</p>
								<Link
									to="/id/modules/hris"
									className="mt-4 inline-flex text-sm font-semibold text-blue-700 hover:underline"
								>
									Pelajari Omniflow HRIS →
								</Link>
							</div>
						</div>
					</div>

					<section className="mt-14 rounded-2xl border border-slate-200 bg-white p-8">
						<h2 className="text-2xl font-bold text-slate-900">
							Dasar Perhitungan THR (Permenaker No. 6 Tahun 2016)
						</h2>
						<div className="mt-4 grid grid-cols-1 gap-6 text-sm text-slate-600 md:grid-cols-3">
							<div className="rounded-xl bg-slate-50 p-5">
								<h3 className="text-base font-semibold text-slate-900">
									Masa kerja ≥ 12 bulan
								</h3>
								<p className="mt-2">
									Mendapat THR penuh sebesar <strong>1 bulan upah</strong> (gaji
									pokok ditambah tunjangan tetap).
								</p>
							</div>
							<div className="rounded-xl bg-slate-50 p-5">
								<h3 className="text-base font-semibold text-slate-900">
									Masa kerja 1–11 bulan
								</h3>
								<p className="mt-2">
									Dihitung proporsional:{" "}
									<strong>(masa kerja ÷ 12) × 1 bulan upah</strong>.
								</p>
							</div>
							<div className="rounded-xl bg-slate-50 p-5">
								<h3 className="text-base font-semibold text-slate-900">
									Masa kerja &lt; 1 bulan
								</h3>
								<p className="mt-2">
									Belum memenuhi syarat minimum penerima THR keagamaan menurut
									regulasi.
								</p>
							</div>
						</div>
						<p className="mt-6 text-xs text-slate-500">
							Disclaimer: Kalkulator ini memberikan estimasi informasional dan
							bukan nasihat hukum atau pajak. Ketentuan perjanjian kerja atau
							peraturan perusahaan yang lebih menguntungkan tetap berlaku.
						</p>
					</section>
				</div>
			</div>
		</>
	);
}
