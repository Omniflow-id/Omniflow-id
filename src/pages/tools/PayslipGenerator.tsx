import { Plus, Printer, Trash2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import { calculatePayslip } from "../../lib/tools/payslip";
import { formatIdr, parseIdrInput } from "../../lib/tools/thr";
import {
	RupiahInput,
	ToolDisclosure,
	ToolForm,
	ToolPage,
	ToolPeek,
	ToolWorkspace,
} from "./ToolLayout";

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
	{ id: "d-2", label: "Jaminan Hari Tua (2%)", amountRaw: "140.000" },
	{ id: "d-3", label: "Jaminan Pensiun (1%)", amountRaw: "70.000" },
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

	const clearExample = () => {
		setCompanyName("");
		setCompanyAddress("");
		setPeriod("");
		setEmployeeName("");
		setEmployeeRole("");
		setEmployeeId("");
		const clearAmounts = (rows: RowInput[]) =>
			rows.map((row) => ({ ...row, amountRaw: "" }));
		setEarnings(clearAmounts);
		setDeductions(clearAmounts);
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
				title="Contoh Slip Gaji Karyawan, Isi dan Cetak PDF"
				description="Template slip gaji dengan contoh pendapatan dan potongan. Isi data karyawan di browser, totalnya dihitung otomatis, lalu cetak atau simpan sebagai PDF."
				keywords="contoh slip gaji karyawan, template slip gaji, slip gaji online, slip gaji pdf, buat slip gaji gratis"
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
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
			/>

			<ToolPage
				path="/id/tools/slip-gaji-online"
				title="Contoh Slip Gaji Karyawan"
				printable
				art={{
					name: "slip-gaji-online",
					alt: "Staf payroll memberikan slip gaji kepada karyawan",
					compact: true,
				}}
				intro="Isi data karyawan, pendapatan, dan potongan. Total dihitung otomatis, lalu slip bisa dicetak atau disimpan sebagai PDF."
				promo={{
					title: "Ingin slip gaji terkirim otomatis tiap bulan?",
					text: "Omniflow HRIS menghitung absensi, lembur, dan potongan secara terintegrasi sehingga tim HR tidak perlu menyusun slip manual.",
				}}
			>
				<ToolWorkspace>
					{/* Form panel */}
					<ToolForm printable onClear={clearExample}>
						<section>
							<h2>Identitas & Periode</h2>
							<div className="tool-fields">
								<div className="sm:col-span-2">
									<label htmlFor="company-name" className="tool-label">
										Nama Perusahaan
									</label>
									<input
										id="company-name"
										type="text"
										value={companyName}
										onChange={(e) => setCompanyName(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div>
									<label htmlFor="company-address" className="tool-label">
										Kota / Alamat
									</label>
									<input
										id="company-address"
										type="text"
										value={companyAddress}
										onChange={(e) => setCompanyAddress(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div>
									<label htmlFor="period" className="tool-label">
										Periode Gaji
									</label>
									<input
										id="period"
										type="text"
										value={period}
										onChange={(e) => setPeriod(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div>
									<label htmlFor="employee-name" className="tool-label">
										Nama Karyawan
									</label>
									<input
										id="employee-name"
										type="text"
										value={employeeName}
										onChange={(e) => setEmployeeName(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div>
									<label htmlFor="employee-id" className="tool-label">
										NIP / ID Karyawan
									</label>
									<input
										id="employee-id"
										type="text"
										value={employeeId}
										onChange={(e) => setEmployeeId(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div className="sm:col-span-2">
									<label htmlFor="employee-role" className="tool-label">
										Jabatan / Divisi
									</label>
									<input
										id="employee-role"
										type="text"
										value={employeeRole}
										onChange={(e) => setEmployeeRole(e.target.value)}
										className="tool-input"
									/>
								</div>
							</div>
						</section>

						<section>
							<div className="flex items-center justify-between">
								<h2>Pendapatan</h2>
								<button
									type="button"
									onClick={() => addRow("earnings")}
									className="tool-btn"
								>
									<Plus className="h-4 w-4" />
									Tambah
								</button>
							</div>
							<div className="mt-3 space-y-2">
								{earnings.map((row) => (
									<div
										key={row.id}
										className="flex items-center gap-1.5 sm:gap-2"
									>
										<input
											type="text"
											aria-label="Nama pendapatan"
											value={row.label}
											onChange={(e) =>
												updateRow("earnings", row.id, "label", e.target.value)
											}
											className="tool-input !mt-0 max-sm:!px-2"
										/>
										<RupiahInput
											aria-label="Nominal pendapatan"
											value={row.amountRaw}
											onChange={(value) =>
												updateRow("earnings", row.id, "amountRaw", value)
											}
											placeholder="0"
											className="!mt-0 !w-28 max-sm:!px-2 sm:!w-32 shrink-0 text-right"
										/>
										<button
											type="button"
											onClick={() => removeRow("earnings", row.id)}
											aria-label={`Hapus ${row.label}`}
											className="tool-icon-btn"
										>
											<Trash2 className="h-4 w-4" />
										</button>
									</div>
								))}
							</div>
						</section>

						<section>
							<div className="flex items-center justify-between">
								<h2>Potongan</h2>
								<button
									type="button"
									onClick={() => addRow("deductions")}
									className="tool-btn"
								>
									<Plus className="h-4 w-4" />
									Tambah
								</button>
							</div>
							<div className="mt-3 space-y-2">
								{deductions.map((row) => (
									<div
										key={row.id}
										className="flex items-center gap-1.5 sm:gap-2"
									>
										<input
											type="text"
											aria-label="Nama potongan"
											value={row.label}
											onChange={(e) =>
												updateRow("deductions", row.id, "label", e.target.value)
											}
											className="tool-input !mt-0 max-sm:!px-2"
										/>
										<RupiahInput
											aria-label="Nominal potongan"
											value={row.amountRaw}
											onChange={(value) =>
												updateRow("deductions", row.id, "amountRaw", value)
											}
											placeholder="0"
											className="!mt-0 !w-28 max-sm:!px-2 sm:!w-32 shrink-0 text-right"
										/>
										<button
											type="button"
											onClick={() => removeRow("deductions", row.id)}
											aria-label={`Hapus ${row.label}`}
											className="tool-icon-btn"
										>
											<Trash2 className="h-4 w-4" />
										</button>
									</div>
								))}
							</div>
						</section>

						<section>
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
								className="tool-input"
							/>
						</section>
					</ToolForm>

					{/* Live printable preview */}
					<div className="tool-result" id="hasil">
						<ToolPeek
							label="Gaji bersih"
							value={
								calculation.status === "invalid"
									? "Periksa isian"
									: formatIdr(calculation.netPay)
							}
							action="Lihat slip"
						/>
						{calculation.status === "invalid" && (
							<div className="tool-note tool-note-error !mt-0 mb-3 print:hidden">
								{calculation.message}
							</div>
						)}

						<div className="mb-3 flex flex-wrap items-center justify-between gap-3 print:hidden">
							<p className="font-semibold text-slate-900">
								Pratinjau Dokumen Slip Gaji
							</p>
							<button
								type="button"
								disabled={calculation.status === "invalid"}
								onClick={() => window.print()}
								className="tool-btn-primary"
							>
								<Printer className="h-4 w-4" />
								Cetak / Simpan PDF
							</button>
						</div>

						<article className="tool-sheet">
							<div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
								<div>
									<h2>{companyName || "Nama Perusahaan"}</h2>
									<p className="mt-1 text-sm text-slate-500">
										{companyAddress}
									</p>
								</div>
								<div className="text-left sm:text-right">
									<p className="font-semibold text-blue-700">
										Slip Gaji Karyawan
									</p>
									<p className="mt-1 text-sm font-semibold text-slate-900">
										{period || "-"}
									</p>
								</div>
							</div>

							<div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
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

							<div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
								<div>
									<h3 className="border-b border-slate-200 pb-2">Pendapatan</h3>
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
									<h3 className="border-b border-slate-200 pb-2">Potongan</h3>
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

							<div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-md border border-blue-200 bg-blue-50 px-4 py-3">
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
								<p className="mt-4 text-xs text-slate-500">{notes}</p>
							)}
						</article>
					</div>
				</ToolWorkspace>
				<div className="tool-section tool-disclosures print:hidden">
					<ToolDisclosure title="Isi slip gaji karyawan">
						<ul className="tool-list">
							<li>Nama perusahaan, nama karyawan, jabatan, dan periode gaji.</li>
							<li>Gaji pokok dan tunjangan tetap.</li>
							<li>Pendapatan lain bulan itu, seperti lembur atau komisi.</li>
							<li>Potongan BPJS, PPh 21, dan potongan lain.</li>
							<li>Gaji bersih yang diterima.</li>
						</ul>
						<p>
							Penjelasan tiap bagian ada di artikel{" "}
							<Link to="/id/blog/slip-gaji" className="tool-link">
								isi slip gaji dan contoh hitungannya
							</Link>
							. Potongan pajaknya bisa dihitung di{" "}
							<Link to="/id/tools/kalkulator-pph-21" className="tool-link">
								kalkulator PPh 21
							</Link>
							.
						</p>
					</ToolDisclosure>
				</div>
			</ToolPage>
		</>
	);
}
