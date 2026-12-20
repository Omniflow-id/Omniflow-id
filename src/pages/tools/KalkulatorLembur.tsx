import {
	AlertTriangle,
	ArrowLeft,
	Calculator,
	Plus,
	ShieldCheck,
	Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";
import {
	hitungLembur,
	type JenisHariLembur,
	type JenisUpahLembur,
	type LemburError,
	MAKS_BARIS,
	type SistemKerja,
} from "../../lib/tools/lembur";
import { formatIdr, parseIdrInput } from "../../lib/tools/thr";

const ROUTE = "/id/tools/kalkulator-lembur";

const JENIS_HARI_LABEL: Record<JenisHariLembur, string> = {
	"hari-kerja": "Hari kerja",
	"hari-libur": "Hari istirahat mingguan atau libur resmi",
	"libur-hari-terpendek": "Libur resmi di hari kerja terpendek",
};

const TABEL_LIBUR: Record<SistemKerja, string[][]> = {
	"6-hari": [
		["Jam ke-1 sampai ke-7", "2 kali upah sejam"],
		["Jam ke-8", "3 kali upah sejam"],
		["Jam ke-9 sampai ke-11", "4 kali upah sejam"],
	],
	"5-hari": [
		["Jam ke-1 sampai ke-8", "2 kali upah sejam"],
		["Jam ke-9", "3 kali upah sejam"],
		["Jam ke-10 sampai ke-12", "4 kali upah sejam"],
	],
};

interface BarisForm {
	id: number;
	jenisHari: JenisHariLembur;
	jam: string;
	jumlahHari: string;
}

let nextId = 3;

function parseBulat(raw: string): number {
	const trimmed = raw.trim();
	return /^\d+$/.test(trimmed) ? Number(trimmed) : Number.NaN;
}

function FieldError({
	errors,
	field,
}: {
	errors: LemburError[];
	field: string;
}) {
	const message = errors.find((error) => error.field === field)?.message;
	if (!message) return null;
	return <p className="mt-1.5 text-xs font-medium text-red-700">{message}</p>;
}

function RupiahField({
	id,
	label,
	value,
	onChange,
	hint,
	errors,
	field,
	placeholder = "Isi 0 jika tidak ada",
}: {
	id: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	hint?: ReactNode;
	errors: LemburError[];
	field: string;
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
				type="text"
				inputMode="numeric"
				value={value}
				onChange={(event) => onChange(event.target.value)}
				placeholder={placeholder}
				className="form-input mt-1 !px-4 !py-2.5 text-sm"
			/>
			{hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
			<FieldError errors={errors} field={field} />
		</div>
	);
}

export default function KalkulatorLemburPage() {
	const [sistemKerja, setSistemKerja] = useState<SistemKerja>("5-hari");
	const [jenisUpah, setJenisUpah] = useState<JenisUpahLembur>("bulanan");
	const [upahPokok, setUpahPokok] = useState("5.000.000");
	const [tunjanganTetap, setTunjanganTetap] = useState("190.000");
	const [tunjanganTidakTetap, setTunjanganTidakTetap] = useState("0");
	const [upahHarian, setUpahHarian] = useState("");
	const [rataRata, setRataRata] = useState("");
	const [upahMinimum, setUpahMinimum] = useState("");
	const [baris, setBaris] = useState<BarisForm[]>([
		{ id: 1, jenisHari: "hari-kerja", jam: "3", jumlahHari: "4" },
		{ id: 2, jenisHari: "hari-libur", jam: "8", jumlahHari: "1" },
	]);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	const result = useMemo(
		() =>
			hitungLembur({
				sistemKerja,
				jenisUpah,
				upahPokok: parseIdrInput(upahPokok),
				tunjanganTetap: parseIdrInput(tunjanganTetap),
				tunjanganTidakTetap: parseIdrInput(tunjanganTidakTetap),
				upahHarian: parseIdrInput(upahHarian),
				rataRataSatuanHasil: parseIdrInput(rataRata),
				upahMinimum: parseIdrInput(upahMinimum),
				baris: baris.map((b) => ({
					jenisHari: b.jenisHari,
					jam: parseBulat(b.jam),
					jumlahHari: parseBulat(b.jumlahHari),
				})),
			}),
		[
			sistemKerja,
			jenisUpah,
			upahPokok,
			tunjanganTetap,
			tunjanganTidakTetap,
			upahHarian,
			rataRata,
			upahMinimum,
			baris,
		]
	);
	const errors = result.errors;

	const updateBaris = (id: number, patch: Partial<BarisForm>) => {
		setBaris((current) =>
			current.map((b) => (b.id === id ? { ...b, ...patch } : b))
		);
	};

	const addBaris = () => {
		setBaris((current) => {
			if (current.length >= MAKS_BARIS) return current;
			nextId += 1;
			return [
				...current,
				{ id: nextId, jenisHari: "hari-kerja", jam: "1", jumlahHari: "1" },
			];
		});
	};

	const removeBaris = (id: number) => {
		setBaris((current) =>
			current.length > 1 ? current.filter((b) => b.id !== id) : current
		);
	};

	return (
		<>
			<SEOHead
				title="Kalkulator Lembur: Cara Hitung Lembur per Jam sesuai UU 27/2026"
				description="Hitung upah lembur per jam di hari kerja, hari istirahat, dan hari libur resmi. Rumus UU 27/2026 Pasal 116 dan PP 35/2021, untuk 5 atau 6 hari kerja. Gratis dan dihitung di browser."
				keywords="kalkulator lembur, perhitungan lembur, hitung lembur, cara hitung lembur per jam, rumus lembur, lembur hari libur"
				type="website"
			/>
			<script type="application/ld+json">
				{JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Kalkulator Lembur Omniflow",
					url: `https://omniflow.id${ROUTE}`,
					inLanguage: "id",
					description:
						"Kalkulator upah lembur per jam di hari kerja, hari istirahat mingguan, dan hari libur resmi menurut UU 27/2026 dan PP 35/2021.",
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
							<Calculator className="h-3.5 w-3.5" />
							Gratis · UU 27/2026
						</span>
						<h1 className="mt-4 text-slate-900">Kalkulator Lembur</h1>
						<p className="mt-4 text-lg text-slate-600">
							Hitung upah lembur karyawan per jam, di hari kerja maupun di hari
							istirahat dan hari libur resmi. Isi upah sebulan, lalu tambahkan
							jam lembur untuk setiap jenis hari.
						</p>
					</div>

					<div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
						<div className="card-feature space-y-6 lg:col-span-7">
							<section aria-labelledby="upah-lembur">
								<h2
									id="upah-lembur"
									className="text-xl font-bold text-slate-900"
								>
									Upah dan hari kerja
								</h2>
								<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
									<div>
										<label
											htmlFor="sistem-kerja"
											className="block text-xs font-semibold text-slate-600"
										>
											Hari kerja per minggu
										</label>
										<select
											id="sistem-kerja"
											value={sistemKerja}
											onChange={(event) =>
												setSistemKerja(event.target.value as SistemKerja)
											}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										>
											<option value="5-hari">
												5 hari kerja (8 jam sehari)
											</option>
											<option value="6-hari">
												6 hari kerja (7 jam sehari)
											</option>
										</select>
									</div>
									<div>
										<label
											htmlFor="jenis-upah-lembur"
											className="block text-xs font-semibold text-slate-600"
										>
											Cara pembayaran upah
										</label>
										<select
											id="jenis-upah-lembur"
											value={jenisUpah}
											onChange={(event) =>
												setJenisUpah(event.target.value as JenisUpahLembur)
											}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										>
											<option value="bulanan">Bulanan</option>
											<option value="harian">Harian</option>
											<option value="satuan-hasil">Satuan hasil</option>
										</select>
									</div>
									{jenisUpah === "bulanan" && (
										<>
											<RupiahField
												id="upah-pokok-lembur"
												label="Upah pokok per bulan (Rp)"
												value={upahPokok}
												onChange={setUpahPokok}
												placeholder="Contoh: 5.000.000"
												errors={errors}
												field="upahPokok"
											/>
											<RupiahField
												id="tunjangan-tetap-lembur"
												label="Tunjangan tetap per bulan (Rp)"
												value={tunjanganTetap}
												onChange={setTunjanganTetap}
												errors={errors}
												field="tunjanganTetap"
											/>
											<RupiahField
												id="tunjangan-tidak-tetap-lembur"
												label="Tunjangan tidak tetap per bulan (Rp)"
												value={tunjanganTidakTetap}
												onChange={setTunjanganTidakTetap}
												hint="Tidak masuk dasar perhitungan, hanya untuk cek batas 75%."
												errors={errors}
												field="tunjanganTidakTetap"
											/>
										</>
									)}
									{jenisUpah === "harian" && (
										<RupiahField
											id="upah-harian-lembur"
											label="Upah per hari (Rp)"
											value={upahHarian}
											onChange={setUpahHarian}
											placeholder="Contoh: 200.000"
											hint={`Upah sebulan dihitung ${sistemKerja === "6-hari" ? "25" : "21"} kali upah sehari.`}
											errors={errors}
											field="upahHarian"
										/>
									)}
									{jenisUpah === "satuan-hasil" && (
										<>
											<RupiahField
												id="rata-rata-lembur"
												label="Rata-rata penghasilan 12 bulan terakhir (Rp)"
												value={rataRata}
												onChange={setRataRata}
												placeholder="Contoh: 4.500.000"
												errors={errors}
												field="rataRataSatuanHasil"
											/>
											<RupiahField
												id="upah-minimum-lembur"
												label="Upah minimum tempat bekerja (Rp)"
												value={upahMinimum}
												onChange={setUpahMinimum}
												placeholder="Kosongkan jika tidak dicek"
												hint="Bila rata-rata lebih rendah, dipakai upah minimum."
												errors={errors}
												field="upahMinimum"
											/>
										</>
									)}
								</div>
							</section>

							<section
								aria-labelledby="jam-lembur"
								className="border-t border-slate-100 pt-6"
							>
								<h2
									id="jam-lembur"
									className="text-xl font-bold text-slate-900"
								>
									Jam lembur
								</h2>
								<p className="mt-1 text-sm text-slate-500">
									Satu baris untuk setiap pola lembur, misalnya 3 jam di hari
									kerja selama 4 hari.
								</p>
								<div className="mt-4 space-y-4">
									{baris.map((b, index) => {
										const prefix = `baris.${index}`;
										return (
											<fieldset
												key={b.id}
												className="relative rounded-xl border border-slate-200 p-4"
											>
												<legend className="float-left w-full py-2 pr-24 text-sm font-semibold text-slate-900">
													Lembur {index + 1}
												</legend>
												{baris.length > 1 && (
													<button
														type="button"
														onClick={() => removeBaris(b.id)}
														aria-label={`Hapus lembur ${index + 1}`}
														className="absolute right-2 top-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate-500 hover:text-red-700"
													>
														<Trash2 className="h-4 w-4" />
														Hapus
													</button>
												)}
												<div className="clear-both grid grid-cols-1 gap-4 pt-2 sm:grid-cols-4">
													<div className="sm:col-span-2">
														<label
															htmlFor={`jenis-hari-${b.id}`}
															className="block text-xs font-semibold text-slate-600"
														>
															Jenis hari
														</label>
														<select
															id={`jenis-hari-${b.id}`}
															value={b.jenisHari}
															onChange={(event) =>
																updateBaris(b.id, {
																	jenisHari: event.target
																		.value as JenisHariLembur,
																})
															}
															className="form-input mt-1 !px-4 !py-2.5 text-sm"
														>
															<option value="hari-kerja">
																{JENIS_HARI_LABEL["hari-kerja"]}
															</option>
															<option value="hari-libur">
																{JENIS_HARI_LABEL["hari-libur"]}
															</option>
															{sistemKerja === "6-hari" && (
																<option value="libur-hari-terpendek">
																	{JENIS_HARI_LABEL["libur-hari-terpendek"]}
																</option>
															)}
														</select>
														<FieldError
															errors={errors}
															field={`${prefix}.jenisHari`}
														/>
													</div>
													<div>
														<label
															htmlFor={`jam-${b.id}`}
															className="block text-xs font-semibold text-slate-600"
														>
															Jam per hari
														</label>
														<input
															id={`jam-${b.id}`}
															type="text"
															inputMode="numeric"
															value={b.jam}
															onChange={(event) =>
																updateBaris(b.id, { jam: event.target.value })
															}
															className="form-input mt-1 !px-4 !py-2.5 text-sm"
														/>
														<FieldError
															errors={errors}
															field={`${prefix}.jam`}
														/>
													</div>
													<div>
														<label
															htmlFor={`hari-${b.id}`}
															className="block text-xs font-semibold text-slate-600"
														>
															Jumlah hari
														</label>
														<input
															id={`hari-${b.id}`}
															type="text"
															inputMode="numeric"
															value={b.jumlahHari}
															onChange={(event) =>
																updateBaris(b.id, {
																	jumlahHari: event.target.value,
																})
															}
															className="form-input mt-1 !px-4 !py-2.5 text-sm"
														/>
														<FieldError
															errors={errors}
															field={`${prefix}.jumlahHari`}
														/>
													</div>
												</div>
											</fieldset>
										);
									})}
								</div>
								{baris.length < MAKS_BARIS && (
									<button
										type="button"
										onClick={addBaris}
										className="btn-secondary mt-4 !px-5 !py-2.5 text-sm"
									>
										<Plus className="mr-2 h-4 w-4" />
										Tambah lembur
									</button>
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
									Total upah lembur
								</p>
								{result.status === "invalid" ? (
									<div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
										{errors.find((error) => error.field === "baris")?.message ??
											"Periksa isian yang ditandai merah."}
									</div>
								) : (
									<>
										<p
											className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
											data-testid="lembur-total"
										>
											{formatIdr(result.total ?? 0)}
										</p>
										<p className="mt-2 text-sm text-slate-600">
											{result.totalJam} jam lembur, sebelum pajak penghasilan.
										</p>
										<dl className="mt-5 text-sm">
											<div className="flex justify-between gap-4 py-2.5">
												<dt className="text-slate-600">
													Upah sebulan
													{result.upahSebulanMemakaiUpahMinimum && (
														<span className="mt-0.5 block text-xs text-slate-500">
															Memakai upah minimum
														</span>
													)}
												</dt>
												<dd className="text-right font-medium text-slate-900">
													{formatIdr(result.upahSebulan)}
												</dd>
											</div>
											<div className="flex justify-between gap-4 border-t border-slate-100 py-2.5">
												<dt className="text-slate-600">
													Upah sejam
													<span className="mt-0.5 block text-xs text-slate-500">
														Upah sebulan ÷ 173
													</span>
												</dt>
												<dd className="text-right font-medium text-slate-900">
													{formatIdr(result.upahSejam)}
												</dd>
											</div>
											{result.baris.map((b) => (
												<div
													key={b.index}
													className="flex justify-between gap-4 border-t border-slate-100 py-2.5"
												>
													<dt className="text-slate-600">
														Lembur {b.index + 1}:{" "}
														{JENIS_HARI_LABEL[b.jenisHari].toLowerCase()}
														<span className="mt-0.5 block text-xs text-slate-500">
															({b.rincian}) × {b.jumlahHari} hari
														</span>
													</dt>
													<dd className="text-right font-semibold text-slate-900">
														{formatIdr(b.nilai)}
													</dd>
												</div>
											))}
										</dl>

										{result.peringatan.length > 0 && (
											<div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
												<p className="flex items-center gap-2 font-semibold">
													<AlertTriangle className="h-4 w-4 shrink-0" />
													Perlu dicek
												</p>
												<ul className="mt-2 list-disc space-y-1 pl-5">
													{result.peringatan.map((pesan) => (
														<li key={pesan}>{pesan}</li>
													))}
												</ul>
											</div>
										)}

										{result.dasar75Persen !== null && (
											<p className="mt-5 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
												Upah pokok dan tunjangan tetap kurang dari 75% upah
												keseluruhan. PP 35/2021 Pasal 32 ayat 4 memakai 75% upah
												keseluruhan ({formatIdr(result.dasar75Persen)}) sebagai
												dasar. UU 27/2026 Pasal 116 ayat 3 menyebut upah pokok
												dan tunjangan tetap. Total di atas memakai rumus UU
												27/2026.
											</p>
										)}
									</>
								)}

								<div className="mt-6 border-t border-slate-100 pt-5 text-xs text-slate-500">
									<p className="font-semibold text-slate-700">Dasar hukum</p>
									<p className="mt-1">
										UU 27/2026 Pasal 115 dan 116 untuk lembur di hari kerja; PP
										35/2021 Pasal 31 sampai 33 untuk hari istirahat, hari libur
										resmi, dan upah harian, yang tetap berlaku selama tidak
										bertentangan (UU 27/2026 Pasal 310).
									</p>
									<p className="mt-2">
										Tanggal data: 21 Desember 2026. Rumus dapat berubah saat
										peraturan pemerintah tentang waktu kerja lembur terbit
										(Pasal 116 ayat 5).
									</p>
								</div>
							</div>

							<div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
								<h2 className="text-base font-bold text-slate-900">
									Tools HR lain
								</h2>
								<ul className="mt-3 space-y-2 text-sm">
									<li>
										<Link
											to="/id/tools/kalkulator-cuti"
											className="font-semibold text-blue-700 hover:underline"
										>
											Kalkulator cuti karyawan
										</Link>
									</li>
									<li>
										<Link
											to="/id/tools/kalkulator-pph-21"
											className="font-semibold text-blue-700 hover:underline"
										>
											Kalkulator PPh 21
										</Link>
									</li>
									<li>
										<Link
											to="/id/tools/umk"
											className="font-semibold text-blue-700 hover:underline"
										>
											Daftar UMP dan UMK 2027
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
						<section aria-labelledby="cara-hitung-lembur">
							<h2
								id="cara-hitung-lembur"
								className="text-2xl font-bold text-slate-900"
							>
								Cara hitung lembur per jam
							</h2>
							<div className="mt-4 space-y-4 leading-7 text-slate-600">
								<p>
									Upah sejam adalah upah pokok ditambah tunjangan tetap, dibagi
									173 (UU 27/2026 Pasal 116 ayat 3). Di hari kerja, jam lembur
									pertama dibayar 1,5 kali upah sejam dan setiap jam berikutnya
									2 kali upah sejam.
								</p>
								<p>
									Contoh: upah pokok Rp5.000.000 dan tunjangan tetap Rp190.000.
									Upah sejam Rp5.190.000 ÷ 173 = Rp30.000. Lembur 3 jam di hari
									kerja = (1 × 1,5 + 2 × 2) × Rp30.000 = Rp165.000.
								</p>
								<p>
									Lembur di hari kerja paling lama 4 jam sehari dan 18 jam
									seminggu, dengan persetujuan pekerja dan perintah tertulis
									atau lewat media digital (Pasal 116 ayat 1).
								</p>
							</div>
						</section>

						<section aria-labelledby="lembur-hari-libur">
							<h2
								id="lembur-hari-libur"
								className="text-2xl font-bold text-slate-900"
							>
								Lembur di hari istirahat dan hari libur resmi
							</h2>
							<p className="mt-4 leading-7 text-slate-600">
								Tarifnya diatur PP 35/2021 Pasal 31 ayat 2 dan 3, dan berbeda
								menurut jumlah hari kerja per minggu.
							</p>
							<div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
								{(["5-hari", "6-hari"] as SistemKerja[]).map((sistem) => (
									<div
										key={sistem}
										className="overflow-hidden rounded-xl border border-slate-200 bg-white"
									>
										<table className="w-full text-left text-sm">
											<caption className="bg-slate-50 px-4 py-3 text-left font-semibold text-slate-900">
												{sistem === "5-hari" ? "5 hari kerja" : "6 hari kerja"}
											</caption>
											<thead className="sr-only">
												<tr>
													<th scope="col">Jam lembur</th>
													<th scope="col">Upah</th>
												</tr>
											</thead>
											<tbody>
												{TABEL_LIBUR[sistem].map(([jam, upah]) => (
													<tr key={jam} className="border-t border-slate-100">
														<td className="px-4 py-2 text-slate-600">{jam}</td>
														<td className="px-4 py-2 text-right font-medium text-slate-900">
															{upah}
														</td>
													</tr>
												))}
											</tbody>
										</table>
									</div>
								))}
							</div>
							<p className="mt-3 text-sm text-slate-500">
								Pada 6 hari kerja, bila libur resmi jatuh di hari kerja
								terpendek: jam ke-1 sampai ke-5 dibayar 2 kali, jam ke-6 3 kali,
								jam ke-7 sampai ke-9 4 kali upah sejam.
							</p>
						</section>

						<section aria-labelledby="faq-lembur">
							<h2 id="faq-lembur" className="text-2xl font-bold text-slate-900">
								Pertanyaan tentang lembur
							</h2>
							<div className="mt-6 space-y-6">
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Berapa jam lembur maksimal dalam sehari?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Paling lama 4 jam sehari dan 18 jam seminggu (UU 27/2026
										Pasal 116 ayat 1). Batas ini tidak berlaku bagi sektor usaha
										atau pekerjaan tertentu (Pasal 116 ayat 4).
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Bagaimana menghitung lembur karyawan harian?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Upah sebulan sama dengan upah sehari dikali 25 untuk 6 hari
										kerja atau dikali 21 untuk 5 hari kerja (PP 35/2021 Pasal 33
										ayat 1). Setelah itu upah sejam dihitung dengan pembagi 173.
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Apakah pemberi kerja wajib memberi makan saat lembur?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Ya, bila lembur 4 jam atau lebih, pemberi kerja memberi
										makanan dan minuman paling sedikit 1.400 kilokalori, dan
										tidak dapat diganti uang (PP 35/2021 Pasal 29).
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Apa sanksi lembur tanpa persetujuan pekerja?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Pemberi kerja dapat dikenai sanksi administratif berupa
										peringatan tertulis, denda administratif, pembatasan
										kegiatan usaha, atau pencabutan perizinan berusaha (UU
										27/2026 Pasal 117).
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
