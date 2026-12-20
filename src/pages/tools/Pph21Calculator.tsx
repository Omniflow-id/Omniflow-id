import { ArrowLeft, Plus, Receipt, ShieldCheck, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";
import {
	calculateAnnual,
	calculateMonthlyTer,
	formatTerRate,
	PTKP_STATUSES,
	type PtkpStatus,
	ptkpAmount,
} from "../../lib/tools/pph21";
import { formatIdr, parseIdrInput } from "../../lib/tools/thr";

const MONTHS = [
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

const STATUS_LABELS: Record<PtkpStatus, string> = {
	"TK/0": "TK/0 · Tidak kawin, tanpa tanggungan",
	"TK/1": "TK/1 · Tidak kawin, 1 tanggungan",
	"TK/2": "TK/2 · Tidak kawin, 2 tanggungan",
	"TK/3": "TK/3 · Tidak kawin, 3 tanggungan",
	"K/0": "K/0 · Kawin, tanpa tanggungan",
	"K/1": "K/1 · Kawin, 1 tanggungan",
	"K/2": "K/2 · Kawin, 2 tanggungan",
	"K/3": "K/3 · Kawin, 3 tanggungan",
};

type Mode = "monthly" | "annual";

interface IrregularItem {
	id: string;
	month: number;
	amountRaw: string;
}

function MoneyInput({
	id,
	label,
	value,
	onChange,
	hint,
}: {
	id: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	hint?: string;
}) {
	return (
		<div>
			<label htmlFor={id} className="block text-sm font-semibold text-slate-700">
				{label}
			</label>
			<input
				id={id}
				type="text"
				inputMode="numeric"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder="0"
				className="form-input mt-2"
			/>
			{hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
		</div>
	);
}

function Row({
	label,
	value,
	strong = false,
}: {
	label: string;
	value: string;
	strong?: boolean;
}) {
	return (
		<div className="flex items-center justify-between gap-4">
			<span className="text-slate-500">{label}</span>
			<span
				className={`text-right ${strong ? "font-bold text-slate-900" : "font-semibold text-slate-900"}`}
			>
				{value}
			</span>
		</div>
	);
}

export default function Pph21CalculatorPage() {
	const [mode, setMode] = useState<Mode>("monthly");
	const [status, setStatus] = useState<PtkpStatus>("TK/0");

	const [gajiRaw, setGajiRaw] = useState("10.000.000");
	const [tunjanganRaw, setTunjanganRaw] = useState("0");
	const [tidakTeraturRaw, setTidakTeraturRaw] = useState("0");
	const [premiRaw, setPremiRaw] = useState("0");

	const [startMonth, setStartMonth] = useState(1);
	const [endMonth, setEndMonth] = useState(12);
	const [pensiunRaw, setPensiunRaw] = useState("0");
	const [zakatRaw, setZakatRaw] = useState("0");
	const [irregular, setIrregular] = useState<IrregularItem[]>([]);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	const monthlyBase = useMemo(() => {
		const parts = [gajiRaw, tunjanganRaw, premiRaw].map(parseIdrInput);
		return parts.some((v) => !Number.isFinite(v))
			? Number.NaN
			: parts.reduce((a, b) => a + b, 0);
	}, [gajiRaw, tunjanganRaw, premiRaw]);

	const monthly = useMemo(() => {
		const extra = parseIdrInput(tidakTeraturRaw);
		const bruto =
			Number.isFinite(monthlyBase) && Number.isFinite(extra)
				? monthlyBase + extra
				: Number.NaN;
		return calculateMonthlyTer(status, bruto);
	}, [status, monthlyBase, tidakTeraturRaw]);

	const annual = useMemo(() => {
		const months = endMonth - startMonth + 1;
		if (months < 1) return null;
		const monthlyBruto = Array.from({ length: months }, () => monthlyBase);
		for (const item of irregular) {
			const offset = item.month - startMonth;
			if (offset < 0 || offset >= months) continue;
			monthlyBruto[offset] += parseIdrInput(item.amountRaw);
		}
		return calculateAnnual({
			status,
			monthlyBruto,
			pensionContribution: parseIdrInput(pensiunRaw) * months,
			zakat: parseIdrInput(zakatRaw) * months,
		});
	}, [
		status,
		monthlyBase,
		startMonth,
		endMonth,
		irregular,
		pensiunRaw,
		zakatRaw,
	]);

	const outOfRangeItems = irregular.filter(
		(item) => item.month < startMonth || item.month > endMonth
	);

	const addIrregular = () =>
		setIrregular((items) => [
			...items,
			{ id: crypto.randomUUID(), month: endMonth, amountRaw: "" },
		]);

	const updateIrregular = (id: string, patch: Partial<IrregularItem>) =>
		setIrregular((items) =>
			items.map((item) => (item.id === id ? { ...item, ...patch } : item))
		);

	const tabClass = (active: boolean) =>
		`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
			active ? "bg-white text-blue-700 shadow" : "text-slate-600 hover:text-slate-900"
		}`;

	return (
		<>
			<SEOHead
				title="Kalkulator PPh 21 TER 2026 Online Gratis"
				description="Hitung PPh 21 karyawan tetap dengan tarif efektif rata-rata (TER) PP 58/2023 dan perhitungan Desember sesuai PMK 168/2023. Gratis, tanpa login."
				keywords="kalkulator pph 21, hitung pph 21, kalkulator pph 21 ter, tarif ter pph 21, pph 21 desember, pmk 168 2023"
				type="website"
			/>
			<script type="application/ld+json">
				{JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Kalkulator PPh 21 Omniflow",
					url: "https://omniflow.id/id/tools/kalkulator-pph-21",
					inLanguage: "id",
					description:
						"Kalkulator PPh 21 karyawan tetap berbasis browser dengan tarif efektif rata-rata PP 58/2023 dan perhitungan masa pajak terakhir PMK 168/2023.",
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
				}).replace(/</g, "\\u003c")}
			</script>

			<div className="min-h-screen bg-slate-50 pt-28 pb-20 lg:pt-36">
				<div className="container-enterprise">
					<Link
						to="/id/tools"
						className="print:hidden inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
					>
						<ArrowLeft className="h-4 w-4" />
						Kembali ke Tools Gratis
					</Link>

					<div className="mt-6 max-w-3xl">
						<span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3.5 py-1 text-xs font-semibold text-blue-700">
							<Receipt className="h-3.5 w-3.5" />
							PP 58/2023 · PMK 168/2023
						</span>
						<h1 className="mt-4 text-slate-900">Kalkulator PPh 21</h1>
						<p className="mt-4 text-lg text-slate-600">
							Hitung potongan PPh 21 karyawan tetap per bulan dengan tarif
							efektif rata-rata (TER), atau hitung setahun penuh termasuk
							potongan Desember.
						</p>
					</div>

					<div className="print:hidden mt-8 flex max-w-md gap-1 rounded-xl bg-slate-200/70 p-1">
						<button
							type="button"
							className={tabClass(mode === "monthly")}
							onClick={() => setMode("monthly")}
							aria-pressed={mode === "monthly"}
						>
							Per bulan (Jan–Nov)
						</button>
						<button
							type="button"
							className={tabClass(mode === "annual")}
							onClick={() => setMode("annual")}
							aria-pressed={mode === "annual"}
						>
							Setahun &amp; Desember
						</button>
					</div>

					<div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
						<div className="card-feature lg:col-span-7">
							<div className="space-y-5">
								<div>
									<label
										htmlFor="status-ptkp"
										className="block text-sm font-semibold text-slate-700"
									>
										Status PTKP awal tahun
									</label>
									<select
										id="status-ptkp"
										value={status}
										onChange={(e) => setStatus(e.target.value as PtkpStatus)}
										className="form-input mt-2"
									>
										{PTKP_STATUSES.map((s) => (
											<option key={s} value={s}>
												{STATUS_LABELS[s]}
											</option>
										))}
									</select>
									<p className="mt-1.5 text-xs text-slate-500">
										Karyawati kawin memakai TK/0, kecuali ada surat keterangan
										suami tidak berpenghasilan.
									</p>
								</div>

								<MoneyInput
									id="gaji"
									label="Gaji pokok per bulan (Rp)"
									value={gajiRaw}
									onChange={setGajiRaw}
								/>
								<MoneyInput
									id="tunjangan"
									label="Tunjangan tetap per bulan (Rp)"
									value={tunjanganRaw}
									onChange={setTunjanganRaw}
								/>
								<MoneyInput
									id="premi"
									label="Premi BPJS/asuransi dibayar perusahaan per bulan (Rp)"
									value={premiRaw}
									onChange={setPremiRaw}
									hint="JKK, JKM, BPJS Kesehatan bagian perusahaan, dan premi asuransi lain yang dibayar perusahaan ikut dihitung sebagai penghasilan bruto."
								/>

								{mode === "monthly" ? (
									<MoneyInput
										id="tidak-teratur"
										label="Penghasilan tidak teratur bulan ini (Rp)"
										value={tidakTeraturRaw}
										onChange={setTidakTeraturRaw}
										hint="Bonus, THR, atau lembur yang dibayar bulan ini. Digabung ke bruto bulan tersebut."
									/>
								) : (
									<>
										<div className="grid grid-cols-2 gap-4">
											<div>
												<label
													htmlFor="bulan-mulai"
													className="block text-sm font-semibold text-slate-700"
												>
													Mulai bekerja
												</label>
												<select
													id="bulan-mulai"
													value={startMonth}
													onChange={(e) => setStartMonth(Number(e.target.value))}
													className="form-input mt-2"
												>
													{MONTHS.map((m, i) => (
														<option key={m} value={i + 1}>
															{m}
														</option>
													))}
												</select>
											</div>
											<div>
												<label
													htmlFor="bulan-akhir"
													className="block text-sm font-semibold text-slate-700"
												>
													Bulan terakhir
												</label>
												<select
													id="bulan-akhir"
													value={endMonth}
													onChange={(e) => setEndMonth(Number(e.target.value))}
													className="form-input mt-2"
												>
													{MONTHS.map((m, i) => (
														<option key={m} value={i + 1}>
															{m}
														</option>
													))}
												</select>
											</div>
										</div>
										<MoneyInput
											id="pensiun"
											label="Iuran JHT/JP/pensiun dibayar karyawan per bulan (Rp)"
											value={pensiunRaw}
											onChange={setPensiunRaw}
											hint="Mengurangi penghasilan neto di perhitungan bulan terakhir."
										/>
										<MoneyInput
											id="zakat"
											label="Zakat lewat perusahaan per bulan (Rp)"
											value={zakatRaw}
											onChange={setZakatRaw}
										/>

										<div>
											<p className="text-sm font-semibold text-slate-700">
												Penghasilan tidak teratur
											</p>
											<p className="mt-1 text-xs text-slate-500">
												Bonus, THR, atau lembur beserta bulan dibayarnya.
											</p>
											<div className="mt-3 space-y-3">
												{irregular.map((item) => (
													<div key={item.id} className="flex items-center gap-3">
														<select
															aria-label="Bulan dibayar"
															value={item.month}
															onChange={(e) =>
																updateIrregular(item.id, {
																	month: Number(e.target.value),
																})
															}
															className="form-input w-40 shrink-0"
														>
															{MONTHS.map((m, i) => (
																<option key={m} value={i + 1}>
																	{m}
																</option>
															))}
														</select>
														<input
															type="text"
															inputMode="numeric"
															aria-label="Nominal"
															value={item.amountRaw}
															onChange={(e) =>
																updateIrregular(item.id, {
																	amountRaw: e.target.value,
																})
															}
															placeholder="Nominal"
															className="form-input min-w-0 flex-1"
														/>
														<button
															type="button"
															aria-label="Hapus baris"
															onClick={() =>
																setIrregular((items) =>
																	items.filter((x) => x.id !== item.id)
																)
															}
															className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
														>
															<Trash2 className="h-4 w-4" />
														</button>
													</div>
												))}
											</div>
											<button
												type="button"
												onClick={addIrregular}
												className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
											>
												<Plus className="h-4 w-4" />
												Tambah penghasilan tidak teratur
											</button>
											{outOfRangeItems.length > 0 && (
												<p className="mt-2 text-xs text-amber-700">
													{outOfRangeItems.length} baris di luar masa kerja dan
													tidak dihitung.
												</p>
											)}
										</div>
									</>
								)}
							</div>

							<p className="mt-6 flex items-center gap-2 text-xs text-slate-500">
								<ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
								Seluruh perhitungan dilakukan di browser Anda. Tidak ada data
								yang disimpan atau dikirim ke server.
							</p>
						</div>

						<div className="lg:col-span-5">
							<div className="rounded-2xl border border-blue-200 bg-white p-8 shadow-lg">
								{mode === "monthly" ? (
									<>
										<p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
											PPh 21 bulan ini
										</p>
										{monthly.status === "invalid" ? (
											<div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
												Isi nominal dengan angka, misalnya 10.000.000.
											</div>
										) : (
											<>
												<p
													className="mt-3 text-4xl font-bold tracking-tight text-slate-900"
													data-testid="pph21-monthly"
												>
													{formatIdr(monthly.tax)}
												</p>
												<div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
													<Row label="Penghasilan bruto" value={formatIdr(monthly.bruto)} />
													<Row label="Kategori TER" value={monthly.category} />
													<Row
														label="Tarif TER"
														value={formatTerRate(monthly.rateBasisPoints)}
													/>
												</div>
												<p className="mt-5 text-sm text-slate-600">
													Berlaku untuk Januari sampai November. Potongan Desember
													dihitung ulang setahun di tab Setahun &amp; Desember.
												</p>
											</>
										)}
									</>
								) : (
									<>
										<p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
											PPh 21 {MONTHS[endMonth - 1]}
										</p>
										{!annual || annual.status === "invalid" ? (
											<div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
												{annual?.message ??
													"Bulan terakhir harus sama atau setelah bulan mulai."}
											</div>
										) : (
											<>
												<p
													className="mt-3 text-4xl font-bold tracking-tight text-slate-900"
													data-testid="pph21-final"
												>
													{formatIdr(Math.abs(annual.finalPeriodTax))}
												</p>
												{annual.finalPeriodTax < 0 && (
													<p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
														Lebih potong: dikembalikan ke karyawan paling lambat
														akhir bulan berikutnya.
													</p>
												)}
												<div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
													<Row label="Bruto setahun" value={formatIdr(annual.totalBruto)} />
													<Row
														label="Biaya jabatan"
														value={`− ${formatIdr(annual.biayaJabatan)}`}
													/>
													<Row
														label="Iuran pensiun/JHT/JP"
														value={`− ${formatIdr(annual.pensionContribution)}`}
													/>
													<Row label="Zakat" value={`− ${formatIdr(annual.zakat)}`} />
													<Row label="Penghasilan neto" value={formatIdr(annual.neto)} />
													<Row
														label={`PTKP ${status}`}
														value={`− ${formatIdr(ptkpAmount(status))}`}
													/>
													<Row label="Penghasilan kena pajak" value={formatIdr(annual.pkp)} />
													<Row
														label="PPh 21 setahun (Pasal 17)"
														value={formatIdr(annual.annualTax)}
													/>
													<Row
														label="Sudah dipotong bulan sebelumnya"
														value={`− ${formatIdr(annual.withheldBeforeFinal)}`}
													/>
													<Row
														label={`PPh 21 ${MONTHS[endMonth - 1]}`}
														value={
															annual.finalPeriodTax < 0
																? `− ${formatIdr(-annual.finalPeriodTax)}`
																: formatIdr(annual.finalPeriodTax)
														}
														strong
													/>
												</div>
											</>
										)}
									</>
								)}
							</div>

							<div className="print:hidden mt-6 rounded-2xl border border-slate-200 bg-white p-6">
								<h2 className="text-base font-bold text-slate-900">
									Hitung PPh 21 untuk semua karyawan sekaligus?
								</h2>
								<p className="mt-2 text-sm text-slate-600">
									Omniflow HRIS menyimpan status PTKP dan komponen gaji tiap
									karyawan untuk payroll bulanan.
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

					{mode === "annual" && annual && annual.status === "valid" && (
						<section className="mt-10 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6">
							<h2 className="text-lg font-bold text-slate-900">Rincian per bulan</h2>
							<table className="mt-4 w-full min-w-[480px] text-sm">
								<thead>
									<tr className="border-b border-slate-200 text-left text-slate-500">
										<th className="py-2 font-semibold">Bulan</th>
										<th className="py-2 text-right font-semibold">Bruto</th>
										<th className="py-2 text-right font-semibold">Tarif</th>
										<th className="py-2 text-right font-semibold">PPh 21</th>
									</tr>
								</thead>
								<tbody>
									{annual.rows.map((row) => (
										<tr key={row.index} className="border-b border-slate-100">
											<td className="py-2 text-slate-700">
												{MONTHS[startMonth - 1 + row.index]}
											</td>
											<td className="py-2 text-right text-slate-900">
												{formatIdr(row.bruto)}
											</td>
											<td className="py-2 text-right text-slate-600">
												{row.rateBasisPoints === null
													? "Pasal 17"
													: formatTerRate(row.rateBasisPoints)}
											</td>
											<td className="py-2 text-right font-semibold text-slate-900">
												{row.tax < 0
													? `− ${formatIdr(-row.tax)}`
													: formatIdr(row.tax)}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</section>
					)}

					<section className="mt-14 rounded-2xl border border-slate-200 bg-white p-8">
						<h2 className="text-2xl font-bold text-slate-900">
							Cara menghitung PPh 21 dengan TER
						</h2>
						<div className="mt-4 grid grid-cols-1 gap-6 text-sm text-slate-600 md:grid-cols-3">
							<div className="rounded-xl bg-slate-50 p-5">
								<h3 className="text-base font-semibold text-slate-900">
									Januari sampai November
								</h3>
								<p className="mt-2">
									PPh 21 = tarif TER × penghasilan bruto bulan itu. Kategori A,
									B, atau C ditentukan dari status PTKP awal tahun.
								</p>
							</div>
							<div className="rounded-xl bg-slate-50 p-5">
								<h3 className="text-base font-semibold text-slate-900">
									Desember atau bulan berhenti kerja
								</h3>
								<p className="mt-2">
									Pajak setahun dihitung dengan tarif Pasal 17 atas penghasilan
									kena pajak, lalu dikurangi PPh 21 yang sudah dipotong.
								</p>
							</div>
							<div className="rounded-xl bg-slate-50 p-5">
								<h3 className="text-base font-semibold text-slate-900">
									Pengurang di bulan terakhir
								</h3>
								<p className="mt-2">
									Biaya jabatan 5% (maksimal Rp500.000 per bulan), iuran
									pensiun/JHT/JP karyawan, zakat lewat perusahaan, dan PTKP.
								</p>
							</div>
						</div>
						<p className="mt-6 text-xs text-slate-500">
							Kalkulator ini untuk karyawan tetap dan memberikan estimasi
							informasional, bukan nasihat pajak. Belum mencakup pegawai tidak
							tetap, pensiunan, ekspatriat yang datang atau pergi di tengah
							tahun, natura, dan insentif PPh 21 ditanggung pemerintah. PPh per
							bulan dibulatkan ke bawah ke rupiah penuh.
						</p>
					</section>
				</div>
			</div>
		</>
	);
}
