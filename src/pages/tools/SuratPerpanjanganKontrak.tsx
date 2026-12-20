import {
	AlertTriangle,
	ArrowLeft,
	FileText,
	Printer,
	ShieldCheck,
} from "lucide-react";
import { useEffect, useMemo, useState, type InputHTMLAttributes } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";
import {
	akhirPerpanjanganSatuTahun,
	buildContractExtensionLetter,
	type ContractExtensionInput,
	type ContractExtensionLetter,
	type JenisSuratKontrak,
} from "../../lib/tools/contract-extension-letter";
import { formatTanggalIndonesia } from "../../lib/tools/employment-letter";

const ROUTE = "/id/tools/surat-perpanjangan-kontrak";

const EXAMPLE_INPUT: ContractExtensionInput = {
	jenis: "perpanjang",
	namaPerusahaan: "PT Contoh Maju Bersama",
	alamatPerusahaan: "Jl. Contoh Raya No. 10, Jakarta Barat",
	nomorSurat: "012/HRD/I/2027",
	tempatSurat: "Jakarta",
	tanggalSurat: "2027-01-04",
	namaKaryawan: "Budi Santoso",
	jabatan: "Staf Gudang",
	nomorIndukKaryawan: "EMP-001",
	tanggalBerakhir: "2027-01-31",
	perpanjanganKe: 1,
	perpanjanganBerakhir: "2028-01-31",
	batasKonfirmasi: "2027-01-15",
	sertakanKompensasi: true,
	mintaSerahTerima: true,
	namaPenandatangan: "Siti Rahma",
	jabatanPenandatangan: "Manajer HRD",
};

const EXAMPLES: Record<JenisSuratKontrak, ContractExtensionLetter | null> = {
	perpanjang: buildContractExtensionLetter(EXAMPLE_INPUT).letter,
	"tidak-diperpanjang": buildContractExtensionLetter({
		...EXAMPLE_INPUT,
		jenis: "tidak-diperpanjang",
nomorSurat: "013/HRD/I/2027",
	}).letter,
	lamaran: buildContractExtensionLetter({
		...EXAMPLE_INPUT,
		jenis: "lamaran",
		tanggalSurat: "2027-01-10",
		namaPenandatangan: "",
	}).letter,
};

const JENIS_LABEL: Record<JenisSuratKontrak, string> = {
	perpanjang: "Kontrak diperpanjang",
	"tidak-diperpanjang": "Kontrak tidak diperpanjang",
	lamaran: "Permohonan dari karyawan",
};

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
	id: string;
	label: string;
	optional?: boolean;
}

function TextField({ id, label, optional, ...props }: TextFieldProps) {
	return (
		<div>
			<label
				htmlFor={id}
				className="block text-xs font-semibold text-slate-600"
			>
				{label}
				{optional ? " (opsional)" : ""}
			</label>
			<input
				id={id}
				type="text"
				className="form-input mt-1 !px-4 !py-2.5 text-sm"
				{...props}
			/>
		</div>
	);
}

