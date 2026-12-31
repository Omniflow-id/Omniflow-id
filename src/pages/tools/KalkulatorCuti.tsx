import { AlertTriangle } from "lucide-react";
import { useMemo, useState } from "react";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import {
	akhirCutiMelahirkan,
	type CutiError,
	hitungCuti,
	type SistemKerjaCuti,
} from "../../lib/tools/cuti";
import { formatTanggalIndonesia } from "../../lib/tools/employment-letter";
import { formatIdr, parseIdrInput } from "../../lib/tools/thr";
import {
	RupiahInput,
	ToolDisclosure,
	ToolFaq,
	ToolForm,
	ToolPage,
	ToolResult,
	ToolWorkspace,
} from "./ToolLayout";

const ROUTE = "/id/tools/kalkulator-cuti";

const RINGKASAN_CUTI = [
	[
		"Cuti tahunan",
		"Paling sedikit 12 hari kerja setelah bekerja 12 bulan terus-menerus",
		"Pasal 118 ayat 5",
	],
	[
		"Istirahat panjang",
		"30 hari kalender setelah bekerja 5 tahun berturut-turut atau kelipatannya",
		"Pasal 118 ayat 2",
	],
	[
		"Cuti melahirkan",
		"Paling singkat 3 bulan, dapat diperpanjang paling lama 3 bulan dengan surat keterangan dokter",
		"Pasal 121 ayat 2",
	],
	[
		"Istirahat keguguran",
		"1,5 bulan atau sesuai surat keterangan dokter atau bidan",
		"Pasal 121 ayat 4",
	],
	[
		"Haid",
		"Tidak wajib bekerja paling lama 2 hari bila merasakan sakit dan memberi tahu",
		"Pasal 120",
	],
	[
		"Istirahat mingguan",
		"1 hari untuk 6 hari kerja, 2 hari untuk 5 hari kerja",
		"Pasal 118 ayat 2",
	],
];

function parseBulat(raw: string): number {
	const trimmed = raw.trim();
	if (trimmed === "") return 0;
	return /^\d+$/.test(trimmed) ? Number(trimmed) : Number.NaN;
}

function FieldError({ errors, field }: { errors: CutiError[]; field: string }) {
	const message = errors.find((error) => error.field === field)?.message;
	if (!message) return null;
	return <p className="tool-error">{message}</p>;
}

function Field({
	id,
	label,
	value,
	onChange,
	type = "text",
	hint,
	errors,
	field,
	placeholder,
}: {
	id: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	type?: "text" | "date" | "rupiah";
	hint?: string;
	errors?: CutiError[];
	field?: string;
	placeholder?: string;
}) {
	return (
		<div>
			<label htmlFor={id} className="tool-label">
				{label}
			</label>
			{type === "rupiah" ? (
				<RupiahInput
					id={id}
					value={value}
					onChange={onChange}
					placeholder={placeholder}
				/>
			) : (
				<input
					id={id}
					type={type}
					inputMode={type === "text" ? "numeric" : undefined}
					value={value}
					onChange={(event) => onChange(event.target.value)}
					placeholder={placeholder}
					className="tool-input"
				/>
			)}
			{hint && <p className="tool-hint">{hint}</p>}
			{errors && field && <FieldError errors={errors} field={field} />}
		</div>
	);
}

function Row({
	label,
	value,
	detail,
	stacked,
}: {
	label: string;
	value: string;
	detail?: string;
	stacked?: boolean;
}) {
	if (stacked) {
		return (
			<div className="!block">
				<dt>{label}</dt>
				<dd className="!max-w-none !text-left">{value}</dd>
			</div>
		);
	}
	return (
		<div>
			<dt>
				{label}
				{detail && <span className="tool-detail">{detail}</span>}
			</dt>
			<dd className="shrink-0 whitespace-nowrap">{value}</dd>
		</div>
	);
}

