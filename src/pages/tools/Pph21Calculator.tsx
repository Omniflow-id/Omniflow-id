import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import JsonLd from "../../components/JsonLd";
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
import { ToolForm, ToolPage, ToolWorkspace } from "./ToolLayout";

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
			<label htmlFor={id} className="tool-label">
				{label}
			</label>
			<input
				id={id}
				type="text"
				inputMode="numeric"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder="0"
				className="tool-input"
			/>
			{hint && <p className="tool-hint">{hint}</p>}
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
		<div>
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
		`flex-1 rounded-sm px-3 py-2.5 font-semibold transition-colors sm:py-1.5 ${active ? "bg-blue-700 text-white" : "text-slate-600 hover:text-blue-700"}`;

	return (
		<>
			<SEOHead
				title="Kalkulator PPh 21 TER 2026 Online Gratis"
				description="Hitung PPh 21 karyawan tetap dengan tarif efektif rata-rata (TER) PP 58/2023 dan perhitungan Desember sesuai PMK 168/2023. Gratis, tanpa login."
				keywords="kalkulator pph 21, hitung pph 21, kalkulator pph 21 ter, tarif ter pph 21, pph 21 desember, pmk 168 2023"
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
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
			/>

			<ToolPage
				path="/id/tools/kalkulator-pph-21"
				title="Kalkulator PPh 21"
				basis="PP 58/2023 dan PMK 168/2023"
				intro="Hitung potongan PPh 21 karyawan tetap per bulan dengan tarif efektif rata-rata (TER), atau hitung setahun penuh termasuk potongan Desember."
				promo={{
					title: "Hitung PPh 21 untuk semua karyawan sekaligus?",
					text: "Omniflow HRIS menyimpan status PTKP dan komponen gaji tiap karyawan untuk payroll bulanan.",
				}}
			>
				<ToolWorkspace>
					<ToolForm>
						<div className="flex gap-1 rounded-md border border-slate-300 p-0.5 print:hidden">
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
						<div className="tool-fields">
							<div>
								<label htmlFor="status-ptkp" className="tool-label">
									Status PTKP awal tahun
								</label>
								<select
									id="status-ptkp"
									value={status}
									onChange={(e) => setStatus(e.target.value as PtkpStatus)}
									className="tool-input"
								>
									{PTKP_STATUSES.map((s) => (
										<option key={s} value={s}>
											{STATUS_LABELS[s]}
										</option>
									))}
								</select>
								<p className="tool-hint">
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
									<div>
										<label htmlFor="bulan-mulai" className="tool-label">
											Mulai bekerja
										</label>
										<select
											id="bulan-mulai"
											value={startMonth}
											onChange={(e) => setStartMonth(Number(e.target.value))}
											className="tool-input"
										>
											{MONTHS.map((m, i) => (
												<option key={m} value={i + 1}>
													{m}
												</option>
											))}
										</select>
									</div>
									<div>
										<label htmlFor="bulan-akhir" className="tool-label">
											Bulan terakhir
										</label>
										<select
											id="bulan-akhir"
											value={endMonth}
											onChange={(e) => setEndMonth(Number(e.target.value))}
											className="tool-input"
										>
											{MONTHS.map((m, i) => (
												<option key={m} value={i + 1}>
													{m}
												</option>
											))}
										</select>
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

									<div className="!block sm:col-span-2">
										<p className="text-sm font-semibold text-slate-700">
											Penghasilan tidak teratur
										</p>
										<p className="tool-hint">
											Bonus, THR, atau lembur beserta bulan dibayarnya.
										</p>
										<div className="mt-1 space-y-2">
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
														className="tool-input !w-32 shrink-0"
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
														className="tool-input"
													/>
													<button
														type="button"
														aria-label="Hapus baris"
														onClick={() =>
															setIrregular((items) =>
																items.filter((x) => x.id !== item.id)
															)
														}
														className="tool-icon-btn"
													>
														<Trash2 className="h-4 w-4" />
													</button>
												</div>
											))}
										</div>
										<button
											type="button"
											onClick={addIrregular}
											className="tool-btn mt-2"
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
					</ToolForm>

					<div className="tool-result">
						<div className="flex-1">
							{mode === "monthly" ? (
								<>
									<h2>PPh 21 bulan ini</h2>
									{monthly.status === "invalid" ? (
										<div className="tool-note tool-note-error">
											Isi nominal dengan angka, misalnya 10.000.000.
										</div>
									) : (
										<>
											<p className="tool-figure" data-testid="pph21-monthly">
												{formatIdr(monthly.tax)}
											</p>
											<div className="tool-rows">
												<Row
													label="Penghasilan bruto"
													value={formatIdr(monthly.bruto)}
												/>
												<Row label="Kategori TER" value={monthly.category} />
												<Row
													label="Tarif TER"
													value={formatTerRate(monthly.rateBasisPoints)}
												/>
											</div>
											<p className="mt-3">
												Berlaku untuk Januari sampai November. Potongan Desember
												dihitung ulang setahun di tab Setahun &amp; Desember.
											</p>
										</>
									)}
								</>
							) : (
								<>
									<h2>PPh 21 {MONTHS[endMonth - 1]}</h2>
									{!annual || annual.status === "invalid" ? (
										<div className="tool-note tool-note-error">
											{annual?.message ??
												"Bulan terakhir harus sama atau setelah bulan mulai."}
										</div>
									) : (
										<>
											<p className="tool-figure" data-testid="pph21-final">
												{formatIdr(Math.abs(annual.finalPeriodTax))}
											</p>
											{annual.finalPeriodTax < 0 && (
												<p className="tool-note border-emerald-200 bg-emerald-50 font-medium text-emerald-800">
													Lebih potong: dikembalikan ke karyawan paling lambat
													akhir bulan berikutnya.
												</p>
											)}
											<div className="tool-rows">
												<Row
													label="Bruto setahun"
													value={formatIdr(annual.totalBruto)}
												/>
												<Row
													label="Biaya jabatan"
													value={`− ${formatIdr(annual.biayaJabatan)}`}
												/>
												<Row
													label="Iuran pensiun/JHT/JP"
													value={`− ${formatIdr(annual.pensionContribution)}`}
												/>
												<Row
													label="Zakat"
													value={`− ${formatIdr(annual.zakat)}`}
												/>
												<Row
													label="Penghasilan neto"
													value={formatIdr(annual.neto)}
												/>
												<Row
													label={`PTKP ${status}`}
													value={`− ${formatIdr(ptkpAmount(status))}`}
												/>
												<Row
													label="Penghasilan kena pajak"
													value={formatIdr(annual.pkp)}
												/>
												<Row
													label="PPh 21 setahun (Pasal 17)"
													value={formatIdr(annual.annualTax)}
												/>
												<Row
													label="Sudah dipotong bulan sebelumnya"
													value={`− ${formatIdr(annual.withheldBeforeFinal)}`}
												/>
												<Row
													label={`PPh 21 ${MONTHS[endMonth - 1]}`}
													value={
														annual.finalPeriodTax < 0
															? `− ${formatIdr(-annual.finalPeriodTax)}`
															: formatIdr(annual.finalPeriodTax)
													}
													strong
												/>
											</div>
										</>
									)}
								</>
							)}
							<section className="tool-explain">
								<h2>Cara menghitung PPh 21 dengan TER</h2>
								<h3>Januari sampai November</h3>
								<p>
									PPh 21 = tarif TER × penghasilan bruto bulan itu. Kategori A,
									B, atau C ditentukan dari status PTKP awal tahun.
								</p>
								<h3>Desember atau bulan berhenti kerja</h3>
								<p>
									Pajak setahun dihitung dengan tarif Pasal 17 atas penghasilan
									kena pajak, lalu dikurangi PPh 21 yang sudah dipotong.
								</p>
								<h3>Pengurang di bulan terakhir</h3>
								<p>
									Biaya jabatan 5% (maksimal Rp500.000 per bulan), iuran
									pensiun/JHT/JP karyawan, zakat lewat perusahaan, dan PTKP.
								</p>
							</section>
						</div>
					</div>
				</ToolWorkspace>
				<p className="mt-2 text-xs text-slate-500">
					Kalkulator ini untuk karyawan tetap dan memberikan estimasi
					informasional, bukan nasihat pajak. Belum mencakup pegawai tidak
					tetap, pensiunan, ekspatriat yang datang atau pergi di tengah tahun,
					natura, dan insentif PPh 21 ditanggung pemerintah. PPh per bulan
					dibulatkan ke bawah ke rupiah penuh.
				</p>

				{mode === "annual" && annual && annual.status === "valid" && (
					<section className="tool-section">
						<h2>Rincian per bulan</h2>
						<div className="tool-panel mt-3 overflow-x-auto">
							<table className="tool-table tool-table-fit sm:min-w-[480px]">
								<thead>
									<tr>
										<th>Bulan</th>
										<th className="text-right">Bruto</th>
										<th className="text-right">Tarif</th>
										<th className="text-right">PPh 21</th>
									</tr>
								</thead>
								<tbody>
									{annual.rows.map((row) => (
										<tr key={row.index}>
											<td>{MONTHS[startMonth - 1 + row.index]}</td>
											<td className="text-right whitespace-nowrap text-slate-900">
												{formatIdr(row.bruto)}
											</td>
											<td className="text-right">
												{row.rateBasisPoints === null
													? "Pasal 17"
													: formatTerRate(row.rateBasisPoints)}
											</td>
											<td className="text-right font-medium whitespace-nowrap text-slate-900">
												{row.tax < 0
													? `− ${formatIdr(-row.tax)}`
													: formatIdr(row.tax)}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</section>
				)}
			</ToolPage>
		</>
	);
}