function LetterDocument({
	letter,
	testId,
}: {
	letter: ContractExtensionLetter;
	testId: string;
}) {
	return (
		<article
			data-testid={testId}
			className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-lg sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
		>
{letter.kopSurat && (
				<header className="mb-6 border-b-2 border-slate-900 pb-4">
					<p className="break-words text-lg font-bold uppercase tracking-wide [overflow-wrap:anywhere]">
						{letter.perusahaan}
					</p>
					{letter.alamatPerusahaan && (
						<p className="mt-1 break-words text-sm text-slate-600 [overflow-wrap:anywhere]">
							{letter.alamatPerusahaan}
						</p>
					)}
				</header>
			)}

			<p className="text-sm text-slate-700 sm:text-right">
				{letter.tempatTanggalSurat}
			</p>
			<div className="mt-6 text-sm leading-7 text-slate-800">
				{letter.nomorSurat && <p>Nomor: {letter.nomorSurat}</p>}
				<p className="font-semibold">Perihal: {letter.perihal}</p>
			</div>

			<div className="mt-5 break-words text-sm leading-7 text-slate-800 [overflow-wrap:anywhere]">
<p>Kepada Yth.</p>
				{letter.penerimaBaris.map((baris, index) => (
					<p key={baris} className={index === 0 ? "font-semibold" : undefined}>
						{baris}
					</p>
				))}
			</div>

			{letter.salamPembuka && (
				<p className="mt-5 text-sm leading-7 text-slate-800">
					{letter.salamPembuka}
				</p>
			)}

			{letter.isi.map((paragraph, index) => (
				<p
					key={paragraph}
					className={`text-sm leading-7 text-slate-800 [overflow-wrap:anywhere] ${index === 0 ? "mt-5" : "mt-3"}`}
				>
					{paragraph}
				</p>
			))}

			<div className="mt-10 w-full break-words text-sm text-slate-800 sm:ml-auto sm:w-64 [overflow-wrap:anywhere]">
<p>{letter.salamPenutup}</p>
				{letter.organisasiPenutup && <p>{letter.organisasiPenutup}</p>}
				<div className="mt-16 border-t border-slate-300 pt-1">
					<p className="font-semibold">{letter.penandatangan.nama}</p>
					<p>{letter.penandatangan.jabatan}</p>
				</div>
			</div>
		</article>
	);
}

function DateField({
	id,
	label,
	value,
	optional,
	onChange,
}: {
	id: string;
	label: string;
	value: string;
	optional?: boolean;
	onChange: (value: string) => void;
}) {
	return (
		<div>
			<label
				htmlFor={id}
				className="block text-xs font-semibold text-slate-600"
			>
				{label}
				{optional ? " (opsional)" : ""}
			</label>
			<input
				id={id}
				type="date"
				value={value}
				onChange={(event) => onChange(event.target.value)}
				className="form-input mt-1 !px-4 !py-2.5 text-sm"
			/>
		</div>
	);
}

