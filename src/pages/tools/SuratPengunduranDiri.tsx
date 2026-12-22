import { Printer } from "lucide-react";
import { type InputHTMLAttributes, useMemo, useState } from "react";
import JsonLd from "../../components/JsonLd";
import SEOHead from "../../components/SEOHead";
import {
	buildResignationLetter,
	type ResignationLetter,
	type ResignationLetterInput,
} from "../../lib/tools/resignation-letter";
import { ToolFaq, ToolForm, ToolPage, ToolWorkspace } from "./ToolLayout";

const EXAMPLE_INPUT: ResignationLetterInput = {
	namaKaryawan: "Budi Santoso",
	jabatan: "Staf Operasional",
	namaPerusahaan: "PT Contoh Maju Bersama",
	penerimaSurat: "Manajer HRD PT Contoh Maju Bersama",
	tempatSurat: "Jakarta",
	tanggalSurat: "2026-12-20",
	hariKerjaTerakhir: "2027-01-20",
	divisi: "Operasional",
	nomorIndukKaryawan: "EMP-001",
	alamatPerusahaan: "Jl. Contoh Raya No. 10, Jakarta Barat",
	alasan: "pengembangan karier",
	bersediaSerahTerima: true,
	kontakPribadi: "budi.santoso@example.com",
};

const EXAMPLE_RESULT = buildResignationLetter(EXAMPLE_INPUT);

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
	letter: ResignationLetter;
	testId: string;
	compact?: boolean;
}) {
	return (
		<article
			data-testid={testId}
			className={`tool-sheet ${compact ? "tool-sheet-sm" : ""}`}
		>
			<header className="border-b-2 border-slate-900 pb-4">
				<p className="break-words text-lg font-bold uppercase tracking-wide [overflow-wrap:anywhere]">
					{letter.pengirim.nama}
				</p>
				<p className="mt-1 text-sm text-slate-700">
					{letter.pengirim.jabatan}
					{letter.pengirim.divisi ? `, Divisi ${letter.pengirim.divisi}` : ""}
				</p>
				<p className="mt-1 break-words text-sm text-slate-700 [overflow-wrap:anywhere]">
					{letter.pengirim.perusahaan}
				</p>
				{letter.pengirim.alamatPerusahaan && (
					<p className="mt-1 break-words text-sm text-slate-600 [overflow-wrap:anywhere]">
						{letter.pengirim.alamatPerusahaan}
					</p>
				)}
			</header>

			<p className="mt-6 text-sm text-slate-700 sm:text-right">
				{letter.tempatTanggalSurat}
			</p>
			<div className="mt-6 text-sm leading-6 print:leading-7 text-slate-800">
				<p>Yth. {letter.penerima}</p>
				<p className="font-semibold">Perihal: {letter.perihal}</p>
			</div>

			<p className="mt-5 text-sm leading-6 print:leading-7 text-slate-800">
				Yang bertanda tangan di bawah ini:
			</p>
			<dl className="mt-2 grid grid-cols-1 gap-x-2 gap-y-1 text-sm leading-6 text-slate-800 sm:grid-cols-[12rem_minmax(0,1fr)]">
				{letter.identitas.map((row) => (
					<div key={row.label} className="contents">
						<dt className="font-semibold text-slate-700">{row.label}</dt>
						<dd className="min-w-0 break-words [overflow-wrap:anywhere]">
							{row.value}
						</dd>
					</div>
				))}
			</dl>

			{letter.isi.map((paragraph, index) => (
				<p
					key={paragraph}
					className={`text-sm leading-6 print:leading-7 text-slate-800 [overflow-wrap:anywhere] ${index === 0 ? "mt-5" : "mt-3"}`}
				>
					{paragraph}
				</p>
			))}

			<div className="mt-10 w-full break-words text-sm text-slate-800 sm:ml-auto sm:w-64 [overflow-wrap:anywhere]">
				<p>Hormat saya,</p>
				<div className="mt-16 border-t border-slate-300 pt-1">
					<p className="font-semibold">{letter.penandatangan.nama}</p>
				</div>
			</div>
		</article>
	);
}

