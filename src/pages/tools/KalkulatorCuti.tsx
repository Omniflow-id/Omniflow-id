import {
	AlertTriangle,
	ArrowLeft,
	CalendarDays,
	ShieldCheck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";
import {
	akhirCutiMelahirkan,
	type CutiError,
	hitungCuti,
	type SistemKerjaCuti,
} from "../../lib/tools/cuti";
import { formatTanggalIndonesia } from "../../lib/tools/employment-letter";
import { formatIdr, parseIdrInput } from "../../lib/tools/thr";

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
	return <p className="mt-1.5 text-xs font-medium text-red-700">{message}</p>;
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
			<label
				htmlFor={id}
				className="block text-xs font-semibold text-slate-600"
			>
				{label}
			</label>
			<input
				id={id}
				type={type}
				inputMode={type === "text" ? "numeric" : undefined}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				placeholder={placeholder}
				className="form-input mt-1 !px-4 !py-2.5 text-sm"
			/>
			{hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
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
			<div className="border-t border-slate-100 py-2.5 first:border-t-0">
				<dt className="text-slate-600">{label}</dt>
				<dd className="mt-0.5 font-medium text-slate-900">{value}</dd>
			</div>
		);
	}
	return (
		<div className="flex justify-between gap-4 border-t border-slate-100 py-2.5 first:border-t-0">
			<dt className="text-slate-600">
				{label}
				{detail && (
					<span className="mt-0.5 block text-xs text-slate-500">{detail}</span>
				)}
			</dt>
			<dd className="shrink-0 whitespace-nowrap text-right font-medium text-slate-900">
				{value}
			</dd>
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

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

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
			<script type="application/ld+json">
				{JSON.stringify({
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
			</script>

			<div className="min-h-screen bg-slate-50 pt-20 pb-20 lg:pt-24">
				<div className="container-enterprise">
					<Link
						to="/id/tools"
						className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
					>
						<ArrowLeft className="h-4 w-4" />
						Kembali ke Tools Gratis
					</Link>

					<div className="mt-6 max-w-3xl">
						<span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3.5 py-1 text-xs font-semibold text-blue-700">
							<CalendarDays className="h-3.5 w-3.5" />
							Gratis · UU 27/2026
						</span>
						<h1 className="mt-4 text-slate-900">Kalkulator Cuti Karyawan</h1>
						<p className="mt-4 text-lg text-slate-600">
							Cek kapan karyawan berhak cuti tahunan, berapa sisanya, kapan
							istirahat panjang jatuh, dan sampai kapan cuti melahirkan
							berjalan.
						</p>
					</div>

					<div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
						<div className="space-y-6 lg:col-span-7">
							<section className="card-feature" aria-labelledby="cuti-tahunan">
								<h2
									id="cuti-tahunan"
									className="text-xl font-bold text-slate-900"
								>
									Cuti tahunan dan istirahat panjang
								</h2>
								<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
										<label
											htmlFor="sistem-kerja-cuti"
											className="block text-xs font-semibold text-slate-600"
										>
											Hari kerja per minggu
										</label>
										<select
											id="sistem-kerja-cuti"
											value={sistemKerja}
											onChange={(event) =>
												setSistemKerja(event.target.value as SistemKerjaCuti)
											}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										>
											<option value="5-hari">5 hari kerja</option>
											<option value="6-hari">6 hari kerja</option>
										</select>
									</div>
								</div>
								<h3 className="mt-6 text-sm font-semibold text-slate-900">
									Untuk uang pengganti cuti (opsional)
								</h3>
								<div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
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

							<section
								className="card-feature"
								aria-labelledby="cuti-melahirkan"
							>
								<h2
									id="cuti-melahirkan"
									className="text-xl font-bold text-slate-900"
								>
									Cuti melahirkan
								</h2>
								<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
									<Field
										id="mulai-melahirkan"
										label="Tanggal mulai cuti melahirkan"
										type="date"
										value={mulaiMelahirkan}
										onChange={setMulaiMelahirkan}
									/>
								</div>
								{akhir3 ? (
									<dl className="mt-4 text-sm">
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
									<p className="mt-4 text-sm text-red-700">
										Tanggal mulai cuti melahirkan tidak valid.
									</p>
								)}
							</section>

							<p className="flex items-center gap-2 text-xs text-slate-500">
								<ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
								Seluruh perhitungan dilakukan di browser Anda. Tidak ada data
								yang disimpan atau dikirim ke server.
							</p>
						</div>

						<div className="lg:col-span-5">
							<div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-lg sm:p-8">
								<p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
									Sisa cuti tahunan
								</p>
								{result.status === "invalid" ? (
									<div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
										Periksa isian yang ditandai merah.
									</div>
								) : (
									<>
										<p
											className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
											data-testid="cuti-sisa"
										>
											{result.berhakCutiTahunan
												? `${result.sisaCuti} hari kerja`
												: "Belum berhak"}
										</p>
										{!result.berhakCutiTahunan && (
											<p className="mt-2 text-sm text-slate-600">
												Cuti tahunan mulai berhak pada{" "}
												{formatTanggalIndonesia(result.tanggalBerhakCuti)},
												setelah 12 bulan bekerja terus-menerus.
											</p>
										)}
										<dl className="mt-5 text-sm">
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
											<div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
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
														<li>
															Cuti yang diambil melebihi hak yang tersedia.
														</li>
													)}
												</ul>
											</div>
										)}

										{result.berhakCutiTahunan && result.upahSehari > 0 && (
											<p className="mt-5 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
												UU 27/2026 tidak menetapkan rumus upah sehari untuk uang
												pengganti cuti. Kalkulator memakai pembagi{" "}
												{result.pembagi}, kebalikan konversi upah harian di PP
												35/2021 Pasal 33. Ikuti PK, PP, atau PKB bila mengatur
												lain. Cuti yang belum diambil dan belum gugur dibayar
												saat PHK (Pasal 232 ayat 4).
											</p>
										)}
									</>
								)}

								<div className="mt-6 border-t border-slate-100 pt-5 text-xs text-slate-500">
									<p className="font-semibold text-slate-700">Dasar hukum</p>
									<p className="mt-1">
										UU 27/2026 tentang Pelindungan Ketenagakerjaan Pasal 118,
										120, 121, dan 232 ayat 4.
									</p>
									<p className="mt-2">Tanggal data: 21 Desember 2026.</p>
								</div>
							</div>

							<div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
								<h2 className="text-base font-bold text-slate-900">
									Tools HR lain
								</h2>
								<ul className="mt-3 space-y-2 text-sm">
									<li>
										<Link
											to="/id/tools/kalkulator-lembur"
											className="font-semibold text-blue-700 hover:underline"
										>
											Kalkulator lembur
										</Link>
									</li>
									<li>
										<Link
											to="/id/tools/kalkulator-pesangon"
											className="font-semibold text-blue-700 hover:underline"
										>
											Perhitungan pesangon PHK
										</Link>
									</li>
									<li>
										<Link
											to="/id/tools/kalkulator-thr"
											className="font-semibold text-blue-700 hover:underline"
										>
											Kalkulator THR
										</Link>
									</li>
								</ul>
								<Link
									to="/id/modules/hris"
									className="mt-4 inline-flex text-sm font-semibold text-blue-700 hover:underline"
								>
									Pelajari Omniflow HRIS
								</Link>
							</div>
						</div>
					</div>

					<div className="mt-16 max-w-3xl space-y-14">
						<section aria-labelledby="hak-cuti-karyawan">
							<h2
								id="hak-cuti-karyawan"
								className="text-2xl font-bold text-slate-900"
							>
								Hak cuti karyawan menurut UU 27/2026
							</h2>
							<div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
								<table className="w-full min-w-[32rem] text-left text-sm">
									<thead className="bg-slate-50 text-slate-900">
										<tr>
											<th scope="col" className="px-4 py-3 font-semibold">
												Jenis
											</th>
											<th scope="col" className="px-4 py-3 font-semibold">
												Ketentuan
											</th>
											<th scope="col" className="px-4 py-3 font-semibold">
												Pasal
											</th>
										</tr>
									</thead>
									<tbody>
										{RINGKASAN_CUTI.map(([jenis, ketentuan, pasal]) => (
											<tr key={jenis} className="border-t border-slate-100">
												<td className="px-4 py-2 font-medium text-slate-900">
													{jenis}
												</td>
												<td className="px-4 py-2 text-slate-600">
													{ketentuan}
												</td>
												<td className="px-4 py-2 text-slate-600">{pasal}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
							<p className="mt-3 text-sm text-slate-500">
								Ringkasan pasal UU 27/2026 lainnya ada di artikel{" "}
								<Link
									to="/id/blog/uu-pelindungan-ketenagakerjaan-27-2026"
									className="font-semibold text-blue-700 hover:underline"
								>
									UU Pelindungan Ketenagakerjaan
								</Link>
								.
							</p>
						</section>

						<section aria-labelledby="faq-cuti">
							<h2 id="faq-cuti" className="text-2xl font-bold text-slate-900">
								Pertanyaan tentang cuti
							</h2>
							<div className="mt-6 space-y-6">
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Cuti tahunan berapa hari?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Paling sedikit 12 hari kerja setelah karyawan bekerja 12
										bulan terus-menerus. Pelaksanaannya diatur dalam PK, PP,
										atau PKB (Pasal 118 ayat 5 dan 7).
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Cuti melahirkan berapa lama?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Paling singkat 3 bulan. Bila ibu atau anak mengalami masalah
										kesehatan yang dibuktikan surat keterangan dokter, cuti
										dapat diperpanjang paling lama 3 bulan lagi (Pasal 121).
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Apakah cuti bersama memotong cuti tahunan?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Tidak. Bila perusahaan menerapkan cuti bersama yang
										ditetapkan Pemerintah Pusat, pelaksanaannya tidak mengurangi
										hak cuti tahunan (Pasal 118 ayat 6).
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Apakah upah tetap dibayar selama istirahat?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Ya. Pekerja yang menggunakan waktu istirahat, termasuk
										istirahat panjang, tidak kehilangan hak atas upah dan
										manfaat lainnya (Pasal 118 ayat 3).
									</p>
								</article>
							</div>
						</section>
					</div>
				</div>
			</div>
		</>
	);
}