export default function KalkulatorCutiPage() {
	const [tanggalMulai, setTanggalMulai] = useState("2021-03-01");
	const [tanggalAcuan, setTanggalAcuan] = useState("2027-01-15");
	const [sistemKerja, setSistemKerja] = useState<SistemKerjaCuti>("5-hari");
	const [hakCuti, setHakCuti] = useState("12");
	const [terpakai, setTerpakai] = useState("4");
	const [sisaLalu, setSisaLalu] = useState("0");
	const [upahPokok, setUpahPokok] = useState("6.000.000");
	const [tunjanganTetap, setTunjanganTetap] = useState("300.000");
	const [mulaiMelahirkan, setMulaiMelahirkan] = useState("2027-03-01");

	const result = useMemo(
		() =>
			hitungCuti({
				tanggalMulai,
				tanggalAcuan,
				sistemKerja,
				hakCutiTahunan: parseBulat(hakCuti),
				cutiTerpakai: parseBulat(terpakai),
				sisaTahunLalu: parseBulat(sisaLalu),
				upahPokok: parseIdrInput(upahPokok),
				tunjanganTetap: parseIdrInput(tunjanganTetap),
			}),
		[
			tanggalMulai,
			tanggalAcuan,
			sistemKerja,
			hakCuti,
			terpakai,
			sisaLalu,
			upahPokok,
			tunjanganTetap,
		]
	);
	const errors = result.errors;
	const akhir3 = akhirCutiMelahirkan(mulaiMelahirkan, 3);
	const akhir6 = akhirCutiMelahirkan(mulaiMelahirkan, 6);

	return (
		<>
			<SEOHead
				title="Kalkulator Cuti Tahunan dan Cuti Melahirkan Sesuai UU 27/2026"
				description="Hitung hak dan sisa cuti tahunan karyawan, jadwal istirahat panjang, akhir cuti melahirkan, dan uang pengganti cuti sesuai UU 27/2026. Gratis di browser."
				keywords="cuti tahunan, cuti tahunan berapa hari, cuti melahirkan berapa lama, hak cuti karyawan, istirahat panjang, uang pengganti cuti"
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Kalkulator Cuti Karyawan Omniflow",
					url: `https://omniflow.id${ROUTE}`,
					inLanguage: "id",
					description:
						"Kalkulator hak cuti tahunan, istirahat panjang, cuti melahirkan, dan uang pengganti cuti menurut UU 27/2026.",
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
				path={ROUTE}
				title="Kalkulator Cuti Karyawan"
				basis="UU 27/2026"
				art={{
					name: "kalkulator-cuti",
					alt: "Karyawan membawa koper untuk cuti sambil berpamitan kepada rekannya",
					compact: true,
				}}
				intro="Cek kapan karyawan berhak cuti tahunan, berapa sisanya, kapan istirahat panjang jatuh, dan sampai kapan cuti melahirkan berjalan."
			>
				<ToolWorkspace>
					<ToolForm>
						<section aria-labelledby="cuti-tahunan">
							<h2 id="cuti-tahunan">Cuti tahunan dan istirahat panjang</h2>
							<div className="tool-fields">
								<Field
									id="tanggal-mulai-cuti"
									label="Tanggal mulai bekerja"
									type="date"
									value={tanggalMulai}
									onChange={setTanggalMulai}
									errors={errors}
									field="tanggalMulai"
								/>
								<Field
									id="tanggal-hitung-cuti"
									label="Hitung per tanggal"
									type="date"
									value={tanggalAcuan}
									onChange={setTanggalAcuan}
									errors={errors}
									field="tanggalAcuan"
								/>
								<Field
									id="hak-cuti"
									label="Hak cuti tahunan (hari kerja)"
									value={hakCuti}
									onChange={setHakCuti}
									hint="Paling sedikit 12 hari. Aturan perusahaan boleh memberi lebih."
									errors={errors}
									field="hakCutiTahunan"
								/>
								<Field
									id="cuti-terpakai"
									label="Cuti yang sudah diambil (hari)"
									value={terpakai}
									onChange={setTerpakai}
									errors={errors}
									field="cutiTerpakai"
								/>
								<Field
									id="sisa-lalu"
									label="Sisa cuti tahun lalu (hari)"
									value={sisaLalu}
									onChange={setSisaLalu}
									hint="Isi 0 bila sudah hangus."
									errors={errors}
									field="sisaTahunLalu"
								/>
								<div>
									<label htmlFor="sistem-kerja-cuti" className="tool-label">
										Hari kerja per minggu
									</label>
									<select
										id="sistem-kerja-cuti"
										value={sistemKerja}
										onChange={(event) =>
											setSistemKerja(event.target.value as SistemKerjaCuti)
										}
										className="tool-input"
									>
										<option value="5-hari">5 hari kerja</option>
										<option value="6-hari">6 hari kerja</option>
									</select>
								</div>
							</div>
							<h3 className="mt-1">Untuk uang pengganti cuti (opsional)</h3>
							<div className="tool-fields">
								<Field
									id="upah-pokok-cuti"
									type="rupiah"
									label="Upah pokok per bulan (Rp)"
									value={upahPokok}
									onChange={setUpahPokok}
									placeholder="Isi 0 jika tidak dihitung"
									errors={errors}
									field="upahPokok"
								/>
								<Field
									id="tunjangan-tetap-cuti"
									type="rupiah"
									label="Tunjangan tetap per bulan (Rp)"
									value={tunjanganTetap}
									onChange={setTunjanganTetap}
									placeholder="Isi 0 jika tidak ada"
									errors={errors}
									field="tunjanganTetap"
								/>
							</div>
						</section>

						<section aria-labelledby="cuti-melahirkan">
							<h2 id="cuti-melahirkan">Cuti melahirkan</h2>
							<div className="tool-fields">
								<Field
									id="mulai-melahirkan"
									label="Tanggal mulai cuti melahirkan"
									type="date"
									value={mulaiMelahirkan}
									onChange={setMulaiMelahirkan}
								/>
							</div>
						</section>
					</ToolForm>

					<ToolResult
						title="Sisa cuti tahunan"
						peek={
							result.status === "invalid"
								? "Periksa isian"
								: result.berhakCutiTahunan
									? `${result.sisaCuti} hari kerja`
									: "Belum berhak"
						}
						explain={
							result.status !== "invalid" &&
							result.berhakCutiTahunan &&
							result.upahSehari > 0
								? {
										title: "Cara menghitung uang pengganti cuti",
										content: (
											<>
												<p>Sisa cuti × upah sebulan ÷ {result.pembagi}.</p>
												<p>
													UU 27/2026 tidak menetapkan rumus upah sehari untuk
													uang pengganti cuti. Pembagi {result.pembagi} adalah
													kebalikan konversi upah harian di PP 35/2021 Pasal 33.
													Bila perjanjian kerja atau peraturan perusahaan
													mengatur lain, ikuti aturan itu.
												</p>
												<p>
													Cuti yang belum diambil dan belum gugur dibayar saat
													PHK (Pasal 232 ayat 4).
												</p>
											</>
										),
									}
								: undefined
						}
						legal={
							<>
								<p>
									UU 27/2026 tentang Pelindungan Ketenagakerjaan Pasal 118, 120,
									121, dan 232 ayat 4.
								</p>
								<p>Tanggal data: 21 Desember 2026.</p>
							</>
						}
					>
						{result.status === "invalid" ? (
							<div className="tool-note tool-note-error">
								Periksa isian yang ditandai merah.
							</div>
						) : (
							<>
								<p className="tool-figure" data-testid="cuti-sisa">
									{result.berhakCutiTahunan
										? `${result.sisaCuti} hari kerja`
										: "Belum berhak"}
								</p>
								{!result.berhakCutiTahunan && (
									<p className="mt-1">
										Cuti tahunan mulai berhak pada{" "}
										{formatTanggalIndonesia(result.tanggalBerhakCuti)}, setelah
										12 bulan bekerja terus-menerus.
									</p>
								)}
								<dl className="tool-rows">
									<Row
										label="Masa kerja"
										value={`${result.masaKerja.tahun} tahun ${result.masaKerja.bulan} bulan ${result.masaKerja.hari} hari`}
									/>
									{result.periodeMulai && result.periodeAkhir && (
										<Row
											label="Periode cuti berjalan"
											stacked
											value={`${formatTanggalIndonesia(result.periodeMulai)} s.d. ${formatTanggalIndonesia(result.periodeAkhir)}`}
										/>
									)}
									<Row
										label="Istirahat panjang berikutnya"
										value={formatTanggalIndonesia(
											result.istirahatPanjangBerikutnya
										)}
										detail="30 hari kalender. Bila diambil, tidak ada cuti tahunan di tahun itu."
									/>
									{result.istirahatPanjangTerakhir && (
										<Row
											label="Istirahat panjang terakhir berhak sejak"
											value={formatTanggalIndonesia(
												result.istirahatPanjangTerakhir
											)}
										/>
									)}
									{result.berhakCutiTahunan && result.upahSehari > 0 && (
										<Row
											label="Uang pengganti sisa cuti"
											value={formatIdr(result.uangPengganti)}
											detail={`${result.sisaCuti} hari × upah sebulan ÷ ${result.pembagi}`}
										/>
									)}
								</dl>

								{(result.cutiMinus || result.hakDiBawahMinimum) && (
									<div className="tool-note tool-note-warning">
										<p className="flex items-center gap-2 font-semibold">
											<AlertTriangle className="h-4 w-4 shrink-0" />
											Perlu dicek
										</p>
										<ul className="mt-2 list-disc space-y-1 pl-5">
											{result.hakDiBawahMinimum && (
												<li>Hak cuti tahunan paling sedikit 12 hari kerja.</li>
											)}
											{result.cutiMinus && (
												<li>Cuti yang diambil melebihi hak yang tersedia.</li>
											)}
										</ul>
									</div>
								)}
							</>
						)}
						<section className="tool-result-extra">
							<h2>Cuti melahirkan</h2>
							{akhir3 ? (
								<dl className="tool-rows">
									<Row
										label="Cuti 3 bulan berakhir"
										value={formatTanggalIndonesia(akhir3)}
										detail="Lama paling singkat"
									/>
									<Row
										label="Bila diperpanjang 3 bulan"
										value={formatTanggalIndonesia(akhir6)}
										detail="Perlu surat keterangan dokter untuk kondisi khusus ibu atau anak"
									/>
								</dl>
							) : (
								<p className="tool-error">
									Tanggal mulai cuti melahirkan tidak valid.
								</p>
							)}
						</section>
					</ToolResult>
				</ToolWorkspace>

				<div className="tool-section tool-disclosures">
					<ToolDisclosure title="Hak cuti karyawan menurut UU 27/2026">
						<dl className="divide-y divide-slate-200">
							{RINGKASAN_CUTI.map(([jenis, ketentuan, pasal]) => (
								<div
									key={jenis}
									className="grid gap-x-6 py-2.5 first:pt-0 sm:grid-cols-[12rem_minmax(0,1fr)]"
								>
									<dt className="font-medium text-slate-900">{jenis}</dt>
									<dd>
										{ketentuan}
										<span className="tool-detail">{pasal}</span>
									</dd>
								</div>
							))}
						</dl>
						<p>
							Ringkasan pasal lainnya ada di artikel{" "}
							<Link
								to="/id/blog/uu-pelindungan-ketenagakerjaan-27-2026"
								className="tool-link"
							>
								UU Pelindungan Ketenagakerjaan
							</Link>
							.
						</p>
					</ToolDisclosure>
				</div>

				<ToolFaq
					id="faq-cuti"
					title="Pertanyaan tentang cuti"
					items={[
						{
							q: "Cuti tahunan berapa hari?",
							a: (
								<>
									Paling sedikit 12 hari kerja setelah karyawan bekerja 12 bulan
									terus-menerus. Pelaksanaannya diatur dalam perjanjian kerja,
									peraturan perusahaan, atau perjanjian kerja bersama (Pasal 118
									ayat 5 dan 7).
								</>
							),
						},
						{
							q: "Cuti melahirkan berapa lama?",
							a: (
								<>
									Paling singkat 3 bulan. Bila ibu atau anak mengalami masalah
									kesehatan yang dibuktikan surat keterangan dokter, cuti dapat
									diperpanjang paling lama 3 bulan lagi (Pasal 121).
								</>
							),
						},
						{
							q: "Apakah cuti bersama memotong cuti tahunan?",
							a: (
								<>
									Tidak. Bila perusahaan menerapkan cuti bersama yang ditetapkan
									Pemerintah Pusat, pelaksanaannya tidak mengurangi hak cuti
									tahunan (Pasal 118 ayat 6).
								</>
							),
						},
						{
							q: "Apakah upah tetap dibayar selama istirahat?",
							a: (
								<>
									Ya. Pekerja yang menggunakan waktu istirahat, termasuk
									istirahat panjang, tidak kehilangan hak atas upah dan manfaat
									lainnya (Pasal 118 ayat 3).
								</>
							),
						},
					]}
				/>
			</ToolPage>
		</>
	);
}
