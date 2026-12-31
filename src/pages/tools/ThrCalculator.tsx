import { Check, Copy, Printer } from "lucide-react";
import { useMemo, useState } from "react";
import JsonLd from "../../components/JsonLd";
import SEOHead from "../../components/SEOHead";
import { calculateThr, formatIdr, parseIdrInput } from "../../lib/tools/thr";
import {
	RupiahInput,
	ToolForm,
	ToolPage,
	ToolResult,
	ToolWorkspace,
} from "./ToolLayout";

export default function ThrCalculatorPage() {
	const [gajiPokokRaw, setGajiPokokRaw] = useState("6.000.000");
	const [tunjanganRaw, setTunjanganRaw] = useState("0");
	const [masaKerjaRaw, setMasaKerjaRaw] = useState("12");
	const [copied, setCopied] = useState(false);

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
			<JsonLd
				json={JSON.stringify({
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
			/>

			<ToolPage
				path="/id/tools/kalkulator-thr"
				title="Kalkulator THR Online"
				basis="Permenaker No. 6 Tahun 2016"
				art={{
					name: "kalkulator-thr",
					alt: "Staf HR memberikan amplop THR kepada karyawan menjelang Lebaran",
					compact: true,
				}}
				intro="Isi gaji pokok, tunjangan tetap, dan masa kerja. Tunjangan Hari Raya (THR) penuh atau proporsional langsung terhitung."
				promo={{
					title: "Perlu hitung THR untuk puluhan karyawan sekaligus?",
					text: "Di Omniflow HRIS, komponen upah tetap dan masa kerja tersimpan otomatis untuk perhitungan payroll dan slip gaji.",
				}}
			>
				<ToolWorkspace>
					<ToolForm>
						<h2>Data karyawan</h2>
						<div className="tool-fields">
							<div>
								<label htmlFor="gaji-pokok" className="tool-label">
									Gaji pokok per bulan (Rp)
								</label>
								<RupiahInput
									id="gaji-pokok"
									value={gajiPokokRaw}
									onChange={setGajiPokokRaw}
									placeholder="Contoh: 6.000.000"
								/>
							</div>

							<div>
								<label htmlFor="tunjangan-tetap" className="tool-label">
									Tunjangan tetap per bulan (Rp)
								</label>
								<RupiahInput
									id="tunjangan-tetap"
									value={tunjanganRaw}
									onChange={setTunjanganRaw}
									placeholder="Isi 0 jika tidak ada"
								/>
								<p className="tool-hint">
									Uang makan per kehadiran dan lembur tidak dihitung.
								</p>
							</div>

							<div>
								<label htmlFor="masa-kerja" className="tool-label">
									Masa kerja (bulan)
								</label>
								<input
									id="masa-kerja"
									type="number"
									min="0"
									step="1"
									value={masaKerjaRaw}
									onChange={(e) => setMasaKerjaRaw(e.target.value)}
									placeholder="Contoh: 6"
									className="tool-input"
								/>
								<p className="tool-hint">
									Bulan penuh tanpa terputus. 1 tahun = 12 bulan.
								</p>
							</div>
						</div>
					</ToolForm>

					<ToolResult
						title="Estimasi THR"
						peek={
							result.status === "invalid"
								? "Periksa isian"
								: formatIdr(result.thrAmount)
						}
					>
						{result.status === "invalid" ? (
							<div className="tool-note tool-note-error">{result.message}</div>
						) : (
							<>
								<p className="tool-figure" data-testid="thr-result">
									{formatIdr(result.thrAmount)}
								</p>
								<div className="tool-rows">
									<div>
										<span>Upah tetap bulanan</span>
										<span className="font-semibold text-slate-900">
											{formatIdr(result.upahTetap)}
										</span>
									</div>
									<div>
										<span>Status</span>
										<span>
											{result.status === "full"
												? "THR Penuh"
												: result.status === "prorated"
													? "THR Proporsional"
													: "Belum Berhak"}
										</span>
									</div>
									<div>
										<span>Rumus</span>
										<span className="text-right text-sm">{result.formula}</span>
									</div>
								</div>
								<p className="mt-3">{result.message}</p>
								<div className="mt-4 flex flex-wrap gap-2 print:hidden">
									<button
										type="button"
										onClick={handleCopy}
										className="tool-btn"
									>
										{copied ? (
											<>
												<Check className="h-4 w-4 text-emerald-600" />
												Tersalin
											</>
										) : (
											<>
												<Copy className="h-4 w-4" />
												Salin Ringkasan
											</>
										)}
									</button>
									<button
										type="button"
										onClick={() => window.print()}
										className="tool-btn"
									>
										<Printer className="h-4 w-4" />
										Cetak
									</button>
								</div>
							</>
						)}
					</ToolResult>
				</ToolWorkspace>

				<section className="tool-section">
					<h2>Dasar perhitungan THR (Permenaker No. 6 Tahun 2016)</h2>
					<div className="tool-cells md:grid-cols-3">
						<div className="tool-cell">
							<h3>Masa kerja ≥ 12 bulan</h3>
							<p>
								Mendapat THR penuh sebesar <strong>1 bulan upah</strong> (gaji
								pokok ditambah tunjangan tetap).
							</p>
						</div>
						<div className="tool-cell">
							<h3>Masa kerja 1–11 bulan</h3>
							<p>
								Dihitung proporsional:{" "}
								<strong>(masa kerja ÷ 12) × 1 bulan upah</strong>.
							</p>
						</div>
						<div className="tool-cell">
							<h3>Masa kerja &lt; 1 bulan</h3>
							<p>Belum berhak atas THR.</p>
						</div>
					</div>
					<p className="tool-fineprint mt-2">
						Hasil ini estimasi, bukan nasihat hukum atau pajak. Aturan
						perusahaan yang lebih menguntungkan tetap berlaku.
					</p>
				</section>
			</ToolPage>
		</>
	);
}
