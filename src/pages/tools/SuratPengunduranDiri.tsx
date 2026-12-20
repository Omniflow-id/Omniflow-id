import { ArrowLeft, FileText, Printer, ShieldCheck } from "lucide-react";
import {
	useEffect,
	useMemo,
	useState,
	type InputHTMLAttributes,
} from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";
import {
	buildResignationLetter,
	type ResignationLetter,
	type ResignationLetterInput,
} from "../../lib/tools/resignation-letter";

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
	letter: ResignationLetter;
	testId: string;
}) {
	return (
		<article
			data-testid={testId}
			className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-lg sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
		>
			<header className="border-b-2 border-slate-900 pb-4">
				<p className="break-words text-lg font-bold uppercase tracking-wide [overflow-wrap:anywhere]">
					{letter.pengirim.nama}
				</p>
				<p className="mt-1 text-sm text-slate-700">
					{letter.pengirim.jabatan}
					{letter.pengirim.divisi
						? `, Divisi ${letter.pengirim.divisi}`
						: ""}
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
			<div className="mt-6 text-sm leading-7 text-slate-800">
				<p>Yth. {letter.penerima}</p>
				<p className="font-semibold">Perihal: {letter.perihal}</p>
			</div>

			<p className="mt-5 text-sm leading-7 text-slate-800">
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
					className={`text-sm leading-7 text-slate-800 [overflow-wrap:anywhere] ${index === 0 ? "mt-5" : "mt-3"}`}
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

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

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
			<script type="application/ld+json">
				{JSON.stringify({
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
								Gratis · Siap Cetak PDF
							</span>
							<h1 className="mt-4 text-slate-900">
								Contoh Surat Pengunduran Diri Kerja (Surat Resign)
							</h1>
							<p className="mt-4 text-lg text-slate-600">
								Isi data Anda untuk membuat surat resign dengan format formal.
								Periksa pratinjau, lalu tekan <strong>Cetak / Simpan PDF</strong>{" "}
								untuk mencetak surat saja tanpa formulir.
							</p>
						</div>
					</div>

					<div className="mt-10 grid grid-cols-1 gap-8 xl:grid-cols-12 print:mt-0 print:block">
						<div className="space-y-6 xl:col-span-5 print:hidden">
							<section className="card-feature" aria-labelledby="employee-data">
								<h2
									id="employee-data"
									className="text-lg font-bold text-slate-900"
								>
									Data Karyawan dan Perusahaan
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

							<section className="card-feature" aria-labelledby="letter-data">
								<h2
									id="letter-data"
									className="text-lg font-bold text-slate-900"
								>
									Detail Surat
								</h2>
								<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
										<label
											htmlFor="letter-date"
											className="block text-xs font-semibold text-slate-600"
										>
											Tanggal Surat
										</label>
										<input
											id="letter-date"
											type="date"
											value={form.tanggalSurat}
											onChange={(event) =>
												updateField("tanggalSurat", event.target.value)
											}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div className="sm:col-span-2">
										<label
											htmlFor="last-working-day"
											className="block text-xs font-semibold text-slate-600"
										>
											Hari Kerja Terakhir
										</label>
										<input
											id="last-working-day"
											type="date"
											value={form.hariKerjaTerakhir}
											onChange={(event) =>
												updateField("hariKerjaTerakhir", event.target.value)
											}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
									</div>
									<div className="sm:col-span-2">
										<label
											htmlFor="resignation-reason"
											className="block text-xs font-semibold text-slate-600"
										>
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
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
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
									<label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-slate-700 sm:col-span-2">
										<input
											type="checkbox"
											checked={form.bersediaSerahTerima}
											onChange={(event) =>
												updateField(
													"bersediaSerahTerima",
													event.target.checked
												)
											}
											className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
										/>
										<span>
											Sertakan kesediaan untuk serah terima pekerjaan
										</span>
									</label>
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

							{letter && (
								<output className="mb-4 block rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-slate-700 print:hidden">
									<span className="block font-semibold text-slate-900">
										Jarak pemberitahuan: {letter.jarakPemberitahuanHari} hari
									</span>
									<span className="mt-1 block">
										Periksa masa pemberitahuan di perjanjian kerja atau
										peraturan perusahaan Anda.
									</span>
								</output>
							)}

							<div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
								<p className="text-sm font-semibold text-slate-600">
									Pratinjau Surat Pengunduran Diri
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
									testId="resignation-letter-preview"
								/>
							) : (
								<div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600 print:hidden">
									Lengkapi field wajib untuk melihat pratinjau surat.
								</div>
							)}
						</div>
					</div>

					<div className="mt-16 space-y-16 print:hidden">
						<section aria-labelledby="resignation-example">
							<div className="max-w-3xl">
								<h2
									id="resignation-example"
									className="text-2xl font-bold text-slate-900"
								>
									Contoh surat pengunduran diri kerja
								</h2>
								<p className="mt-3 text-slate-600">
									Contoh berikut memakai data fiktif untuk menunjukkan susunan
									surat yang lengkap, termasuk alasan dan kesediaan serah terima.
								</p>
							</div>
							<div className="mt-6">
								{EXAMPLE_RESULT.letter && (
									<LetterDocument
										letter={EXAMPLE_RESULT.letter}
										testId="resignation-letter-example"
									/>
								)}
							</div>
						</section>

						<section
							className="max-w-3xl"
							aria-labelledby="resignation-elements"
						>
							<h2
								id="resignation-elements"
								className="text-2xl font-bold text-slate-900"
							>
								Yang perlu ada di surat resign
							</h2>
							<ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
								<li>Nama, jabatan, dan perusahaan tempat Anda bekerja.</li>
								<li>Tempat dan tanggal surat dibuat.</li>
								<li>Nama atau jabatan penerima surat.</li>
								<li>Pernyataan pengunduran diri yang jelas.</li>
								<li>Hari kerja terakhir agar proses transisi dapat direncanakan.</li>
								<li>Alasan singkat bila Anda ingin mencantumkannya.</li>
								<li>Kesediaan serah terima pekerjaan bila sesuai.</li>
								<li>Tanda tangan dan nama Anda.</li>
							</ul>
						</section>

						<section className="max-w-3xl" aria-labelledby="resignation-faq">
							<h2
								id="resignation-faq"
								className="text-2xl font-bold text-slate-900"
							>
								Pertanyaan tentang surat pengunduran diri
							</h2>
							<div className="mt-6 space-y-6">
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Kapan surat resign sebaiknya diserahkan?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Bicarakan rencana pengunduran diri dengan atasan atau HR,
										lalu serahkan surat sesuai waktu yang disepakati. Periksa
										perjanjian kerja dan peraturan perusahaan agar jadwalnya
										sesuai.
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Apakah surat resign harus mencantumkan alasan?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Tidak selalu. Anda dapat membiarkan bagian alasan kosong dan
										tetap membuat surat yang menjelaskan keputusan serta hari
										kerja terakhir. Jika ingin mencantumkannya, gunakan alasan
										yang singkat dan netral.
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Apakah surat resign boleh dikirim lewat email?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Kebijakan setiap perusahaan dapat berbeda. Tanyakan kepada
										HR apakah surat melalui email diterima dan apakah salinan
										cetak juga diperlukan. Simpan bukti pengiriman untuk
										catatan Anda.
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Apa beda surat resign dan surat keterangan kerja?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Surat resign dibuat oleh karyawan untuk menyampaikan
										pengunduran diri. Surat keterangan kerja diterbitkan oleh
										perusahaan untuk menerangkan riwayat atau status kerja
										karyawan. Keduanya memiliki fungsi yang berbeda.
									</p>
								</article>
							</div>
						</section>

						<section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
							<h2 className="text-2xl font-bold text-slate-900">
								Lanjutkan kebutuhan HR Anda
							</h2>
							<p className="mt-2 max-w-3xl text-slate-600">
								Gunakan tools lain untuk dokumen dan perhitungan HR, atau
								pelajari pengelolaan data karyawan melalui Omniflow HRIS.
							</p>
							<div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
								<Link
									to="/id/tools/surat-keterangan-kerja"
									className="text-blue-700 hover:underline"
								>
									Minta surat keterangan kerja setelah resign
								</Link>
								<Link
									to="/id/tools/kalkulator-thr"
									className="text-blue-700 hover:underline"
								>
									Buka Kalkulator THR
								</Link>
								<Link
									to="/id/tools/slip-gaji-online"
									className="text-blue-700 hover:underline"
								>
									Buat Slip Gaji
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