export default function SuratPerpanjanganKontrakPage() {
	const [form, setForm] = useState<ContractExtensionInput>({
		...EXAMPLE_INPUT,
		batasKonfirmasi: "",
	});
	const result = useMemo(() => buildContractExtensionLetter(form), [form]);
	const letter = result.letter;
const perpanjang = form.jenis === "perpanjang";
	const lamaran = form.jenis === "lamaran";
	const adaPerpanjangan = perpanjang || lamaran;

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	function updateField<K extends keyof ContractExtensionInput>(
		key: K,
		value: ContractExtensionInput[K]
	) {
		setForm((current) => ({ ...current, [key]: value }));
	}

	function updateTanggalBerakhir(value: string) {
		setForm((current) => {
			const autoLama = akhirPerpanjanganSatuTahun(current.tanggalBerakhir);
			const ikutOtomatis =
				current.perpanjanganBerakhir === "" ||
				current.perpanjanganBerakhir === autoLama;
			const autoBaru = akhirPerpanjanganSatuTahun(value);
			return {
				...current,
				tanggalBerakhir: value,
				perpanjanganBerakhir:
					ikutOtomatis && autoBaru ? autoBaru : current.perpanjanganBerakhir,
			};
		});
	}

	return (
		<>
			<SEOHead
				title="Surat Perpanjangan Kontrak Kerja PKWT | Generator Gratis"
description="Buat surat perpanjangan kontrak kerja, surat kontrak tidak diperpanjang, atau surat permohonan perpanjang kontrak dari karyawan PKWT. Cek batas 7 hari, lalu cetak atau simpan PDF."
				keywords="surat perpanjang kontrak kerja, surat perpanjangan kontrak kerja, contoh surat perpanjangan kontrak, surat tidak perpanjang kontrak kerja, surat lamaran perpanjang kontrak, surat permohonan perpanjangan kontrak kerja, perpanjangan pkwt"
				type="website"
			/>
			<script type="application/ld+json">
				{JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Generator Surat Perpanjangan Kontrak Kerja Omniflow",
					url: `https://omniflow.id${ROUTE}`,
					inLanguage: "id",
					description:
"Generator surat pemberitahuan perpanjangan atau berakhirnya PKWT dan surat permohonan perpanjangan dari karyawan, dengan pengecekan batas pemberitahuan dan pilihan cetak atau simpan PDF.",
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
							Kembali ke Tools Gratis
						</Link>

						<div className="mt-6 max-w-3xl">
							<span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3.5 py-1 text-xs font-semibold text-blue-700">
								<FileText className="h-3.5 w-3.5" />
								Gratis · UU 27/2026
							</span>
							<h1 className="mt-4 text-slate-900">
								Surat Perpanjangan Kontrak Kerja (PKWT)
							</h1>
							<p className="mt-4 text-lg text-slate-600">
Buat surat pemberitahuan perpanjangan kontrak, surat kontrak
								tidak diperpanjang, atau surat permohonan perpanjangan dari
								karyawan PKWT. Generator ini mengecek
								batas pemberitahuan 7 hari dan batas 1 tahun per perpanjangan,
								lalu surat bisa dicetak atau disimpan sebagai PDF.
							</p>
						</div>
					</div>

					<div className="mt-10 grid grid-cols-1 gap-8 xl:grid-cols-12 print:mt-0 print:block">
						<div className="space-y-6 xl:col-span-5 print:hidden">
							<section className="card-feature" aria-labelledby="letter-type">
								<h2
									id="letter-type"
									className="text-lg font-bold text-slate-900"
								>
									Jenis Surat
								</h2>
<fieldset className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
									<legend className="sr-only">Jenis surat</legend>
									{(Object.keys(JENIS_LABEL) as JenisSuratKontrak[]).map(
										(jenis) => (
											<label
												key={jenis}
												className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${form.jenis === jenis ? "border-blue-600 bg-blue-50 text-blue-800" : "border-slate-200 bg-white text-slate-700"}`}
											>
												<input
													type="radio"
													name="jenis-surat"
													value={jenis}
													checked={form.jenis === jenis}
													onChange={() => updateField("jenis", jenis)}
													className="h-4 w-4 border-slate-300 text-blue-600 focus:ring-blue-600"
												/>
												{JENIS_LABEL[jenis]}
											</label>
										)
									)}
								</fieldset>
							</section>

							<section className="card-feature" aria-labelledby="company-data">
								<h2
									id="company-data"
									className="text-lg font-bold text-slate-900"
								>
									Perusahaan dan Surat
								</h2>
								<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
									<div className="sm:col-span-2">
										<TextField
											id="company-name"
											label="Nama Perusahaan"
											value={form.namaPerusahaan}
											onChange={(event) =>
												updateField("namaPerusahaan", event.target.value)
											}
										/>
									</div>
									<div className="sm:col-span-2">
										<TextField
											id="company-address"
											label="Alamat Perusahaan"
											optional
											value={form.alamatPerusahaan ?? ""}
											onChange={(event) =>
												updateField("alamatPerusahaan", event.target.value)
											}
										/>
									</div>
{!lamaran && (
									<div className="sm:col-span-2">
										<TextField
											id="letter-number"
											label="Nomor Surat"
											optional
											value={form.nomorSurat ?? ""}
											onChange={(event) =>
updateField("nomorSurat", event.target.value)
											}
										/>
									</div>
									)}
									<TextField
										id="letter-place"
										label="Tempat Surat"
										value={form.tempatSurat}
										onChange={(event) =>
											updateField("tempatSurat", event.target.value)
										}
									/>
									<DateField
										id="letter-date"
										label="Tanggal Surat"
										value={form.tanggalSurat}
										onChange={(value) => updateField("tanggalSurat", value)}
									/>
									<TextField
										id="signer-name"
label={lamaran ? "Nama Penerima Surat" : "Nama Penanda Tangan"}
										optional={lamaran}
										value={form.namaPenandatangan}
										onChange={(event) =>
											updateField("namaPenandatangan", event.target.value)
										}
									/>
									<TextField
										id="signer-title"
label={
											lamaran ? "Jabatan Penerima Surat" : "Jabatan Penanda Tangan"
										}
										value={form.jabatanPenandatangan}
										onChange={(event) =>
											updateField("jabatanPenandatangan", event.target.value)
										}
									/>
								</div>
							</section>

							<section className="card-feature" aria-labelledby="contract-data">
								<h2
									id="contract-data"
									className="text-lg font-bold text-slate-900"
								>
									Karyawan dan Kontrak
								</h2>
								<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
									<TextField
										id="employee-name"
										label="Nama Karyawan"
										value={form.namaKaryawan}
										onChange={(event) =>
											updateField("namaKaryawan", event.target.value)
										}
									/>
									<TextField
										id="employee-title"
										label="Jabatan"
										value={form.jabatan}
										onChange={(event) =>
											updateField("jabatan", event.target.value)
										}
									/>
									<TextField
										id="employee-id"
										label="Nomor Induk Karyawan"
										optional
										value={form.nomorIndukKaryawan ?? ""}
										onChange={(event) =>
											updateField("nomorIndukKaryawan", event.target.value)
										}
									/>
									<DateField
										id="contract-end"
										label="PKWT Berakhir"
										value={form.tanggalBerakhir}
										onChange={updateTanggalBerakhir}
									/>
{adaPerpanjangan && (
										<>
											<div>
												<label
													htmlFor="extension-number"
													className="block text-xs font-semibold text-slate-600"
												>
													Perpanjangan Ke
												</label>
												<select
													id="extension-number"
													value={form.perpanjanganKe}
													onChange={(event) =>
														updateField(
															"perpanjanganKe",
															event.target.value === "2" ? 2 : 1
														)
													}
													className="form-input mt-1 !px-4 !py-2.5 text-sm"
												>
													<option value={1}>Pertama</option>
													<option value={2}>Kedua</option>
												</select>
											</div>
											<DateField
												id="extension-end"
												label="Perpanjangan Berakhir"
												value={form.perpanjanganBerakhir}
												onChange={(value) =>
													updateField("perpanjanganBerakhir", value)
												}
											/>
{perpanjang && (
											<div className="sm:col-span-2">
												<DateField
													id="confirmation-deadline"
													label="Batas Konfirmasi Karyawan"
													optional
													value={form.batasKonfirmasi ?? ""}
													onChange={(value) =>
updateField("batasKonfirmasi", value)
													}
												/>
											</div>
											)}
										</>
									)}
									<label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-slate-700 sm:col-span-2">
										<input
											type="checkbox"
											checked={form.sertakanKompensasi}
											onChange={(event) =>
												updateField("sertakanKompensasi", event.target.checked)
											}
											className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
										/>
<span>
											{lamaran
												? "Sertakan permohonan pembayaran uang kompensasi"
												: "Sertakan kalimat pembayaran uang kompensasi"}
										</span>
									</label>
{form.jenis === "tidak-diperpanjang" && (
										<label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-slate-700 sm:col-span-2">
											<input
												type="checkbox"
												checked={form.mintaSerahTerima}
												onChange={(event) =>
													updateField("mintaSerahTerima", event.target.checked)
												}
												className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
											/>
											<span>Minta serah terima pekerjaan dan inventaris</span>
										</label>
									)}
								</div>
								<p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
									<ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
									Data hanya diproses di browser Anda dan tidak dikirim ke
									server.
								</p>
							</section>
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

							{letter && result.batasPemberitahuan && (
								<output className="mb-4 block rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-slate-700 print:hidden">
									<span className="block font-semibold text-slate-900">
										Surat bertanggal {result.hariSebelumBerakhir} hari sebelum
										PKWT berakhir
									</span>
									{perpanjang && (
										<span className="mt-1 block">
Batas pemberitahuan rencana perpanjangan:{" "}
											{formatTanggalIndonesia(result.batasPemberitahuan)}.
										</span>
									)}
									{lamaran && (
										<span className="mt-1 block">
											Kirim sebelum{" "}
											{formatTanggalIndonesia(result.batasPemberitahuan)} agar
											perusahaan sempat memberi pemberitahuan tertulis 7 hari
											sebelum PKWT berakhir (Pasal 82 ayat 3).
										</span>
									)}
								</output>
							)}

							{result.warnings.map((warning) => (
								<output
									key={warning.code}
									className="mb-4 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 print:hidden"
								>
									<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
									<span>{warning.message}</span>
								</output>
							))}

							<div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
								<p className="text-sm font-semibold text-slate-600">
									Pratinjau Surat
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
								<LetterDocument
									letter={letter}
									testId="contract-extension-preview"
								/>
							) : (
								<div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600 print:hidden">
									Lengkapi field wajib untuk melihat pratinjau surat.
								</div>
							)}
						</div>
					</div>

					<div className="mt-16 space-y-16 print:hidden">
						<section aria-labelledby="extension-example">
							<div className="max-w-3xl">
								<h2
									id="extension-example"
									className="text-2xl font-bold text-slate-900"
								>
									Contoh surat perpanjangan kontrak kerja
								</h2>
								<p className="mt-3 text-slate-600">
									Contoh berikut memakai data fiktif: pemberitahuan perpanjangan
									pertama selama 12 bulan, dikirim 27 hari sebelum PKWT
									berakhir.
								</p>
							</div>
							<div className="mt-6">
								{EXAMPLES.perpanjang && (
									<LetterDocument
										letter={EXAMPLES.perpanjang}
										testId="contract-extension-example"
									/>
								)}
							</div>
						</section>

						<section aria-labelledby="non-renewal-example">
							<div className="max-w-3xl">
								<h2
									id="non-renewal-example"
									className="text-2xl font-bold text-slate-900"
								>
									Contoh surat kontrak kerja tidak diperpanjang
								</h2>
								<p className="mt-3 text-slate-600">
									Untuk karyawan yang kontraknya selesai, surat menyebut tanggal
									berakhirnya hubungan kerja, serah terima, dan uang kompensasi.
								</p>
							</div>
							<div className="mt-6">
								{EXAMPLES["tidak-diperpanjang"] && (
									<LetterDocument
										letter={EXAMPLES["tidak-diperpanjang"]}
										testId="contract-non-renewal-example"
									/>
								)}
							</div>
						</section>

<section aria-labelledby="request-example">
							<div className="max-w-3xl">
								<h2
									id="request-example"
									className="text-2xl font-bold text-slate-900"
								>
									Contoh surat permohonan perpanjangan kontrak dari karyawan
								</h2>
								<p className="mt-3 text-slate-600">
									Karyawan PKWT yang ingin kontraknya diperpanjang dapat
									mengajukan surat permohonan kepada HRD. Surat ini juga dikenal
									sebagai surat lamaran perpanjang kontrak.
								</p>
							</div>
							<div className="mt-6">
								{EXAMPLES.lamaran && (
									<LetterDocument
										letter={EXAMPLES.lamaran}
										testId="contract-request-example"
									/>
								)}
							</div>
						</section>

						<section className="max-w-3xl" aria-labelledby="extension-rules">
							<h2
								id="extension-rules"
								className="text-2xl font-bold text-slate-900"
							>
								Aturan perpanjangan kontrak menurut UU 27/2026
							</h2>
							<ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
								<li>
									PKWT paling lama 2 tahun dan hanya dapat diperpanjang 2 kali,
									masing-masing paling lama 1 tahun (Pasal 82 ayat 2).
								</li>
								<li>
									Pemberi kerja yang akan memperpanjang PKWT wajib
									memberitahukan rencana itu secara tertulis kepada pekerja
									paling lambat 7 hari sebelum PKWT berakhir (Pasal 82 ayat 3).
								</li>
								<li>
									Perjanjian perpanjangannya sendiri tetap dibuat tertulis dalam
									bahasa Indonesia dan huruf latin (Pasal 83), lalu dicatatkan
									paling lambat 3 hari kerja sejak ditandatangani (Pasal 87 ayat
									3).
								</li>
								<li>
									Uang kompensasi dibayar untuk setiap periode PKWT yang
									selesai, termasuk periode sebelum perpanjangan (Pasal 88 UU
									27/2026, PP 35/2021 Pasal 15).
								</li>
							</ul>
							<p className="mt-4 text-sm text-slate-500">
								Ringkasan pasal PKWT lainnya ada di artikel{" "}
								<Link
									to="/id/blog/aturan-pkwt-uu-27-2026"
									className="font-semibold text-blue-700 hover:underline"
								>
									aturan PKWT terbaru UU Pelindungan Ketenagakerjaan
								</Link>
								.
							</p>
						</section>

						<section className="max-w-3xl" aria-labelledby="extension-faq">
							<h2
								id="extension-faq"
								className="text-2xl font-bold text-slate-900"
							>
								Pertanyaan tentang surat perpanjangan kontrak
							</h2>
							<div className="mt-6 space-y-6">
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Kapan surat perpanjangan kontrak harus diberikan?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Paling lambat 7 hari sebelum PKWT berakhir. Untuk kontrak
										yang berakhir 31 Januari, surat diberikan paling lambat 24
										Januari.
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Berapa kali kontrak kerja boleh diperpanjang?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Paling banyak 2 kali, masing-masing paling lama 1 tahun,
										setelah PKWT awal paling lama 2 tahun. Totalnya paling lama
										4 tahun.
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Apakah karyawan yang kontraknya tidak diperpanjang dapat
										kompensasi?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Ya. Uang kompensasi dibayar saat PKWT berakhir, sesuai masa
										kerja. Hitung jumlahnya dengan{" "}
										<Link
											to="/id/tools/kalkulator-kompensasi-pkwt"
											className="font-semibold text-blue-700 hover:underline"
										>
											kalkulator kompensasi PKWT
										</Link>
										.
									</p>
								</article>
<article>
								<h3 className="text-lg font-semibold text-slate-900">
									Bagaimana karyawan mengajukan perpanjangan kontrak?
								</h3>
								<p className="mt-2 leading-7 text-slate-600">
									Pilih jenis surat Permohonan dari karyawan, lalu isi tanggal
									berakhir PKWT dan jangka waktu perpanjangan yang diminta.
									Keputusan tetap ada pada perusahaan, dan perpanjangan paling
									lama 1 tahun setiap kali.
								</p>
							</article>
							<article>
								<h3 className="text-lg font-semibold text-slate-900">
									Apakah surat ini sudah menjadi perjanjian perpanjangan?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Belum. Surat ini memberitahukan rencana perpanjangan.
										Perpanjangannya tetap dibuat sebagai perjanjian kerja
										tertulis yang ditandatangani kedua belah pihak.
									</p>
								</article>
							</div>
						</section>

						<section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
							<h2 className="text-2xl font-bold text-slate-900">
								Lanjutkan kebutuhan HR Anda
							</h2>
							<p className="mt-2 max-w-3xl text-slate-600">
								Hitung kewajiban di akhir kontrak, atau simpan tanggal berakhir
								setiap PKWT di Omniflow HRIS bersama data payroll.
							</p>
							<div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
								<Link
									to="/id/tools/kalkulator-kompensasi-pkwt"
									className="text-blue-700 hover:underline"
								>
									Hitung Kompensasi PKWT
								</Link>
								<Link
									to="/id/blog/pkwt-dan-pkwtt"
									className="text-blue-700 hover:underline"
								>
									Baca perbedaan PKWT dan PKWTT
								</Link>
								<Link
									to="/id/tools/surat-keterangan-kerja"
									className="text-blue-700 hover:underline"
								>
									Buat Surat Keterangan Kerja
								</Link>
								<Link
									to="/id/modules/hris"
									className="text-blue-700 hover:underline"
								>
									Pelajari Omniflow HRIS
								</Link>
							</div>
						</section>
					</div>
				</div>
			</div>
		</>
	);
}
