import { Printer } from "lucide-react";
import { useMemo, useState } from "react";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import {
	buildEmploymentLetter,
	type EmploymentStatus,
	type LetterIdentityRow,
} from "../../lib/tools/employment-letter";
import {
	LetterErrors,
	ToolDisclosure,
	ToolForm,
	ToolPage,
	ToolPeek,
	ToolWorkspace,
} from "./ToolLayout";

const TODAY = "2026-12-20";

const PAKLARING_EXAMPLE = buildEmploymentLetter({
	namaPerusahaan: "PT Contoh Maju Bersama",
	alamatPerusahaan: "Jl. Contoh Raya No. 10",
	kotaPerusahaan: "Jakarta Barat",
	namaPenandatangan: "Rina Kartika",
	jabatanPenandatangan: "Manager HRD",
	namaKaryawan: "Budi Santoso",
	jabatanKaryawan: "Staf Operasional",
	tanggalMulaiKerja: "2024-02-01",
	status: "sudah-berhenti",
	tanggalBerhenti: "2026-11-30",
	tempatSurat: "Jakarta",
	tanggalSurat: TODAY,
}).letter;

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

	const clearExample = () => {
		for (const clear of [
			setNamaPerusahaan,
			setAlamatPerusahaan,
			setKotaPerusahaan,
			setNamaPenandatangan,
			setJabatanPenandatangan,
			setNamaKaryawan,
			setJabatanKaryawan,
			setNomorIndukKaryawan,
			setTanggalMulaiKerja,
			setTanggalBerhenti,
			setKeperluan,
			setNomorSurat,
			setTempatSurat,
			setTanggalSurat,
		]) {
			clear("");
		}
	};

	return (
		<>
			<SEOHead
				title="Contoh Surat Paklaring dan Surat Keterangan Kerja"
				description="Template surat keterangan kerja untuk karyawan aktif dan contoh surat paklaring untuk yang sudah berhenti. Isi datanya, lalu cetak atau simpan PDF."
				keywords="contoh surat paklaring, paklaring, surat keterangan kerja, template surat keterangan kerja, contoh surat keterangan kerja"
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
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
			/>

			<ToolPage
				path="/id/tools/surat-keterangan-kerja"
				title="Surat Keterangan Kerja dan Paklaring"
				printable
				art={{
					name: "surat-serah-terima",
					alt: "Staf HR menyerahkan surat kerja kepada karyawan",
					compact: true,
				}}
				intro="Isi datanya, periksa pratinjau, lalu cetak atau simpan sebagai PDF. Untuk paklaring, ubah status karyawan menjadi sudah berhenti."
				promo={{
					title: "Butuh data karyawan rapi untuk menerbitkan surat?",
					text: "Omniflow HRIS menyimpan data karyawan dan status kerja, sehingga tim HR tidak perlu menyalin ulang data setiap kali membuat surat.",
				}}
			>
				<ToolWorkspace>
					<ToolForm printable onClear={clearExample}>
						<section>
							<h2>Perusahaan</h2>
							<div className="tool-fields">
								<div>
									<label htmlFor="company-name" className="tool-label">
										Nama Perusahaan
									</label>
									<input
										id="company-name"
										type="text"
										value={namaPerusahaan}
										onChange={(e) => setNamaPerusahaan(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div>
									<label htmlFor="company-address" className="tool-label">
										Alamat Perusahaan
									</label>
									<input
										id="company-address"
										type="text"
										value={alamatPerusahaan}
										onChange={(e) => setAlamatPerusahaan(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div>
									<label htmlFor="company-city" className="tool-label">
										Kota Perusahaan
									</label>
									<input
										id="company-city"
										type="text"
										value={kotaPerusahaan}
										onChange={(e) => setKotaPerusahaan(e.target.value)}
										className="tool-input"
									/>
								</div>
							</div>
						</section>

						<section>
							<h2>Penandatangan</h2>
							<div className="tool-fields">
								<div>
									<label htmlFor="signer-name" className="tool-label">
										Nama Penandatangan
									</label>
									<input
										id="signer-name"
										type="text"
										value={namaPenandatangan}
										onChange={(e) => setNamaPenandatangan(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div>
									<label htmlFor="signer-title" className="tool-label">
										Jabatan Penandatangan
									</label>
									<input
										id="signer-title"
										type="text"
										value={jabatanPenandatangan}
										onChange={(e) => setJabatanPenandatangan(e.target.value)}
										className="tool-input"
									/>
								</div>
							</div>
						</section>

						<section>
							<h2>Data Karyawan</h2>
							<div className="tool-fields">
								<div>
									<label htmlFor="employee-name" className="tool-label">
										Nama Karyawan
									</label>
									<input
										id="employee-name"
										type="text"
										value={namaKaryawan}
										onChange={(e) => setNamaKaryawan(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div>
									<label htmlFor="employee-title" className="tool-label">
										Jabatan Karyawan
									</label>
									<input
										id="employee-title"
										type="text"
										value={jabatanKaryawan}
										onChange={(e) => setJabatanKaryawan(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div>
									<label htmlFor="employee-id" className="tool-label">
										Nomor Induk Karyawan (opsional)
									</label>
									<input
										id="employee-id"
										type="text"
										value={nomorIndukKaryawan}
										onChange={(e) => setNomorIndukKaryawan(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div>
									<label htmlFor="start-date" className="tool-label">
										Tanggal Mulai Kerja
									</label>
									<input
										id="start-date"
										type="date"
										value={tanggalMulaiKerja}
										onChange={(e) => setTanggalMulaiKerja(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div className="sm:col-span-2">
									<label htmlFor="employment-status" className="tool-label">
										Status Karyawan
									</label>
									<select
										id="employment-status"
										value={status}
										onChange={(e) =>
											setStatus(e.target.value as EmploymentStatus)
										}
										className="tool-input"
									>
										<option value="masih-bekerja">Masih bekerja</option>
										<option value="sudah-berhenti">
											Sudah berhenti (paklaring)
										</option>
									</select>
								</div>
								{status === "sudah-berhenti" && (
									<div className="sm:col-span-2">
										<label htmlFor="end-date" className="tool-label">
											Tanggal Berhenti Kerja
										</label>
										<input
											id="end-date"
											type="date"
											value={tanggalBerhenti}
											onChange={(e) => setTanggalBerhenti(e.target.value)}
											className="tool-input"
										/>
									</div>
								)}
							</div>
						</section>

						<section>
							<h2>Detail Surat</h2>
							<div className="tool-fields">
								<div>
									<label htmlFor="letter-number" className="tool-label">
										Nomor Surat (opsional)
									</label>
									<input
										id="letter-number"
										type="text"
										value={nomorSurat}
										onChange={(e) => setNomorSurat(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div>
									<label htmlFor="purpose" className="tool-label">
										Keperluan (opsional)
									</label>
									<input
										id="purpose"
										type="text"
										value={keperluan}
										onChange={(e) => setKeperluan(e.target.value)}
										placeholder="Contoh: pengajuan kredit"
										className="tool-input"
									/>
								</div>
								<div>
									<label htmlFor="letter-place" className="tool-label">
										Tempat Surat
									</label>
									<input
										id="letter-place"
										type="text"
										value={tempatSurat}
										onChange={(e) => setTempatSurat(e.target.value)}
										className="tool-input"
									/>
								</div>
								<div>
									<label htmlFor="letter-date" className="tool-label">
										Tanggal Surat
									</label>
									<input
										id="letter-date"
										type="date"
										value={tanggalSurat}
										onChange={(e) => setTanggalSurat(e.target.value)}
										className="tool-input"
									/>
								</div>
							</div>
						</section>
						<p className="tool-note">
							Surat ini disusun otomatis dari data yang Anda isi. Isi surat dan
							penggunaannya menjadi tanggung jawab perusahaan. Periksa kembali
							sebelum ditandatangani.
						</p>
					</ToolForm>

					<div className="tool-result" id="hasil">
						<ToolPeek
							label="Surat keterangan kerja"
							value={letter ? "Siap dicetak" : "Belum lengkap"}
							action="Lihat surat"
						/>
						{result.status === "invalid" && (
							<LetterErrors errors={result.errors} />
						)}

						<div className="mb-3 flex flex-wrap items-center justify-between gap-3 print:hidden">
							<p className="font-semibold text-slate-900">
								Pratinjau Surat Keterangan Kerja
							</p>
							<button
								type="button"
								disabled={result.status === "invalid"}
								onClick={() => window.print()}
								className="tool-btn-primary"
							>
								<Printer className="h-4 w-4" />
								Cetak / Simpan PDF
							</button>
						</div>

						{letter ? (
							<article
								data-testid="employment-letter-preview"
								className="tool-sheet"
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

								<p className="mt-6 text-sm leading-6 print:leading-7 text-slate-800">
									{letter.pembukaPenandatangan}
								</p>
								<IdentityList rows={letter.identitasPenandatangan} />

								<p className="mt-5 text-sm leading-6 print:leading-7 text-slate-800">
									{letter.pembukaKaryawan}
								</p>
								<IdentityList rows={letter.identitasKaryawan} />

								{letter.isi.map((paragraph, index) => (
									<p
										key={paragraph}
										className={`text-sm leading-6 print:leading-7 text-slate-800 [overflow-wrap:anywhere] ${index === 0 ? "mt-5" : "mt-3"}`}
									>
										{paragraph}
									</p>
								))}

								<div className="mt-10 w-full break-words text-sm text-slate-800 sm:ml-auto sm:w-64 [overflow-wrap:anywhere]">
									<p>Hormat kami,</p>
									<p className="mt-1 font-semibold">{letter.perusahaan.nama}</p>
									<div className="mt-10 border-t border-slate-300 pt-1">
										<p className="font-semibold">{letter.penandatangan.nama}</p>
										<p>{letter.penandatangan.jabatan}</p>
									</div>
								</div>
							</article>
						) : (
							<div className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-center print:hidden">
								Pratinjau surat muncul di sini setelah isian lengkap.
							</div>
						)}
					</div>
				</ToolWorkspace>
				<div className="tool-section tool-disclosures print:hidden">
					<ToolDisclosure title="Contoh surat paklaring">
						<p>
							Paklaring menerangkan bahwa seseorang pernah bekerja di perusahaan
							dan sudah berhenti. Contoh isi dengan data fiktif:
						</p>
						{PAKLARING_EXAMPLE && (
							<blockquote className="border-l-2 border-slate-300 pl-4 whitespace-pre-line [overflow-wrap:anywhere]">
								{PAKLARING_EXAMPLE.isi.slice(0, 2).join("\n\n")}
							</blockquote>
						)}
						<p>
							Untuk membuatnya, pilih status sudah berhenti di formulir, lalu isi
							tanggal berhentinya.
						</p>
					</ToolDisclosure>
					<ToolDisclosure title="Beda paklaring dan surat keterangan kerja">
						<p>
							Surat keterangan kerja dipakai saat karyawan masih bekerja,
							misalnya untuk pengajuan kredit. Paklaring terbit setelah hubungan
							kerja berakhir. Karyawan yang baru akan berhenti menulis{" "}
							<Link to="/id/tools/surat-pengunduran-diri" className="tool-link">
								surat resign
							</Link>{" "}
							lebih dulu.
						</p>
					</ToolDisclosure>
				</div>
			</ToolPage>
		</>
	);
}
