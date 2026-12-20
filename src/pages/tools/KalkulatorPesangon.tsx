import { ArrowLeft, Calculator, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";
import {
	ATURAN_ALASAN,
	type AlasanPhk,
	hitungPesangon,
	type JenisUpahPesangon,
	type PesangonError,
} from "../../lib/tools/pesangon";
import { formatIdr, parseIdrInput } from "../../lib/tools/thr";

const ROUTE = "/id/tools/kalkulator-pesangon";

const GRUP_ALASAN: { label: string; alasan: AlasanPhk[] }[] = [
	{
		label: "Kondisi perusahaan",
		alasan: [
			"tutup-permanen",
			"tutup-rugi",
			"merger-pemberi-kerja-menolak",
			"merger-pekerja-menolak",
			"kahar",
			"pkpu-pailit",
		],
	},
	{
		label: "Kondisi pekerja",
		alasan: ["pensiun", "sakit-berkepanjangan", "meninggal"],
	},
	{
		label: "Permohonan dan pengunduran diri",
		alasan: [
			"permohonan-pekerja",
			"permohonan-tidak-terbukti",
			"mengundurkan-diri",
		],
	},
	{
		label: "Pelanggaran dan penahanan",
		alasan: [
			"pelanggaran",
			"mangkir",
			"ditahan-tidak-merugikan",
			"ditahan-merugikan",
			"ditahan-bersalah",
		],
	},
];

const TABEL_PESANGON = [
	["Kurang dari 1 tahun", "1 bulan upah"],
	["1 sampai kurang dari 2 tahun", "2 bulan upah"],
	["2 sampai kurang dari 3 tahun", "3 bulan upah"],
	["3 sampai kurang dari 4 tahun", "4 bulan upah"],
	["4 sampai kurang dari 5 tahun", "5 bulan upah"],
	["5 sampai kurang dari 6 tahun", "6 bulan upah"],
	["6 sampai kurang dari 7 tahun", "7 bulan upah"],
	["7 sampai kurang dari 8 tahun", "8 bulan upah"],
	["8 tahun atau lebih", "9 bulan upah"],
];

const TABEL_PENGHARGAAN = [
	["3 sampai kurang dari 6 tahun", "2 bulan upah"],
	["6 sampai kurang dari 9 tahun", "3 bulan upah"],
	["9 sampai kurang dari 12 tahun", "4 bulan upah"],
	["12 sampai kurang dari 15 tahun", "5 bulan upah"],
	["15 sampai kurang dari 18 tahun", "6 bulan upah"],
	["18 sampai kurang dari 21 tahun", "7 bulan upah"],
	["21 sampai kurang dari 24 tahun", "8 bulan upah"],
	["24 tahun atau lebih", "10 bulan upah"],
];

function formatFaktor(faktor: number): string {
	return faktor === 0
		? "Tidak ada"
		: `${String(faktor).replace(".", ",")} kali`;
}

function FieldError({
	errors,
	field,
}: {
	errors: PesangonError[];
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
	errors: PesangonError[];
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

function Row({
	label,
	value,
	detail,
	strong,
}: {
	label: string;
	value: string;
	detail?: string;
	strong?: boolean;
}) {
	return (
		<div className="flex justify-between gap-4 border-t border-slate-100 py-2.5 first:border-t-0">
			<dt className="text-slate-600">
				{label}
				{detail && (
					<span className="mt-0.5 block text-xs text-slate-500">{detail}</span>
				)}
			</dt>
			<dd
				className={`text-right ${strong ? "font-semibold text-slate-900" : "font-medium text-slate-900"}`}
			>
				{value}
			</dd>
		</div>
	);
}

export default function KalkulatorPesangonPage() {
	const [alasan, setAlasan] = useState<AlasanPhk>("tutup-permanen");
	const [tanggalMulai, setTanggalMulai] = useState("2019-03-01");
	const [tanggalBerakhir, setTanggalBerakhir] = useState("2027-02-28");
	const [jenisUpah, setJenisUpah] = useState<JenisUpahPesangon>("bulanan");
	const [upahPokok, setUpahPokok] = useState("6.000.000");
	const [tunjanganTetap, setTunjanganTetap] = useState("1.000.000");
	const [upahHarian, setUpahHarian] = useState("");
	const [rataRata, setRataRata] = useState("");
	const [upahMinimum, setUpahMinimum] = useState("");
	const [uangPisah, setUangPisah] = useState("");
	const [penggantianCuti, setPenggantianCuti] = useState("0");
	const [ongkosPulang, setOngkosPulang] = useState("0");
	const [hakLain, setHakLain] = useState("0");
	const [usahaMikroKecil, setUsahaMikroKecil] = useState(false);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	const result = useMemo(
		() =>
			hitungPesangon({
				alasan,
				tanggalMulai,
				tanggalBerakhir,
				jenisUpah,
				upahPokok: parseIdrInput(upahPokok),
				tunjanganTetap: parseIdrInput(tunjanganTetap),
				upahHarian: parseIdrInput(upahHarian),
				rataRataSatuanHasil: parseIdrInput(rataRata),
				upahMinimum: parseIdrInput(upahMinimum),
				uangPisahDiatur:
					uangPisah.trim() === "" ? null : parseIdrInput(uangPisah),
				penggantianCuti: parseIdrInput(penggantianCuti),
				ongkosPulang: parseIdrInput(ongkosPulang),
				hakLain: parseIdrInput(hakLain),
				usahaMikroKecil,
			}),
		[
			alasan,
			tanggalMulai,
			tanggalBerakhir,
			jenisUpah,
			upahPokok,
			tunjanganTetap,
			upahHarian,
			rataRata,
			upahMinimum,
			uangPisah,
			penggantianCuti,
			ongkosPulang,
			hakLain,
			usahaMikroKecil,
		]
	);
	const aturan = ATURAN_ALASAN[alasan];
	const errors = result.errors;

	return (
		<>
			<SEOHead
				title="Kalkulator Pesangon PHK: Perhitungan Pesangon UU 27/2026"
				description="Hitung uang pesangon, penghargaan masa kerja, uang penggantian hak, dan uang pisah sesuai alasan PHK menurut UU 27/2026 Pasal 232 sampai 249. Gratis dan dihitung di browser."
				keywords="perhitungan pesangon phk, pesangon phk, hitung pesangon, kalkulator pesangon, pesangon uu 27 2026, uang penghargaan masa kerja, uang pisah karyawan resign"
				type="website"
			/>
			<script type="application/ld+json">
				{JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Kalkulator Pesangon Omniflow",
					url: `https://omniflow.id${ROUTE}`,
					inLanguage: "id",
					description:
						"Kalkulator pesangon, penghargaan masa kerja, uang penggantian hak, dan uang pisah per alasan PHK menurut UU 27/2026.",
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
						<h1 className="mt-4 text-slate-900">
							Kalkulator Pesangon UU 27/2026
						</h1>
						<p className="mt-4 text-lg text-slate-600">
							Pilih alasan PHK, isi masa kerja dan upah, lalu lihat rincian uang
							pesangon, uang penghargaan masa kerja, uang penggantian hak, dan
							uang pisah sesuai UU Pelindungan Ketenagakerjaan.
						</p>
					</div>

					<div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
						<div className="card-feature space-y-6 lg:col-span-7">
							<section aria-labelledby="alasan-phk">
								<h2
									id="alasan-phk"
									className="text-xl font-bold text-slate-900"
								>
									Alasan PHK
								</h2>
								<label
									htmlFor="alasan"
									className="mt-4 block text-xs font-semibold text-slate-600"
								>
									Alasan berakhirnya hubungan kerja
								</label>
								<select
									id="alasan"
									value={alasan}
									onChange={(event) =>
										setAlasan(event.target.value as AlasanPhk)
									}
									className="form-input mt-1 !px-4 !py-2.5 text-sm"
								>
									{GRUP_ALASAN.map((grup) => (
										<optgroup key={grup.label} label={grup.label}>
											{grup.alasan.map((key) => (
												<option key={key} value={key}>
													{ATURAN_ALASAN[key].label}
												</option>
											))}
										</optgroup>
									))}
								</select>
								<p className="mt-2 text-xs text-slate-500">
									{aturan.pasal}: pesangon {formatFaktor(aturan.faktorPesangon)}
									, penghargaan masa kerja{" "}
									{formatFaktor(aturan.faktorPenghargaan)}
									{aturan.uangPisah ? ", ditambah uang pisah" : ""}.
								</p>
							</section>

							<section
								aria-labelledby="masa-kerja"
								className="border-t border-slate-100 pt-6"
							>
								<h2
									id="masa-kerja"
									className="text-xl font-bold text-slate-900"
								>
									Masa kerja
								</h2>
								<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
									<div>
										<label
											htmlFor="tanggal-mulai"
											className="block text-xs font-semibold text-slate-600"
										>
											Tanggal mulai bekerja
										</label>
										<input
											id="tanggal-mulai"
											type="date"
											value={tanggalMulai}
											onChange={(event) => setTanggalMulai(event.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
										<FieldError errors={errors} field="tanggalMulai" />
									</div>
									<div>
										<label
											htmlFor="tanggal-berakhir"
											className="block text-xs font-semibold text-slate-600"
										>
											Hari terakhir bekerja
										</label>
										<input
											id="tanggal-berakhir"
											type="date"
											value={tanggalBerakhir}
											onChange={(event) =>
												setTanggalBerakhir(event.target.value)
											}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
										<FieldError errors={errors} field="tanggalBerakhir" />
									</div>
								</div>
							</section>

							<section
								aria-labelledby="upah"
								className="border-t border-slate-100 pt-6"
							>
								<h2 id="upah" className="text-xl font-bold text-slate-900">
									Upah
								</h2>
								<label
									htmlFor="jenis-upah"
									className="mt-4 block text-xs font-semibold text-slate-600"
								>
									Cara pembayaran upah
								</label>
								<select
									id="jenis-upah"
									value={jenisUpah}
									onChange={(event) =>
										setJenisUpah(event.target.value as JenisUpahPesangon)
									}
									className="form-input mt-1 !px-4 !py-2.5 text-sm"
								>
									<option value="bulanan">Bulanan</option>
									<option value="harian">Harian</option>
									<option value="satuan-hasil">Satuan hasil</option>
								</select>
								<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
									{jenisUpah === "bulanan" && (
										<>
											<RupiahField
												id="upah-pokok"
												label="Upah pokok per bulan (Rp)"
												value={upahPokok}
												onChange={setUpahPokok}
												placeholder="Contoh: 6.000.000"
												errors={errors}
												field="upahPokok"
											/>
											<RupiahField
												id="tunjangan-tetap"
												label="Tunjangan tetap per bulan (Rp)"
												value={tunjanganTetap}
												onChange={setTunjanganTetap}
												hint="Tunjangan tidak tetap tidak masuk dasar perhitungan."
												errors={errors}
												field="tunjanganTetap"
											/>
										</>
									)}
									{jenisUpah === "harian" && (
										<RupiahField
											id="upah-harian"
											label="Upah per hari (Rp)"
											value={upahHarian}
											onChange={setUpahHarian}
											placeholder="Contoh: 200.000"
											hint="Upah sebulan dihitung 30 kali upah sehari."
											errors={errors}
											field="upahHarian"
										/>
									)}
									{jenisUpah === "satuan-hasil" && (
										<>
											<RupiahField
												id="rata-rata"
												label="Rata-rata penghasilan 12 bulan terakhir (Rp)"
												value={rataRata}
												onChange={setRataRata}
												placeholder="Contoh: 4.500.000"
												errors={errors}
												field="rataRataSatuanHasil"
											/>
											<RupiahField
												id="upah-minimum"
												label="Upah minimum di domisili perusahaan (Rp)"
												value={upahMinimum}
												onChange={setUpahMinimum}
												placeholder="Kosongkan jika tidak dicek"
												hint={
													<>
														Bila rata-rata lebih rendah, dasar perhitungan
														memakai upah minimum. Cek angkanya di{" "}
														<Link
															to="/id/tools/umk"
															className="font-semibold text-blue-700 hover:underline"
														>
															daftar UMK 2027
														</Link>
														.
													</>
												}
												errors={errors}
												field="upahMinimum"
											/>
										</>
									)}
								</div>
							</section>

							<section
								aria-labelledby="hak-lain"
								className="border-t border-slate-100 pt-6"
							>
								<h2 id="hak-lain" className="text-xl font-bold text-slate-900">
									Uang penggantian hak
								</h2>
								<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
									<RupiahField
										id="pengganti-cuti"
										label="Cuti tahunan yang belum diambil (Rp)"
										value={penggantianCuti}
										onChange={setPenggantianCuti}
										errors={errors}
										field="penggantianCuti"
									/>
									<RupiahField
										id="ongkos-pulang"
										label="Ongkos pulang ke tempat diterima kerja (Rp)"
										value={ongkosPulang}
										onChange={setOngkosPulang}
										errors={errors}
										field="ongkosPulang"
									/>
									<RupiahField
										id="hak-lain-input"
										label="Hak lain dari PK, PP, atau PKB (Rp)"
										value={hakLain}
										onChange={setHakLain}
										errors={errors}
										field="hakLain"
									/>
									{aturan.uangPisah && (
										<RupiahField
											id="uang-pisah"
											label="Uang pisah yang diatur perusahaan (Rp)"
											value={uangPisah}
											onChange={setUangPisah}
											placeholder="Kosongkan jika belum diatur"
											hint="Bila kosong, dipakai 1 bulan upah sebagai batas paling sedikit."
											errors={errors}
											field="uangPisahDiatur"
										/>
									)}
								</div>
								<label className="mt-4 flex min-h-11 cursor-pointer items-start gap-3 text-sm text-slate-700">
									<input
										type="checkbox"
										checked={usahaMikroKecil}
										onChange={(event) =>
											setUsahaMikroKecil(event.target.checked)
										}
										className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
									/>
									<span>Pemberi kerja usaha mikro atau kecil</span>
								</label>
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
									Total hak PHK
								</p>
								{result.status === "invalid" ? (
									<div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
										Periksa isian yang ditandai merah.
									</div>
								) : (
									<>
										<p
											className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
											data-testid="pesangon-total"
										>
											{result.total === null
												? "Sesuai kesepakatan"
												: formatIdr(result.total)}
										</p>
										{result.usahaMikroKecil && (
											<p className="mt-2 text-sm text-slate-600">
												Di usaha mikro dan kecil, besaran pesangon dan hak
												lainnya ditentukan berdasarkan kesepakatan pemberi kerja
												dan pekerja (Pasal 250). Rincian di bawah memakai tabel
												umum sebagai acuan.
											</p>
										)}
										<dl className="mt-5 text-sm">
											<Row
												label="Masa kerja"
												value={`${result.masaKerja.tahun} tahun ${result.masaKerja.bulan} bulan ${result.masaKerja.hari} hari`}
											/>
											<Row
												label="Dasar upah sebulan"
												value={formatIdr(result.dasarUpah)}
												detail={
													result.dasarUpahMemakaiUpahMinimum
														? "Memakai upah minimum (Pasal 234 ayat 4)"
														: undefined
												}
											/>
											<Row
												label="Uang pesangon"
												value={formatIdr(result.pesangon)}
												detail={
													aturan.faktorPesangon > 0
														? `${result.bulanPesangon} bulan × ${formatFaktor(aturan.faktorPesangon)}`
														: "Tidak berhak untuk alasan ini"
												}
											/>
											<Row
												label="Uang penghargaan masa kerja"
												value={formatIdr(result.penghargaan)}
												detail={
													aturan.faktorPenghargaan === 0
														? "Tidak berhak untuk alasan ini"
														: result.bulanPenghargaan === 0
															? "Masa kerja kurang dari 3 tahun"
															: `${result.bulanPenghargaan} bulan × ${formatFaktor(aturan.faktorPenghargaan)}`
												}
											/>
											<Row
												label="Uang penggantian hak"
												value={formatIdr(result.penggantianHak)}
											/>
											{aturan.uangPisah && (
												<Row
													label="Uang pisah"
													value={formatIdr(result.uangPisah)}
													detail={
														result.uangPisahMinimum
															? "1 bulan upah, batas paling sedikit (Pasal 233 ayat 2)"
															: "Sesuai aturan perusahaan"
													}
												/>
											)}
										</dl>
										<p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
											{aturan.pasal}. Angka pesangon adalah batas paling sedikit
											(Pasal 232 ayat 2), sebelum pajak penghasilan.
											{alasan === "pensiun" &&
												" Iuran program pensiun yang dibayar pemberi kerja dapat diperhitungkan sebagai bagian dari kewajiban ini (Pasal 248)."}
											{alasan === "meninggal" &&
												" Dibayarkan kepada ahli waris (Pasal 249)."}
										</p>
									</>
								)}

								<div className="mt-6 border-t border-slate-100 pt-5 text-xs text-slate-500">
									<p className="font-semibold text-slate-700">Dasar hukum</p>
									<p className="mt-1">
										UU 27/2026 tentang Pelindungan Ketenagakerjaan Pasal 232
										sampai 250.
									</p>
									<p className="mt-2">
										Tanggal data: 21 Desember 2026. Rincian dapat berubah saat
										peraturan pemerintah tentang PHK terbit (Pasal 252), paling
										lambat 28 Oktober 2027.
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
											to="/id/tools/kalkulator-kompensasi-pkwt"
											className="font-semibold text-blue-700 hover:underline"
										>
											Kalkulator kompensasi PKWT
										</Link>
									</li>
									<li>
										<Link
											to="/id/tools/surat-pengunduran-diri"
											className="font-semibold text-blue-700 hover:underline"
										>
											Surat pengunduran diri
										</Link>
									</li>
									<li>
										<Link
											to="/id/tools/kalkulator-cuti"
											className="font-semibold text-blue-700 hover:underline"
										>
											Kalkulator cuti dan uang pengganti cuti
										</Link>
									</li>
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
											to="/id/tools/umk"
											className="font-semibold text-blue-700 hover:underline"
										>
											Daftar UMP dan UMK 2027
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
						<section aria-labelledby="cara-menghitung">
							<h2
								id="cara-menghitung"
								className="text-2xl font-bold text-slate-900"
							>
								Cara menghitung pesangon menurut UU 27/2026
							</h2>
							<div className="mt-4 space-y-4 leading-7 text-slate-600">
								<p>
									Hak PHK terdiri dari uang pesangon, uang penghargaan masa
									kerja, dan uang penggantian hak. Uang pesangon dan penghargaan
									masa kerja dihitung dari tabel masa kerja, lalu dikalikan
									faktor sesuai alasan PHK. Dasar upahnya adalah upah pokok
									ditambah tunjangan tetap (Pasal 234).
								</p>
								<p>
									Contoh: pekerja dengan masa kerja 8 tahun dan upah Rp7.000.000
									terkena PHK karena perusahaan tutup permanen atas keputusan
									pemilik. Pesangon 9 bulan × 1 kali = Rp63.000.000. Penghargaan
									masa kerja 3 bulan × 1,5 kali = Rp31.500.000. Totalnya
									Rp94.500.000 ditambah uang penggantian hak.
								</p>
								<p>
									Ringkasan pasal UU 27/2026 lainnya ada di artikel{" "}
									<Link
										to="/id/blog/uu-pelindungan-ketenagakerjaan-27-2026"
										className="font-semibold text-blue-700 hover:underline"
									>
										UU Pelindungan Ketenagakerjaan
									</Link>
									.
								</p>
							</div>
						</section>

						<section aria-labelledby="tabel-masa-kerja">
							<h2
								id="tabel-masa-kerja"
								className="text-2xl font-bold text-slate-900"
							>
								Tabel pesangon dan penghargaan masa kerja
							</h2>
							<div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
								{[
									{
										judul: "Uang pesangon (Pasal 232 ayat 2)",
										rows: TABEL_PESANGON,
									},
									{
										judul: "Penghargaan masa kerja (Pasal 232 ayat 3)",
										rows: TABEL_PENGHARGAAN,
									},
								].map((tabel) => (
									<div
										key={tabel.judul}
										className="overflow-hidden rounded-xl border border-slate-200 bg-white"
									>
										<table className="w-full text-left text-sm">
											<caption className="bg-slate-50 px-4 py-3 text-left font-semibold text-slate-900">
												{tabel.judul}
											</caption>
											<thead className="sr-only">
												<tr>
													<th scope="col">Masa kerja</th>
													<th scope="col">Besaran</th>
												</tr>
											</thead>
											<tbody>
												{tabel.rows.map(([masa, besaran]) => (
													<tr key={masa} className="border-t border-slate-100">
														<td className="px-4 py-2 text-slate-600">{masa}</td>
														<td className="px-4 py-2 text-right font-medium text-slate-900">
															{besaran}
														</td>
													</tr>
												))}
											</tbody>
										</table>
									</div>
								))}
							</div>
						</section>

						<section aria-labelledby="faktor-alasan">
							<h2
								id="faktor-alasan"
								className="text-2xl font-bold text-slate-900"
							>
								Faktor pengali per alasan PHK
							</h2>
							<div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
								<table className="w-full min-w-[36rem] text-left text-sm">
									<thead className="bg-slate-50 text-slate-900">
										<tr>
											<th scope="col" className="px-4 py-3 font-semibold">
												Alasan PHK
											</th>
											<th scope="col" className="px-4 py-3 font-semibold">
												Pesangon
											</th>
											<th scope="col" className="px-4 py-3 font-semibold">
												Penghargaan
											</th>
											<th scope="col" className="px-4 py-3 font-semibold">
												Pasal
											</th>
										</tr>
									</thead>
									<tbody>
										{GRUP_ALASAN.flatMap((grup) => grup.alasan).map((key) => {
											const item = ATURAN_ALASAN[key];
											return (
												<tr key={key} className="border-t border-slate-100">
													<td className="px-4 py-2 text-slate-700">
														{item.label}
														{item.uangPisah ? " (ditambah uang pisah)" : ""}
													</td>
													<td className="px-4 py-2 text-slate-900">
														{formatFaktor(item.faktorPesangon)}
													</td>
													<td className="px-4 py-2 text-slate-900">
														{formatFaktor(item.faktorPenghargaan)}
													</td>
													<td className="px-4 py-2 text-slate-600">
														{item.pasal}
													</td>
												</tr>
											);
										})}
									</tbody>
								</table>
							</div>
							<p className="mt-3 text-sm text-slate-500">
								Semua alasan di atas juga mendapat uang penggantian hak (Pasal
								232 ayat 4).
							</p>
						</section>

						<section aria-labelledby="faq-pesangon">
							<h2
								id="faq-pesangon"
								className="text-2xl font-bold text-slate-900"
							>
								Pertanyaan tentang pesangon
							</h2>
							<div className="mt-6 space-y-6">
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Apakah karyawan yang resign dapat pesangon?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Tidak. Pekerja yang mengundurkan diri sesuai syarat mendapat
										uang penggantian hak dan uang pisah (Pasal 242). Surat
										pengunduran diri diajukan tertulis paling lambat 30 hari
										sebelumnya.
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Apakah karyawan kontrak (PKWT) dapat pesangon?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Saat PKWT berakhir, karyawan kontrak mendapat uang
										kompensasi, bukan pesangon. Hitung dengan{" "}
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
										Komponen upah apa yang dipakai untuk menghitung pesangon?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Upah pokok dan tunjangan tetap. Untuk upah harian, upah
										sebulan sama dengan 30 kali upah sehari. Untuk upah satuan
										hasil, dipakai rata-rata 12 bulan terakhir, dan bila lebih
										rendah dari upah minimum, dipakai upah minimum (Pasal 234).
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Apakah perhitungan pesangon UU Cipta Kerja masih berlaku?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Untuk PHK sejak 28 Oktober 2026, tidak. UU 27/2026 mencabut
										ketentuan ketenagakerjaan dalam UU 6/2023 tentang Cipta
										Kerja (Pasal 311). Gugatan perselisihan hubungan industrial
										yang sudah didaftarkan sebelum UU 27/2026 berlaku tetap
										diselesaikan dengan aturan lama (Pasal 300).
									</p>
								</article>
								<article>
									<h3 className="text-lg font-semibold text-slate-900">
										Apa sanksinya bila pesangon tidak dibayar?
									</h3>
									<p className="mt-2 leading-7 text-slate-600">
										Pemberi kerja yang dengan sengaja tidak membayar pesangon,
										penghargaan masa kerja, dan uang penggantian hak dapat
										dipidana penjara paling lama 4 tahun atau denda paling
										banyak kategori IV (Pasal 295).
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
