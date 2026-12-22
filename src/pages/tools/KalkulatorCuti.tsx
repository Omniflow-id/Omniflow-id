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
	type?: "text" | "date";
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
			<input
				id={id}
				type={type}
				inputMode={type === "text" ? "numeric" : undefined}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				placeholder={placeholder}
				className="tool-input"
			/>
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
				<dd className="!text-left">{value}</dd>
			</div>
		);
	}
	return (
		<div>
			<dt>
				{label}
				{detail && (
					<span className="mt-0.5 block text-xs text-slate-500">{detail}</span>
				)}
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
				title="Kalkulator Cuti Karyawan: Cuti Tahunan dan Cuti Melahirkan UU 27/2026"
				description="Hitung hak dan sisa cuti tahunan, jadwal istirahat panjang 5 tahunan, akhir cuti melahirkan, dan uang pengganti cuti sesuai UU 27/2026. Gratis dan dihitung di browser."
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
									hint="Paling sedikit 12 hari; PK, PP, atau PKB boleh memberi lebih."
									errors={errors}
									field="hakCutiTahunan"
								/>
								<Field
									id="cuti-terpakai"
									label="Cuti yang sudah diambil periode ini"
									value={terpakai}
									onChange={setTerpakai}
									errors={errors}
									field="cutiTerpakai"
								/>
								<Field
									id="sisa-lalu"
									label="Sisa cuti periode lalu yang belum hangus"
									value={sisaLalu}
									onChange={setSisaLalu}
									hint="Isi 0 bila perusahaan tidak mengizinkan cuti dibawa ke periode berikutnya."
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
									label="Upah pokok per bulan (Rp)"
									value={upahPokok}
									onChange={setUpahPokok}
									placeholder="Isi 0 jika tidak dihitung"
									errors={errors}
									field="upahPokok"
								/>
								<Field
									id="tunjangan-tetap-cuti"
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
						legal={
							<>
								<p className="font-semibold text-slate-700">Dasar hukum</p>
								<p className="mt-1">
									UU 27/2026 tentang Pelindungan Ketenagakerjaan Pasal 118, 120,
									121, dan 232 ayat 4.
								</p>
								<p className="mt-2">Tanggal data: 21 Desember 2026.</p>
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
										detail="30 hari kalender; pada tahun itu tidak ada cuti tahunan bila istirahat panjang diambil (Pasal 118 ayat 4)"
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
												<li>
													Hak cuti tahunan paling sedikit 12 hari kerja (UU
													27/2026 Pasal 118 ayat 5).
												</li>
											)}
											{result.cutiMinus && (
												<li>Cuti yang diambil melebihi hak yang tersedia.</li>
											)}
										</ul>
									</div>
								)}

								{result.berhakCutiTahunan && result.upahSehari > 0 && (
									<p className="tool-note">
										UU 27/2026 tidak menetapkan rumus upah sehari untuk uang
										pengganti cuti. Kalkulator memakai pembagi {result.pembagi},
										kebalikan konversi upah harian di PP 35/2021 Pasal 33. Ikuti
										PK, PP, atau PKB bila mengatur lain. Cuti yang belum diambil
										dan belum gugur dibayar saat PHK (Pasal 232 ayat 4).
									</p>
								)}
							</>
						)}
						<section className="tool-explain">
							<h2>Cuti melahirkan</h2>
							{akhir3 ? (
								<dl className="tool-rows">
									<Row
										label="Cuti 3 bulan berakhir"
										value={formatTanggalIndonesia(akhir3)}
										detail="Paling singkat 3 bulan (Pasal 121 ayat 2 huruf a)"
									/>
									<Row
										label="Bila diperpanjang 3 bulan"
										value={formatTanggalIndonesia(akhir6)}
										detail="Dengan surat keterangan dokter untuk kondisi khusus ibu atau anak (Pasal 121 ayat 2 huruf b dan ayat 3)"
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

				<section className="tool-section" aria-labelledby="hak-cuti-karyawan">
					<h2 id="hak-cuti-karyawan">Hak cuti karyawan menurut UU 27/2026</h2>
					<div className="tool-panel mt-3 overflow-x-auto">
						<table className="tool-table min-w-[32rem]">
							<thead>
								<tr>
									<th scope="col">Jenis</th>
									<th scope="col">Ketentuan</th>
									<th scope="col">Pasal</th>
								</tr>
							</thead>
							<tbody>
								{RINGKASAN_CUTI.map(([jenis, ketentuan, pasal]) => (
									<tr key={jenis}>
										<td className="font-medium text-slate-900">{jenis}</td>
										<td>{ketentuan}</td>
										<td>{pasal}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<p className="mt-2 text-xs text-slate-500">
						Ringkasan pasal UU 27/2026 lainnya ada di artikel{" "}
						<Link
							to="/id/blog/uu-pelindungan-ketenagakerjaan-27-2026"
							className="tool-link"
						>
							UU Pelindungan Ketenagakerjaan
						</Link>
						.
					</p>
				</section>

				<ToolFaq
					id="faq-cuti"
					title="Pertanyaan tentang cuti"
					items={[
						{
							q: "Cuti tahunan berapa hari?",
							a: (
								<>
									Paling sedikit 12 hari kerja setelah karyawan bekerja 12 bulan
									terus-menerus. Pelaksanaannya diatur dalam PK, PP, atau PKB
									(Pasal 118 ayat 5 dan 7).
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
