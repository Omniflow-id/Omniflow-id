import {
	ArrowLeft,
	FileText,
	Plus,
	Printer,
	ShieldCheck,
	Trash2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";
import { calculatePayslip } from "../../lib/tools/payslip";
import { formatIdr, parseIdrInput } from "../../lib/tools/thr";

interface RowInput {
	id: string;
	label: string;
	amountRaw: string;
}

const INITIAL_EARNINGS: RowInput[] = [
	{ id: "e-1", label: "Gaji Pokok", amountRaw: "6.000.000" },
	{ id: "e-2", label: "Tunjangan Tetap", amountRaw: "1.000.000" },
];

const INITIAL_DEDUCTIONS: RowInput[] = [
	{ id: "d-1", label: "BPJS Kesehatan (1%)", amountRaw: "70.000" },
	{ id: "d-2", label: "BPJS Ketenagakerjaan (2%)", amountRaw: "140.000" },
];

export default function PayslipGeneratorPage() {
	const [companyName, setCompanyName] = useState("PT Contoh Maju Bersama");
	const [companyAddress, setCompanyAddress] = useState("Jakarta Barat");
	const [period, setPeriod] = useState("Desember 2026");
	const [employeeName, setEmployeeName] = useState("Nama Karyawan");
	const [employeeRole, setEmployeeRole] = useState("Staf Operasional");
	const [employeeId, setEmployeeId] = useState("EMP-001");
	const [notes, setNotes] = useState(
		"Slip gaji ini dibuat secara otomatis sebagai bukti pembayaran gaji."
	);
	const [earnings, setEarnings] = useState<RowInput[]>(INITIAL_EARNINGS);
	const [deductions, setDeductions] = useState<RowInput[]>(INITIAL_DEDUCTIONS);
	const nextIdRef = useRef(10);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	const calculation = useMemo(
		() =>
			calculatePayslip(
				earnings.map((row) => ({
					id: row.id,
					label: row.label,
					amount: parseIdrInput(row.amountRaw),
				})),
				deductions.map((row) => ({
					id: row.id,
					label: row.label,
					amount: parseIdrInput(row.amountRaw),
				}))
			),
		[earnings, deductions]
	);

	const addRow = (kind: "earnings" | "deductions") => {
		nextIdRef.current += 1;
		const row: RowInput = {
			id: `${kind === "earnings" ? "e" : "d"}-${nextIdRef.current}`,
			label: kind === "earnings" ? "Tunjangan Lainnya" : "Potongan Lainnya",
			amountRaw: "0",
		};
		if (kind === "earnings") {
			setEarnings((prev) => [...prev, row]);
		} else {
			setDeductions((prev) => [...prev, row]);
		}
	};

	const updateRow = (
		kind: "earnings" | "deductions",
		id: string,
		field: "label" | "amountRaw",
		value: string
	) => {
		const updater = (prev: RowInput[]) =>
			prev.map((row) => (row.id === id ? { ...row, [field]: value } : row));
		if (kind === "earnings") {
			setEarnings(updater);
		} else {
			setDeductions(updater);
		}
	};

	const removeRow = (kind: "earnings" | "deductions", id: string) => {
		const updater = (prev: RowInput[]) => prev.filter((row) => row.id !== id);
		if (kind === "earnings") {
			setEarnings(updater);
		} else {
			setDeductions(updater);
		}
	};

	return (
		<>
			<SEOHead
				title="Slip Gaji Online Gratis — Buat & Cetak PDF"
				description="Buat slip gaji karyawan rapi dan cetak ke PDF langsung di browser. Tambah komponen pendapatan dan potongan otomatis tanpa login atau menyimpan data di server."
				keywords="slip gaji online, buat slip gaji gratis, contoh slip gaji karyawan, template slip gaji pdf, generator slip gaji"
				type="website"
			/>
			<script type="application/ld+json">
				{JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Slip Gaji Online Gratis Omniflow",
					url: "https://omniflow.id/id/tools/slip-gaji-online",
					inLanguage: "id",
					description:
						"Generator slip gaji berbasis browser tanpa backend untuk membuat dan mencetak slip gaji PDF.",
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: {
						"@type": "Offer",
						price: "0",
						priceCurrency: "IDR",
					},
				}).replace(/</g, "\\u003c")}
			</script>

			<div className="min-h-screen bg-slate-50 pt-28 pb-20 lg:pt-36 print:bg-white print:pt-0 print:pb-0">
				<div className="container-enterprise print:max-w-none print:px-0">
					<div className="print:hidden">
						<Link
							to="/id/tools"
							className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
						>
							<ArrowLeft className="h-4 w-4" />
							Kembali ke Alat HR Gratis
						</Link>

						<div className="mt-6 max-w-3xl">
							<span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3.5 py-1 text-xs font-semibold text-blue-700">
								<FileText className="h-3.5 w-3.5" />
								Gratis · Siap Cetak / Simpan PDF
							</span>
							<h1 className="mt-4 text-slate-900">Slip Gaji Online Gratis</h1>
							<p className="mt-4 text-lg text-slate-600">
								Susun slip gaji profesional dengan rincian pendapatan dan
								potongan otomatis. Tekan <strong>Cetak / Simpan PDF</strong>{" "}
								untuk mengunduh dokumen bersih tanpa header situs.
							</p>
						</div>
					</div>

					<div className="mt-10 grid grid-cols-1 gap-8 xl:grid-cols-12 print:mt-0 print:block">
						{/* Form panel */}
						<div className="print:hidden space-y-6 xl:col-span-5">
							<div className="card-feature">
								<h2 className="text-lg font-bold text-slate-900">
									Identitas & Periode
								</h2>
								<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
									<div className="sm:col-span-2">
										<label
											htmlFor="company-name"
											className="block text-xs font-semibold text-slate-600"
										>
											Nama Perusahaan
										</label>
										<input
											id="company-name"
											type="text"
											value={companyName}
											onChange={(e) => setCompanyName(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div>
										<label
											htmlFor="company-address"
											className="block text-xs font-semibold text-slate-600"
										>
											Kota / Alamat
										</label>
										<input
											id="company-address"
											type="text"
											value={companyAddress}
											onChange={(e) => setCompanyAddress(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div>
										<label
											htmlFor="period"
											className="block text-xs font-semibold text-slate-600"
										>
											Periode Gaji
										</label>
										<input
											id="period"
											type="text"
											value={period}
											onChange={(e) => setPeriod(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div>
										<label
											htmlFor="employee-name"
											className="block text-xs font-semibold text-slate-600"
										>
											Nama Karyawan
										</label>
										<input
											id="employee-name"
											type="text"
											value={employeeName}
											onChange={(e) => setEmployeeName(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div>
										<label
											htmlFor="employee-id"
											className="block text-xs font-semibold text-slate-600"
										>
											NIP / ID Karyawan
										</label>
										<input
											id="employee-id"
											type="text"
											value={employeeId}
											onChange={(e) => setEmployeeId(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div className="sm:col-span-2">
										<label
											htmlFor="employee-role"
											className="block text-xs font-semibold text-slate-600"
										>
											Jabatan / Divisi
										</label>
										<input
											id="employee-role"
											type="text"
											value={employeeRole}
											onChange={(e) => setEmployeeRole(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
								</div>
							</div>

							<div className="card-feature">
								<div className="flex items-center justify-between">
									<h2 className="text-lg font-bold text-slate-900">
										Pendapatan
									</h2>
									<button
										type="button"
										onClick={() => addRow("earnings")}
										className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
									>
										<Plus className="h-3.5 w-3.5" />
										Tambah
									</button>
								</div>
								<div className="mt-4 space-y-3">
									{earnings.map((row) => (
										<div key={row.id} className="flex items-center gap-2">
											<input
												type="text"
												aria-label="Nama pendapatan"
												value={row.label}
												onChange={(e) =>
													updateRow("earnings", row.id, "label", e.target.value)
												}
												className="form-input !px-3 !py-2 text-sm"
											/>
											<input
												type="text"
												inputMode="numeric"
												aria-label="Nominal pendapatan"
												value={row.amountRaw}
												onChange={(e) =>
													updateRow(
														"earnings",
														row.id,
														"amountRaw",
														e.target.value
													)
												}
												className="form-input w-36 shrink-0 !px-3 !py-2 text-right text-sm"
											/>
											<button
												type="button"
												onClick={() => removeRow("earnings", row.id)}
												aria-label={`Hapus ${row.label}`}
												className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
											>
												<Trash2 className="h-4 w-4" />
											</button>
										</div>
									))}
								</div>
							</div>

							<div className="card-feature">
								<div className="flex items-center justify-between">
									<h2 className="text-lg font-bold text-slate-900">Potongan</h2>
									<button
										type="button"
										onClick={() => addRow("deductions")}
										className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
									>
										<Plus className="h-3.5 w-3.5" />
										Tambah
									</button>
								</div>
								<div className="mt-4 space-y-3">
									{deductions.map((row) => (
										<div key={row.id} className="flex items-center gap-2">
											<input
												type="text"
												aria-label="Nama potongan"
												value={row.label}
												onChange={(e) =>
													updateRow(
														"deductions",
														row.id,
														"label",
														e.target.value
													)
												}
												className="form-input !px-3 !py-2 text-sm"
											/>
											<input
												type="text"
												inputMode="numeric"
												aria-label="Nominal potongan"
												value={row.amountRaw}
												onChange={(e) =>
													updateRow(
														"deductions",
														row.id,
														"amountRaw",
														e.target.value
													)
												}
												className="form-input w-36 shrink-0 !px-3 !py-2 text-right text-sm"
											/>
											<button
												type="button"
												onClick={() => removeRow("deductions", row.id)}
												aria-label={`Hapus ${row.label}`}
												className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
											>
												<Trash2 className="h-4 w-4" />
											</button>
										</div>
									))}
								</div>
							</div>

							<div className="card-feature">
								<label
									htmlFor="payslip-notes"
									className="block text-sm font-bold text-slate-900"
								>
									Catatan Slip
								</label>
								<textarea
									id="payslip-notes"
									rows={2}
									value={notes}
									onChange={(e) => setNotes(e.target.value)}
									className="form-textarea mt-2 !px-4 !py-2.5 text-sm"
								/>
								<p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
									<ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
									Data karyawan hanya diproses di browser Anda dan tidak pernah
									dikirim ke server.
								</p>
							</div>
						</div>

						{/* Live printable preview */}
						<div className="xl:col-span-7 print:w-full">
							{calculation.status === "invalid" && (
								<div className="print:hidden mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
									{calculation.message}
								</div>
							)}

							<div className="print:hidden mb-4 flex flex-wrap items-center justify-between gap-3">
								<p className="text-sm font-semibold text-slate-600">
									Pratinjau Dokumen Slip Gaji
								</p>
								<button
									type="button"
									disabled={calculation.status === "invalid"}
									onClick={() => window.print()}
									className="btn-primary !px-5 !py-2.5 text-sm disabled:opacity-50"
								>
									<Printer className="mr-2 h-4 w-4" />
									Cetak / Simpan PDF
								</button>
							</div>

							<article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-lg print:rounded-none print:border-0 print:p-6 print:shadow-none">
								<div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
									<div>
										<h2 className="text-2xl font-bold text-slate-900">
											{companyName || "Nama Perusahaan"}
										</h2>
										<p className="mt-1 text-sm text-slate-500">
											{companyAddress}
										</p>
									</div>
									<div className="text-left sm:text-right">
										<p className="text-xs font-bold uppercase tracking-widest text-blue-700">
											Slip Gaji Karyawan
										</p>
										<p className="mt-1 text-sm font-semibold text-slate-900">
											{period || "-"}
										</p>
									</div>
								</div>

								<div className="mt-6 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
									<div>
										<p className="text-xs text-slate-500">Nama Karyawan</p>
										<p className="font-semibold text-slate-900">
											{employeeName || "-"}
										</p>
									</div>
									<div>
										<p className="text-xs text-slate-500">NIP / ID</p>
										<p className="font-semibold text-slate-900">
											{employeeId || "-"}
										</p>
									</div>
									<div>
										<p className="text-xs text-slate-500">Jabatan</p>
										<p className="font-semibold text-slate-900">
											{employeeRole || "-"}
										</p>
									</div>
								</div>

								<div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
									<div>
										<h3 className="border-b border-slate-200 pb-2 text-sm font-bold uppercase tracking-wide text-slate-700">
											Pendapatan
										</h3>
										<ul className="mt-3 space-y-2 text-sm">
											{earnings.map((row) => {
												const val = parseIdrInput(row.amountRaw);
												return (
													<li
														key={row.id}
														className="flex items-center justify-between gap-4"
													>
														<span className="text-slate-600">
															{row.label || "-"}
														</span>
														<span className="font-medium text-slate-900">
															{Number.isFinite(val) ? formatIdr(val) : "-"}
														</span>
													</li>
												);
											})}
										</ul>
										<div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-sm font-bold text-slate-900">
											<span>Total Pendapatan</span>
											<span>{formatIdr(calculation.totalEarnings)}</span>
										</div>
									</div>

									<div>
										<h3 className="border-b border-slate-200 pb-2 text-sm font-bold uppercase tracking-wide text-slate-700">
											Potongan
										</h3>
										<ul className="mt-3 space-y-2 text-sm">
											{deductions.map((row) => {
												const val = parseIdrInput(row.amountRaw);
												return (
													<li
														key={row.id}
														className="flex items-center justify-between gap-4"
													>
														<span className="text-slate-600">
															{row.label || "-"}
														</span>
														<span className="font-medium text-slate-900">
															{Number.isFinite(val) ? formatIdr(val) : "-"}
														</span>
													</li>
												);
											})}
										</ul>
										<div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-sm font-bold text-slate-900">
											<span>Total Potongan</span>
											<span>{formatIdr(calculation.totalDeductions)}</span>
										</div>
									</div>
								</div>

								<div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-blue-50 p-5 print:border print:border-blue-200">
									<span className="text-base font-bold text-blue-900">
										Gaji Bersih (Take Home Pay)
									</span>
									<span
										className="text-2xl font-bold text-blue-900"
										data-testid="net-pay"
									>
										{formatIdr(calculation.netPay)}
									</span>
								</div>

								{notes.trim() !== "" && (
									<p className="mt-6 text-xs text-slate-500">{notes}</p>
								)}
							</article>

							<div className="print:hidden mt-6 rounded-2xl border border-slate-200 bg-white p-6">
								<h2 className="text-base font-bold text-slate-900">
									Ingin slip gaji terkirim otomatis tiap bulan?
								</h2>
								<p className="mt-2 text-sm text-slate-600">
									Omniflow HRIS menghitung absensi, lembur, dan potongan secara
									terintegrasi sehingga tim HR tidak perlu menyusun slip manual.
								</p>
								<div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
									<Link
										to="/id/modules/hris"
										className="text-blue-700 hover:underline"
									>
										Pelajari Omniflow HRIS →
									</Link>
									<Link
										to="/id/tools/kalkulator-thr"
										className="text-slate-600 hover:text-blue-700 hover:underline"
									>
										Buka Kalkulator THR
									</Link>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
