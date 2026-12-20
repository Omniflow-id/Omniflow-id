import { ArrowLeft, FileText, Printer, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";
import {
	buildEmploymentLetter,
	type EmploymentStatus,
	type LetterIdentityRow,
} from "../../lib/tools/employment-letter";

const TODAY = "2026-12-20";

function IdentityList({ rows }: { rows: LetterIdentityRow[] }) {
	return (
		<dl className="mt-2 grid grid-cols-1 gap-x-2 gap-y-1 text-sm leading-6 text-slate-800 sm:grid-cols-[10rem_minmax(0,1fr)]">
			{rows.map((row) => (
				<div key={row.label} className="contents">
					<dt className="font-semibold text-slate-700">{row.label}</dt>
					<dd className="min-w-0 break-words [overflow-wrap:anywhere]">
						{row.value}
					</dd>
				</div>
			))}
		</dl>
	);
}

export default function SuratKeteranganKerjaPage() {
	const [namaPerusahaan, setNamaPerusahaan] = useState(
		"PT Contoh Maju Bersama"
	);
	const [alamatPerusahaan, setAlamatPerusahaan] = useState(
		"Jl. Contoh Raya No. 10"
	);
	const [kotaPerusahaan, setKotaPerusahaan] = useState("Jakarta Barat");
	const [namaPenandatangan, setNamaPenandatangan] = useState("Rina Kartika");
	const [jabatanPenandatangan, setJabatanPenandatangan] =
		useState("Manager HRD");
	const [namaKaryawan, setNamaKaryawan] = useState("Budi Santoso");
	const [jabatanKaryawan, setJabatanKaryawan] = useState("Staf Operasional");
	const [nomorIndukKaryawan, setNomorIndukKaryawan] = useState("EMP-001");
	const [tanggalMulaiKerja, setTanggalMulaiKerja] = useState("2024-02-01");
	const [status, setStatus] = useState<EmploymentStatus>("masih-bekerja");
	const [tanggalBerhenti, setTanggalBerhenti] = useState("2026-11-30");
	const [keperluan, setKeperluan] = useState("");
	const [nomorSurat, setNomorSurat] = useState("001/SK/VII/2026");
	const [tempatSurat, setTempatSurat] = useState("Jakarta");
	const [tanggalSurat, setTanggalSurat] = useState(TODAY);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	const result = useMemo(
		() =>
			buildEmploymentLetter({
				namaPerusahaan,
				alamatPerusahaan,
				kotaPerusahaan,
				namaPenandatangan,
				jabatanPenandatangan,
				namaKaryawan,
				jabatanKaryawan,
				nomorIndukKaryawan,
				tanggalMulaiKerja,
				status,
				tanggalBerhenti,
				keperluan,
				nomorSurat,
				tempatSurat,
				tanggalSurat,
			}),
		[
			namaPerusahaan,
			alamatPerusahaan,
			kotaPerusahaan,
			namaPenandatangan,
			jabatanPenandatangan,
			namaKaryawan,
			jabatanKaryawan,
			nomorIndukKaryawan,
			tanggalMulaiKerja,
			status,
			tanggalBerhenti,
			keperluan,
			nomorSurat,
			tempatSurat,
			tanggalSurat,
		]
	);

	const letter = result.letter;

	return (
		<>
			<SEOHead
				title="Surat Keterangan Kerja Online Gratis | Buat & Cetak PDF"
				description="Buat surat keterangan kerja untuk karyawan aktif atau paklaring untuk karyawan yang sudah berhenti. Pratinjau langsung, lalu cetak atau simpan sebagai PDF di browser tanpa login."
				keywords="surat keterangan kerja, contoh surat keterangan kerja, paklaring"
				type="website"
			/>
			<script type="application/ld+json">
				{JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Generator Surat Keterangan Kerja Gratis Omniflow",
					url: "https://omniflow.id/id/tools/surat-keterangan-kerja",
					inLanguage: "id",
					description:
						"Pembuat surat keterangan kerja dan paklaring berbasis browser tanpa backend untuk membuat dan mencetak surat PDF.",
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: {
						"@type": "Offer",
						price: "0",
						priceCurrency: "IDR",
					},
				}).replace(/</g, "\\u003c")}
			</script>

			<div className="min-h-screen bg-slate-50 pt-20 pb-20 lg:pt-24 print:bg-white print:pt-0 print:pb-0">
				<div className="container-enterprise print:max-w-none print:px-0">
					<div className="print:hidden">
						<Link
							to="/id/tools"
							className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
						>
							<ArrowLeft className="h-4 w-4" />
							Kembali ke Tools Gratis
						</Link>

						<div className="mt-6 max-w-3xl">
							<span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3.5 py-1 text-xs font-semibold text-blue-700">
								<FileText className="h-3.5 w-3.5" />
								Gratis · Siap Cetak PDF
							</span>
							<h1 className="mt-4 text-slate-900">
								Surat Keterangan Kerja Online
							</h1>
							<p className="mt-4 text-lg text-slate-600">
								Isi data perusahaan, penandatangan, dan karyawan untuk melihat
								pratinjau surat keterangan kerja atau paklaring. Tekan{" "}
								<strong>Cetak / Simpan PDF</strong> untuk mencetak surat saja
								tanpa formulir.
							</p>
						</div>
					</div>

					<div className="mt-10 grid grid-cols-1 gap-8 xl:grid-cols-12 print:mt-0 print:block">
						<div className="space-y-6 xl:col-span-5 print:hidden">
							<div className="card-feature">
								<h2 className="text-lg font-bold text-slate-900">Perusahaan</h2>
								<div className="mt-4 space-y-4">
									<div>
										<label
											htmlFor="company-name"
											className="block text-xs font-semibold text-slate-600"
										>
											Nama Perusahaan
										</label>
										<input
											id="company-name"
											type="text"
											value={namaPerusahaan}
											onChange={(e) => setNamaPerusahaan(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div>
										<label
											htmlFor="company-address"
											className="block text-xs font-semibold text-slate-600"
										>
											Alamat Perusahaan
										</label>
										<input
											id="company-address"
											type="text"
											value={alamatPerusahaan}
											onChange={(e) => setAlamatPerusahaan(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div>
										<label
											htmlFor="company-city"
											className="block text-xs font-semibold text-slate-600"
										>
											Kota Perusahaan
										</label>
										<input
											id="company-city"
											type="text"
											value={kotaPerusahaan}
											onChange={(e) => setKotaPerusahaan(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
								</div>
							</div>

							<div className="card-feature">
								<h2 className="text-lg font-bold text-slate-900">
									Penandatangan
								</h2>
								<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
									<div>
										<label
											htmlFor="signer-name"
											className="block text-xs font-semibold text-slate-600"
										>
											Nama Penandatangan
										</label>
										<input
											id="signer-name"
											type="text"
											value={namaPenandatangan}
											onChange={(e) => setNamaPenandatangan(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div>
										<label
											htmlFor="signer-title"
											className="block text-xs font-semibold text-slate-600"
										>
											Jabatan Penandatangan
										</label>
										<input
											id="signer-title"
											type="text"
											value={jabatanPenandatangan}
											onChange={(e) => setJabatanPenandatangan(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
								</div>
							</div>

							<div className="card-feature">
								<h2 className="text-lg font-bold text-slate-900">
									Data Karyawan
								</h2>
								<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
											value={namaKaryawan}
											onChange={(e) => setNamaKaryawan(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div>
										<label
											htmlFor="employee-title"
											className="block text-xs font-semibold text-slate-600"
										>
											Jabatan Karyawan
										</label>
										<input
											id="employee-title"
											type="text"
											value={jabatanKaryawan}
											onChange={(e) => setJabatanKaryawan(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div>
										<label
											htmlFor="employee-id"
											className="block text-xs font-semibold text-slate-600"
										>
											Nomor Induk Karyawan (opsional)
										</label>
										<input
											id="employee-id"
											type="text"
											value={nomorIndukKaryawan}
											onChange={(e) => setNomorIndukKaryawan(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div>
										<label
											htmlFor="start-date"
											className="block text-xs font-semibold text-slate-600"
										>
											Tanggal Mulai Kerja
										</label>
										<input
											id="start-date"
											type="date"
											value={tanggalMulaiKerja}
											onChange={(e) => setTanggalMulaiKerja(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div className="sm:col-span-2">
										<label
											htmlFor="employment-status"
											className="block text-xs font-semibold text-slate-600"
										>
											Status Karyawan
										</label>
										<select
											id="employment-status"
											value={status}
											onChange={(e) =>
												setStatus(e.target.value as EmploymentStatus)
											}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										>
											<option value="masih-bekerja">Masih bekerja</option>
											<option value="sudah-berhenti">
												Sudah berhenti (paklaring)
											</option>
										</select>
									</div>
									{status === "sudah-berhenti" && (
										<div className="sm:col-span-2">
											<label
												htmlFor="end-date"
												className="block text-xs font-semibold text-slate-600"
											>
												Tanggal Berhenti Kerja
											</label>
											<input
												id="end-date"
												type="date"
												value={tanggalBerhenti}
												onChange={(e) => setTanggalBerhenti(e.target.value)}
												className="form-input mt-1 !px-4 !py-2.5 text-sm"
											/>
										</div>
									)}
								</div>
							</div>

							<div className="card-feature">
								<h2 className="text-lg font-bold text-slate-900">
									Detail Surat
								</h2>
								<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
									<div>
										<label
											htmlFor="letter-number"
											className="block text-xs font-semibold text-slate-600"
										>
											Nomor Surat (opsional)
										</label>
										<input
											id="letter-number"
											type="text"
											value={nomorSurat}
											onChange={(e) => setNomorSurat(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div>
										<label
											htmlFor="purpose"
											className="block text-xs font-semibold text-slate-600"
										>
											Keperluan (opsional)
										</label>
										<input
											id="purpose"
											type="text"
											value={keperluan}
											onChange={(e) => setKeperluan(e.target.value)}
											placeholder="Contoh: pengajuan kredit"
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div>
										<label
											htmlFor="letter-place"
											className="block text-xs font-semibold text-slate-600"
										>
											Tempat Surat
										</label>
										<input
											id="letter-place"
											type="text"
											value={tempatSurat}
											onChange={(e) => setTempatSurat(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div>
										<label
											htmlFor="letter-date"
											className="block text-xs font-semibold text-slate-600"
										>
											Tanggal Surat
										</label>
										<input
											id="letter-date"
											type="date"
											value={tanggalSurat}
											onChange={(e) => setTanggalSurat(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
								</div>
								<p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
									<ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
									Data hanya diproses di browser Anda dan tidak pernah dikirim
									ke server.
								</p>
							</div>
						</div>

						<div className="xl:col-span-7 print:w-full">
							{result.status === "invalid" && (
								<div
									role="alert"
									className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 print:hidden"
								>
									{result.message}
								</div>
							)}

							<div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
								<p className="text-sm font-semibold text-slate-600">
									Pratinjau Surat Keterangan Kerja
								</p>
								<button
									type="button"
									disabled={result.status === "invalid"}
									onClick={() => window.print()}
									className="btn-primary !px-5 !py-2.5 text-sm disabled:opacity-50"
								>
									<Printer className="mr-2 h-4 w-4" />
									Cetak / Simpan PDF
								</button>
							</div>

							{letter ? (
								<article
									data-testid="employment-letter-preview"
									className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-lg sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
								>
									<header className="border-b-2 border-slate-900 pb-4 text-center">
										<p className="text-lg font-bold uppercase tracking-wide">
											{letter.perusahaan.nama}
										</p>
										<p className="mt-1 break-words text-sm text-slate-600 [overflow-wrap:anywhere]">
											{letter.perusahaan.alamat}, {letter.perusahaan.kota}
										</p>
									</header>

									<div className="mt-6 text-center">
										<h2 className="text-base font-bold uppercase underline underline-offset-4 sm:text-lg">
											{letter.judul}
										</h2>
										{letter.nomorSurat && (
											<p className="mt-1 break-words text-sm text-slate-600 [overflow-wrap:anywhere]">
												Nomor: {letter.nomorSurat}
											</p>
										)}
									</div>

									<p className="mt-6 text-sm text-slate-700">
										{letter.tempatTanggalSurat}
									</p>

									<p className="mt-6 text-sm leading-7 text-slate-800">
										{letter.pembukaPenandatangan}
									</p>
									<IdentityList rows={letter.identitasPenandatangan} />

									<p className="mt-5 text-sm leading-7 text-slate-800">
										{letter.pembukaKaryawan}
									</p>
									<IdentityList rows={letter.identitasKaryawan} />

									{letter.isi.map((paragraph, index) => (
										<p
											key={paragraph}
											className={`text-sm leading-7 text-slate-800 [overflow-wrap:anywhere] ${index === 0 ? "mt-5" : "mt-3"}`}
										>
											{paragraph}
										</p>
									))}

									<div className="mt-10 w-full break-words text-sm text-slate-800 sm:ml-auto sm:w-64 [overflow-wrap:anywhere]">
										<p>Hormat kami,</p>
										<p className="mt-1 font-semibold">
											{letter.perusahaan.nama}
										</p>
										<div className="mt-10 border-t border-slate-300 pt-1">
											<p className="font-semibold">
												{letter.penandatangan.nama}
											</p>
											<p>{letter.penandatangan.jabatan}</p>
										</div>
									</div>
								</article>
							) : (
								<div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600 print:hidden">
									Lengkapi field wajib untuk melihat pratinjau surat.
								</div>
							)}

							<div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 print:hidden">
								<h2 className="text-base font-bold text-slate-900">
									Butuh data karyawan rapi untuk menerbitkan surat?
								</h2>
								<p className="mt-2 text-sm text-slate-600">
									Omniflow HRIS menyimpan data karyawan dan status kerja,
									sehingga tim HR tidak perlu menyalin ulang data setiap kali
									membuat surat.
								</p>
								<div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
									<Link
										to="/id/modules/hris"
										className="text-blue-700 hover:underline"
									>
										Pelajari Omniflow HRIS
									</Link>
									<Link
										to="/id/tools/slip-gaji-online"
										className="text-slate-600 hover:text-blue-700 hover:underline"
									>
										Buat Slip Gaji
									</Link>
									<Link
										to="/id/tools/kalkulator-thr"
										className="text-slate-600 hover:text-blue-700 hover:underline"
									>
										Buka Kalkulator THR
									</Link>
									<Link
										to="/id/tools/surat-pengunduran-diri"
										className="text-slate-600 hover:text-blue-700 hover:underline"
									>
										Buat Surat Pengunduran Diri
									</Link>
								</div>
								<p className="mt-4 text-xs leading-6 text-slate-500">
									Surat ini disusun otomatis dari data yang Anda isi. Isi surat
									dan penggunaannya menjadi tanggung jawab perusahaan. Periksa
									kembali sebelum ditandatangani.
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
