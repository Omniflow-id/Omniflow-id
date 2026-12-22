import { AlertTriangle, Printer } from "lucide-react";
import { type InputHTMLAttributes, useMemo, useState } from "react";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import {
	akhirPerpanjanganSatuTahun,
	buildContractExtensionLetter,
	type ContractExtensionInput,
	type ContractExtensionLetter,
	type JenisSuratKontrak,
} from "../../lib/tools/contract-extension-letter";
import { formatTanggalIndonesia } from "../../lib/tools/employment-letter";
import { ToolFaq, ToolForm, ToolPage, ToolWorkspace } from "./ToolLayout";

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
			<label htmlFor={id} className="tool-label">
				{label}
				{optional ? " (opsional)" : ""}
			</label>
			<input id={id} type="text" className="tool-input" {...props} />
		</div>
	);
}

function LetterDocument({
	letter,
	testId,
	compact = false,
}: {
	letter: ContractExtensionLetter;
	testId: string;
	compact?: boolean;
}) {
	return (
		<article
			data-testid={testId}
			className={`tool-sheet ${compact ? "tool-sheet-sm" : ""}`}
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
			<div className="mt-6 text-sm leading-6 print:leading-7 text-slate-800">
				{letter.nomorSurat && <p>Nomor: {letter.nomorSurat}</p>}
				<p className="font-semibold">Perihal: {letter.perihal}</p>
			</div>

			<div className="mt-5 break-words text-sm leading-6 print:leading-7 text-slate-800 [overflow-wrap:anywhere]">
				<p>Kepada Yth.</p>
				{letter.penerimaBaris.map((baris, index) => (
					<p key={baris} className={index === 0 ? "font-semibold" : undefined}>
						{baris}
					</p>
				))}
			</div>

			{letter.salamPembuka && (
				<p className="mt-5 text-sm leading-6 print:leading-7 text-slate-800">
					{letter.salamPembuka}
				</p>
			)}

			{letter.isi.map((paragraph, index) => (
				<p
					key={paragraph}
					className={`text-sm leading-6 print:leading-7 text-slate-800 [overflow-wrap:anywhere] ${index === 0 ? "mt-5" : "mt-3"}`}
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
			<label htmlFor={id} className="tool-label">
				{label}
				{optional ? " (opsional)" : ""}
			</label>
			<input
				id={id}
				type="date"
				value={value}
				onChange={(event) => onChange(event.target.value)}
				className="tool-input"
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
			<JsonLd
				json={JSON.stringify({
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
			/>

			<ToolPage
				path="/id/tools/surat-perpanjangan-kontrak"
				title="Surat Perpanjangan Kontrak Kerja (PKWT)"
				basis="UU 27/2026 Pasal 82"
				printable
				intro="Buat surat pemberitahuan perpanjangan kontrak, surat kontrak tidak diperpanjang, atau surat permohonan perpanjangan dari karyawan PKWT. Generator ini mengecek batas pemberitahuan 7 hari dan batas 1 tahun per perpanjangan, lalu surat bisa dicetak atau disimpan sebagai PDF."
				promo={{
					title: "Lanjutkan kebutuhan HR Anda",
					text: "Hitung kewajiban di akhir kontrak, atau simpan tanggal berakhir setiap PKWT di Omniflow HRIS bersama data payroll.",
					links: [
						{
							to: "/id/blog/pkwt-dan-pkwtt",
							label: "Baca perbedaan PKWT dan PKWTT",
						},
					],
				}}
			>
				<ToolWorkspace>
					<ToolForm printable>
						<section aria-labelledby="letter-type">
							<h2 id="letter-type">Jenis Surat</h2>
							<fieldset className="mt-3 grid grid-cols-1 gap-2 pb-3 sm:grid-cols-3">
								<legend className="sr-only">Jenis surat</legend>
								{(Object.keys(JENIS_LABEL) as JenisSuratKontrak[]).map(
									(jenis) => (
										<label
											key={jenis}
											className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 py-2 font-medium leading-snug ${form.jenis === jenis ? "border-blue-600 bg-blue-50 text-blue-800" : "border-slate-200 bg-white text-slate-700"}`}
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

						<section aria-labelledby="company-data">
							<h2 id="company-data">Perusahaan dan Surat</h2>
							<div className="tool-fields">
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
									label={
										lamaran ? "Nama Penerima Surat" : "Nama Penanda Tangan"
									}
									optional={lamaran}
									value={form.namaPenandatangan}
									onChange={(event) =>
										updateField("namaPenandatangan", event.target.value)
									}
								/>
								<TextField
									id="signer-title"
									label={
										lamaran
											? "Jabatan Penerima Surat"
											: "Jabatan Penanda Tangan"
									}
									value={form.jabatanPenandatangan}
									onChange={(event) =>
										updateField("jabatanPenandatangan", event.target.value)
									}
								/>
							</div>
						</section>

						<section aria-labelledby="contract-data">
							<h2 id="contract-data">Karyawan dan Kontrak</h2>
							<div className="tool-fields">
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
											<label htmlFor="extension-number" className="tool-label">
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
												className="tool-input"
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
								<label className="tool-check sm:col-span-2">
									<input
										type="checkbox"
										checked={form.sertakanKompensasi}
										onChange={(event) =>
											updateField("sertakanKompensasi", event.target.checked)
										}
									/>
									<span>
										{lamaran
											? "Sertakan permohonan pembayaran uang kompensasi"
											: "Sertakan kalimat pembayaran uang kompensasi"}
									</span>
								</label>
								{form.jenis === "tidak-diperpanjang" && (
									<label className="tool-check sm:col-span-2">
										<input
											type="checkbox"
											checked={form.mintaSerahTerima}
											onChange={(event) =>
												updateField("mintaSerahTerima", event.target.checked)
											}
										/>
										<span>Minta serah terima pekerjaan dan inventaris</span>
									</label>
								)}
							</div>
						</section>
						<div className="mt-3 space-y-2">
							{letter && result.batasPemberitahuan && (
								<output className="tool-note !mt-0 block">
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
									className="tool-note tool-note-warning !mt-0 flex gap-2"
								>
									<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
									<span>{warning.message}</span>
								</output>
							))}
						</div>
					</ToolForm>

					<div className="tool-result">
						{result.status === "invalid" && (
							<div
								role="alert"
								className="tool-note tool-note-error !mt-0 mb-3 print:hidden"
							>
								{result.message}
							</div>
						)}

						<div className="mb-3 flex flex-wrap items-center justify-between gap-3 print:hidden">
							<p className="font-semibold text-slate-900">Pratinjau Surat</p>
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
							<LetterDocument
								letter={letter}
								testId="contract-extension-preview"
							/>
						) : (
							<div className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-center print:hidden">
								Lengkapi field wajib untuk melihat pratinjau surat.
							</div>
						)}
					</div>
				</ToolWorkspace>

				<div className="print:hidden">
					<div className="tool-examples lg:grid-cols-3">
						<section aria-labelledby="extension-example">
							<h2 id="extension-example">
								Contoh surat perpanjangan kontrak kerja
							</h2>
							<p>
								Contoh berikut memakai data fiktif: pemberitahuan perpanjangan
								pertama selama 12 bulan, dikirim 27 hari sebelum PKWT berakhir.
							</p>
							{EXAMPLES.perpanjang && (
								<LetterDocument
									letter={EXAMPLES.perpanjang}
									testId="contract-extension-example"
									compact
								/>
							)}
						</section>

						<section aria-labelledby="non-renewal-example">
							<h2 id="non-renewal-example">
								Contoh surat kontrak kerja tidak diperpanjang
							</h2>
							<p>
								Untuk karyawan yang kontraknya selesai, surat menyebut tanggal
								berakhirnya hubungan kerja, serah terima, dan uang kompensasi.
							</p>
							{EXAMPLES["tidak-diperpanjang"] && (
								<LetterDocument
									letter={EXAMPLES["tidak-diperpanjang"]}
									testId="contract-non-renewal-example"
									compact
								/>
							)}
						</section>

						<section aria-labelledby="request-example">
							<h2 id="request-example">
								Contoh surat permohonan perpanjangan kontrak dari karyawan
							</h2>
							<p>
								Karyawan PKWT yang ingin kontraknya diperpanjang dapat
								mengajukan surat permohonan kepada HRD. Surat ini juga dikenal
								sebagai surat lamaran perpanjang kontrak.
							</p>
							{EXAMPLES.lamaran && (
								<LetterDocument
									letter={EXAMPLES.lamaran}
									testId="contract-request-example"
									compact
								/>
							)}
						</section>
					</div>

					<section className="tool-section" aria-labelledby="extension-rules">
						<h2 id="extension-rules">
							Aturan perpanjangan kontrak menurut UU 27/2026
						</h2>
						<ul className="tool-cells md:grid-cols-2">
							<li className="tool-cell">
								PKWT paling lama 2 tahun dan hanya dapat diperpanjang 2 kali,
								masing-masing paling lama 1 tahun (Pasal 82 ayat 2).
							</li>
							<li className="tool-cell">
								Pemberi kerja yang akan memperpanjang PKWT wajib memberitahukan
								rencana itu secara tertulis kepada pekerja paling lambat 7 hari
								sebelum PKWT berakhir (Pasal 82 ayat 3).
							</li>
							<li className="tool-cell">
								Perjanjian perpanjangannya sendiri tetap dibuat tertulis dalam
								bahasa Indonesia dan huruf latin (Pasal 83), lalu dicatatkan
								paling lambat 3 hari kerja sejak ditandatangani (Pasal 87 ayat
								3).
							</li>
							<li className="tool-cell">
								Uang kompensasi dibayar untuk setiap periode PKWT yang selesai,
								termasuk periode sebelum perpanjangan (Pasal 88 UU 27/2026, PP
								35/2021 Pasal 15).
							</li>
						</ul>
						<p className="mt-2 text-xs text-slate-500">
							Ringkasan pasal PKWT lainnya ada di artikel{" "}
							<Link to="/id/blog/aturan-pkwt-uu-27-2026" className="tool-link">
								aturan PKWT terbaru UU Pelindungan Ketenagakerjaan
							</Link>
							.
						</p>
					</section>

					<ToolFaq
						id="extension-faq"
						title="Pertanyaan tentang surat perpanjangan kontrak"
						items={[
							{
								q: "Kapan surat perpanjangan kontrak harus diberikan?",
								a: (
									<>
										Paling lambat 7 hari sebelum PKWT berakhir. Untuk kontrak
										yang berakhir 31 Januari, surat diberikan paling lambat 24
										Januari.
									</>
								),
							},
							{
								q: "Berapa kali kontrak kerja boleh diperpanjang?",
								a: (
									<>
										Paling banyak 2 kali, masing-masing paling lama 1 tahun,
										setelah PKWT awal paling lama 2 tahun. Totalnya paling lama
										4 tahun.
									</>
								),
							},
							{
								q: "Apakah karyawan yang kontraknya tidak diperpanjang dapat kompensasi?",
								a: (
									<>
										Ya. Uang kompensasi dibayar saat PKWT berakhir, sesuai masa
										kerja. Hitung jumlahnya dengan{" "}
										<Link
											to="/id/tools/kalkulator-kompensasi-pkwt"
											className="tool-link"
										>
											kalkulator kompensasi PKWT
										</Link>
										.
									</>
								),
							},
							{
								q: "Bagaimana karyawan mengajukan perpanjangan kontrak?",
								a: (
									<>
										Pilih jenis surat Permohonan dari karyawan, lalu isi tanggal
										berakhir PKWT dan jangka waktu perpanjangan yang diminta.
										Keputusan tetap ada pada perusahaan, dan perpanjangan paling
										lama 1 tahun setiap kali.
									</>
								),
							},
							{
								q: "Apakah surat ini sudah menjadi perjanjian perpanjangan?",
								a: (
									<>
										Belum. Surat ini memberitahukan rencana perpanjangan.
										Perpanjangannya tetap dibuat sebagai perjanjian kerja
										tertulis yang ditandatangani kedua belah pihak.
									</>
								),
							},
						]}
					/>
				</div>
			</ToolPage>
		</>
	);
}