export default function SuratPengunduranDiriPage() {
	const [form, setForm] = useState<ResignationLetterInput>(EXAMPLE_INPUT);
	const result = useMemo(() => buildResignationLetter(form), [form]);
	const letter = result.letter;

	function updateField(
		key: keyof ResignationLetterInput,
		value: string | boolean
	) {
		setForm((current) => ({ ...current, [key]: value }));
	}

	return (
		<>
			<SEOHead
				title="Surat Pengunduran Diri & Surat Resign | Generator Gratis"
				description="Buat surat pengunduran diri kerja atau surat resign dengan contoh dan pratinjau langsung. Isi data, periksa jarak pemberitahuan, lalu cetak atau simpan PDF tanpa daftar."
				keywords="surat pengunduran diri, contoh surat pengunduran diri, surat resign, contoh surat resign, surat pengunduran diri kerja, surat resign kerja"
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Generator Surat Pengunduran Diri Omniflow",
					url: "https://omniflow.id/id/tools/surat-pengunduran-diri",
					inLanguage: "id",
					description:
						"Generator surat resign berbasis browser dengan contoh surat, validasi tanggal, pratinjau, dan pilihan cetak atau simpan PDF.",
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
				path="/id/tools/surat-pengunduran-diri"
				title="Contoh Surat Pengunduran Diri Kerja (Surat Resign)"
				printable
				intro={
					<>
						Isi data Anda untuk membuat surat resign dengan format formal.
						Periksa pratinjau, lalu tekan <strong>Cetak / Simpan PDF</strong>{" "}
						untuk mencetak surat saja tanpa formulir.
					</>
				}
			>
				<ToolWorkspace>
					<ToolForm printable>
						<section aria-labelledby="employee-data">
							<h2 id="employee-data">Data Karyawan dan Perusahaan</h2>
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
									id="employee-division"
									label="Divisi"
									optional
									value={form.divisi ?? ""}
									onChange={(event) =>
										updateField("divisi", event.target.value)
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
							</div>
						</section>

						<section aria-labelledby="letter-data">
							<h2 id="letter-data">Detail Surat</h2>
							<div className="tool-fields">
								<div className="sm:col-span-2">
									<TextField
										id="letter-recipient"
										label="Penerima Surat"
										value={form.penerimaSurat}
										placeholder="Contoh: Manajer HRD"
										onChange={(event) =>
											updateField("penerimaSurat", event.target.value)
										}
									/>
								</div>
								<TextField
									id="letter-place"
									label="Tempat Surat"
									value={form.tempatSurat}
									onChange={(event) =>
										updateField("tempatSurat", event.target.value)
									}
								/>
								<div>
									<label htmlFor="letter-date" className="tool-label">
										Tanggal Surat
									</label>
									<input
										id="letter-date"
										type="date"
										value={form.tanggalSurat}
										onChange={(event) =>
											updateField("tanggalSurat", event.target.value)
										}
										className="tool-input"
									/>
								</div>
								<div className="sm:col-span-2">
									<label htmlFor="last-working-day" className="tool-label">
										Hari Kerja Terakhir
									</label>
									<input
										id="last-working-day"
										type="date"
										value={form.hariKerjaTerakhir}
										onChange={(event) =>
											updateField("hariKerjaTerakhir", event.target.value)
										}
										className="tool-input"
									/>
								</div>
								<div className="sm:col-span-2">
									<label htmlFor="resignation-reason" className="tool-label">
										Alasan Singkat (opsional)
									</label>
									<textarea
										id="resignation-reason"
										rows={3}
										value={form.alasan ?? ""}
										placeholder="Kosongkan jika tidak ingin mencantumkan alasan"
										onChange={(event) =>
											updateField("alasan", event.target.value)
										}
										className="tool-input"
									/>
								</div>
								<div className="sm:col-span-2">
									<TextField
										id="personal-contact"
										label="Kontak Pribadi"
										optional
										value={form.kontakPribadi ?? ""}
										placeholder="Email atau nomor telepon"
										onChange={(event) =>
											updateField("kontakPribadi", event.target.value)
										}
									/>
								</div>
								<label className="tool-check sm:col-span-2">
									<input
										type="checkbox"
										checked={form.bersediaSerahTerima}
										onChange={(event) =>
											updateField("bersediaSerahTerima", event.target.checked)
										}
									/>
									<span>Sertakan kesediaan untuk serah terima pekerjaan</span>
								</label>
							</div>
						</section>

						{letter && (
							<output className="tool-note block">
								<span className="block font-semibold text-slate-900">
									Jarak pemberitahuan: {letter.jarakPemberitahuanHari} hari
								</span>
								<span className="mt-1 block">
									Periksa masa pemberitahuan di perjanjian kerja atau peraturan
									perusahaan Anda.
								</span>
							</output>
						)}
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
							<p className="font-semibold text-slate-900">
								Pratinjau Surat Pengunduran Diri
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
							<LetterDocument
								letter={letter}
								testId="resignation-letter-preview"
							/>
						) : (
							<div className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-center print:hidden">
								Lengkapi field wajib untuk melihat pratinjau surat.
							</div>
						)}
					</div>
				</ToolWorkspace>

				<div className="print:hidden">
					<div className="mt-8 grid gap-x-4 gap-y-8 lg:grid-cols-2">
						<section
							className="flex min-w-0 flex-col"
							aria-labelledby="resignation-example"
						>
							<h2 id="resignation-example">
								Contoh surat pengunduran diri kerja
							</h2>
							<p className="mt-1 mb-3">
								Contoh berikut memakai data fiktif untuk menunjukkan susunan
								surat yang lengkap, termasuk alasan dan kesediaan serah terima.
							</p>
							{EXAMPLE_RESULT.letter && (
								<LetterDocument
									letter={EXAMPLE_RESULT.letter}
									testId="resignation-letter-example"
									compact
								/>
							)}
						</section>
						<div className="flex min-w-0 flex-col">
							<section aria-labelledby="resignation-elements">
								<h2 id="resignation-elements">
									Yang perlu ada di surat resign
								</h2>
								<p>
									Cek delapan hal ini sebelum surat ditandatangani dan
									diserahkan.
								</p>
								<ul className="tool-cells">
									<li className="tool-cell !py-2">
										Nama, jabatan, dan perusahaan tempat Anda bekerja.
									</li>
									<li className="tool-cell !py-2">
										Tempat dan tanggal surat dibuat.
									</li>
									<li className="tool-cell !py-2">
										Nama atau jabatan penerima surat.
									</li>
									<li className="tool-cell !py-2">
										Pernyataan pengunduran diri yang jelas.
									</li>
									<li className="tool-cell !py-2">
										Hari kerja terakhir agar proses transisi dapat direncanakan.
									</li>
									<li className="tool-cell !py-2">
										Alasan singkat bila Anda ingin mencantumkannya.
									</li>
									<li className="tool-cell !py-2">
										Kesediaan serah terima pekerjaan bila sesuai.
									</li>
									<li className="tool-cell !py-2">
										Tanda tangan dan nama Anda.
									</li>
								</ul>
							</section>
							<ToolFaq
								stacked
								id="resignation-faq"
								title="Pertanyaan tentang surat pengunduran diri"
								items={[
									{
										q: "Kapan surat resign sebaiknya diserahkan?",
										a: (
											<>
												Bicarakan rencana pengunduran diri dengan atasan atau
												HR, lalu serahkan surat sesuai waktu yang disepakati.
												Periksa perjanjian kerja dan peraturan perusahaan agar
												jadwalnya sesuai.
											</>
										),
									},
									{
										q: "Apakah surat resign harus mencantumkan alasan?",
										a: (
											<>
												Tidak selalu. Anda dapat membiarkan bagian alasan kosong
												dan tetap membuat surat yang menjelaskan keputusan serta
												hari kerja terakhir. Jika ingin mencantumkannya, gunakan
												alasan yang singkat dan netral.
											</>
										),
									},
									{
										q: "Apakah surat resign boleh dikirim lewat email?",
										a: (
											<>
												Kebijakan setiap perusahaan dapat berbeda. Tanyakan
												kepada HR apakah surat melalui email diterima dan apakah
												salinan cetak juga diperlukan. Simpan bukti pengiriman
												untuk catatan Anda.
											</>
										),
									},
									{
										q: "Apa beda surat resign dan surat keterangan kerja?",
										a: (
											<>
												Surat resign dibuat oleh karyawan untuk menyampaikan
												pengunduran diri. Surat keterangan kerja diterbitkan
												oleh perusahaan untuk menerangkan riwayat atau status
												kerja karyawan. Keduanya memiliki fungsi yang berbeda.
											</>
										),
									},
								]}
							/>
						</div>
					</div>
				</div>
			</ToolPage>
		</>
	);
}
