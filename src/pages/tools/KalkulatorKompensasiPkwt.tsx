import {
	AlertTriangle,
	ArrowLeft,
	Calculator,
	Plus,
	ShieldCheck,
	Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";
import { formatTanggalIndonesia } from "../../lib/tools/employment-letter";
import {
	akhirSetelahBulan,
	hitungKompensasiPkwt,
	type JenisUpah,
	MAKS_PERIODE,
	type PkwtPeriodResult,
} from "../../lib/tools/pkwt";
import { formatIdr, parseIdrInput } from "../../lib/tools/thr";

interface PeriodForm {
	id: number;
	mulai: string;
	berakhir: string;
	upahPokok: string;
	tunjangan: string;
	jenisUpah: JenisUpah;
}

const JENIS_UPAH_LABEL: Record<JenisUpah, string> = {
	"pokok-tunjangan-tetap": "Pokok + tunjangan tetap",
	"tanpa-komponen": "Tanpa komponen tunjangan",
	"pokok-tunjangan-tidak-tetap": "Pokok + tunjangan tidak tetap",
};

const TEKS_TKA =
	"Tidak berlaku untuk tenaga kerja asing (PP 35/2021 Pasal 15 ayat 5)";

let nextId = 2;

function nextPeriodStart(berakhir: string): string {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(berakhir);
	if (!match) return "";
	const date = new Date(
		Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + 1)
	);
	return date.toISOString().slice(0, 10);
}

function fieldError(
	errors: { field: string; message: string }[],
	field: string
): string | undefined {
	return errors.find((error) => error.field === field)?.message;
}

function FieldError({ message }: { message?: string }) {
	if (!message) return null;
	return <p className="mt-1.5 text-xs font-medium text-red-700">{message}</p>;
}

function PeriodResultCard({
	item,
	tka,
	usahaMikroKecil,
}: {
	item: PkwtPeriodResult;
	tka: boolean;
	usahaMikroKecil: boolean;
}) {
	const dipotong = item.berakhirDihitung !== item.berakhirRencana;
	return (
		<div className="rounded-xl border border-slate-200 p-4 text-sm">
			<div className="flex flex-wrap items-baseline justify-between gap-2">
				<p className="font-semibold text-slate-900">{item.label}</p>
				<p className="text-xs text-slate-500">
					{formatTanggalIndonesia(item.mulai)} s.d.{" "}
					{formatTanggalIndonesia(item.berakhirDihitung)}
				</p>
			</div>
			{item.jedaHari > 0 && (
				<p className="mt-2 text-xs text-amber-700">
					Ada jeda {item.jedaHari} hari; UU 27/2026 tidak mengatur pembaruan
					setelah jeda.
				</p>
			)}
			{dipotong && (
				<p className="mt-2 text-xs text-slate-500">
					Dihitung sampai tanggal berakhir sebenarnya (rencana:{" "}
					{formatTanggalIndonesia(item.berakhirRencana)}).
				</p>
			)}
			<dl className="mt-3 space-y-2">
				<div className="flex justify-between gap-4">
					<dt className="text-slate-500">Masa kerja</dt>
					<dd className="text-right font-medium text-slate-900">
						{item.bulanPenuh} bulan {item.sisaHari} hari
					</dd>
				</div>
				<div className="flex justify-between gap-4">
					<dt className="text-slate-500">Dasar upah</dt>
					<dd className="text-right font-medium text-slate-900">
						{formatIdr(item.dasarUpah)}
					</dd>
				</div>
				{!tka && (
					<div className="flex justify-between gap-4">
						<dt className="text-slate-500">Rumus</dt>
						<dd className="text-right font-mono text-xs text-slate-700">
							{item.rumus}
						</dd>
					</div>
				)}
				<div className="flex justify-between gap-4 border-t border-slate-100 pt-2">
					<dt className="text-slate-500">Uang kompensasi</dt>
					<dd className="text-right font-semibold text-slate-900">
						{tka || item.kompensasi === null
							? TEKS_TKA
							: formatIdr(item.kompensasi)}
					</dd>
				</div>
			</dl>
			{!tka && item.kurangDariSebulan && (
				<p className="mt-2 text-xs text-slate-600">
					Rp0 karena masa kerja kurang dari 1 bulan (PP 35/2021 Pasal 15 ayat
					3).
				</p>
			)}
			{!tka && usahaMikroKecil && !item.kurangDariSebulan && (
				<p className="mt-2 text-xs text-slate-600">
					Angka acuan rumus; besaran untuk usaha mikro dan kecil sesuai
					kesepakatan (PP 35/2021 Pasal 16 ayat 6).
				</p>
			)}
			<p className="mt-3 text-xs text-slate-600">
				Pemberitahuan tertulis perpanjangan paling lambat{" "}
				{formatTanggalIndonesia(item.batasPemberitahuan)}.
			</p>
		</div>
	);
}

export default function KalkulatorKompensasiPkwtPage() {
	const [periods, setPeriods] = useState<PeriodForm[]>([
		{
			id: 1,
			mulai: "2027-01-01",
			berakhir: "2027-12-31",
			upahPokok: "5.000.000",
			tunjangan: "1.000.000",
			jenisUpah: "pokok-tunjangan-tetap",
		},
	]);
	const [tka, setTka] = useState(false);
	const [usahaMikroKecil, setUsahaMikroKecil] = useState(false);
	const [diakhiriLebihAwal, setDiakhiriLebihAwal] = useState(false);
	const [tanggalSebenarnya, setTanggalSebenarnya] = useState("");

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	const result = useMemo(
		() =>
			hitungKompensasiPkwt({
				periode: periods.map((period) => ({
					mulai: period.mulai,
					berakhir: period.berakhir,
					upahPokok: parseIdrInput(period.upahPokok),
					tunjangan:
						period.jenisUpah === "tanpa-komponen"
							? 0
							: parseIdrInput(period.tunjangan),
					jenisUpah: period.jenisUpah,
				})),
				tka,
				usahaMikroKecil,
				tanggalBerakhirSebenarnya: diakhiriLebihAwal ? tanggalSebenarnya : null,
			}),
		[periods, tka, usahaMikroKecil, diakhiriLebihAwal, tanggalSebenarnya]
	);

	const updatePeriod = (id: number, patch: Partial<PeriodForm>) => {
		setPeriods((current) =>
			current.map((period) =>
				period.id === id ? { ...period, ...patch } : period
			)
		);
	};

	const addPeriod = () => {
		setPeriods((current) => {
			if (current.length >= MAKS_PERIODE) return current;
			const last = current[current.length - 1];
			const mulai = nextPeriodStart(last.berakhir);
			nextId += 1;
			return [
				...current,
				{
					...last,
					id: nextId,
					mulai,
					berakhir: akhirSetelahBulan(mulai, 12),
				},
			];
		});
	};

	const removePeriod = (id: number) => {
		setPeriods((current) =>
			current.length > 1
				? current.filter((period) => period.id !== id)
				: current
		);
	};

	const errors = result.errors;
	const generalErrors = errors.filter((error) => error.field === "periode");

	return (
		<>
			<SEOHead
				title="Kalkulator Kompensasi PKWT: Cara Menghitung sesuai UU 27/2026"
				description="Hitung uang kompensasi PKWT per periode kontrak dengan rumus PP 35/2021, lalu cek batas kontrak 2 tahun dan 2 kali perpanjangan menurut UU 27/2026 Pasal 82. Gratis dan dihitung di browser."
				keywords="kalkulator kompensasi pkwt, kompensasi pkwt, uang kompensasi karyawan kontrak, kontrak kerja maksimal berapa tahun, pkwt uu 27 2026"
				type="website"
			/>
			<script type="application/ld+json">
				{JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Kalkulator Kompensasi PKWT Omniflow",
					url: "https://omniflow.id/id/tools/kalkulator-kompensasi-pkwt",
					inLanguage: "id",
					description:
						"Kalkulator uang kompensasi PKWT per periode dengan rumus PP 35/2021 dan peringatan batas kontrak UU 27/2026 Pasal 82.",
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
							UU 27/2026 dan PP 35/2021
						</span>
						<h1 className="mt-4 text-slate-900">Kalkulator Kompensasi PKWT</h1>
						<p className="mt-4 text-lg text-slate-600">
							Hitung uang kompensasi karyawan kontrak untuk setiap periode PKWT
							dan perpanjangannya, lalu cek apakah susunan kontrak melewati
							batas 2 tahun dan 2 kali perpanjangan.
						</p>
					</div>

					<div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
						<div className="card-feature lg:col-span-7">
							<h2 className="text-xl font-bold text-slate-900">
								Periode kontrak
							</h2>
							<div className="mt-6 space-y-6">
								{periods.map((period, index) => {
									const prefix = `periode.${index}`;
									const label =
										index === 0 ? "Periode awal" : `Perpanjangan ke-${index}`;
									return (
										<fieldset
											key={period.id}
											className="relative rounded-xl border border-slate-200 p-4"
										>
											<legend className="float-left w-full py-2 pr-24 text-sm font-semibold text-slate-900">
												{label}
											</legend>
											{index > 0 && (
												<button
													type="button"
													onClick={() => removePeriod(period.id)}
													aria-label={`Hapus ${label.toLowerCase()}`}
													className="absolute right-2 top-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate-500 hover:text-red-700"
												>
													<Trash2 className="h-4 w-4" />
													Hapus
												</button>
											)}
											<div className="clear-both grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
												<div>
													<label
														htmlFor={`mulai-${period.id}`}
														className="block text-xs font-semibold text-slate-600"
													>
														Tanggal mulai
													</label>
													<input
														id={`mulai-${period.id}`}
														type="date"
														value={period.mulai}
														onChange={(e) =>
															updatePeriod(period.id, { mulai: e.target.value })
														}
														className="form-input mt-1 !px-4 !py-2.5 text-sm"
													/>
													<FieldError
														message={fieldError(errors, `${prefix}.mulai`)}
													/>
												</div>
												<div>
													<label
														htmlFor={`berakhir-${period.id}`}
														className="block text-xs font-semibold text-slate-600"
													>
														Tanggal berakhir
													</label>
													<input
														id={`berakhir-${period.id}`}
														type="date"
														value={period.berakhir}
														onChange={(e) =>
															updatePeriod(period.id, {
																berakhir: e.target.value,
															})
														}
														className="form-input mt-1 !px-4 !py-2.5 text-sm"
													/>
													<FieldError
														message={fieldError(errors, `${prefix}.berakhir`)}
													/>
												</div>
												<div className="sm:col-span-2">
													<label
														htmlFor={`jenis-${period.id}`}
														className="block text-xs font-semibold text-slate-600"
													>
														Susunan upah
													</label>
													<select
														id={`jenis-${period.id}`}
														value={period.jenisUpah}
														onChange={(e) =>
															updatePeriod(period.id, {
																jenisUpah: e.target.value as JenisUpah,
															})
														}
														className="form-input mt-1 !px-4 !py-2.5 text-sm"
													>
														{(Object.keys(JENIS_UPAH_LABEL) as JenisUpah[]).map(
															(jenis) => (
																<option key={jenis} value={jenis}>
																	{JENIS_UPAH_LABEL[jenis]}
																</option>
															)
														)}
													</select>
												</div>
												<div>
													<label
														htmlFor={`upah-${period.id}`}
														className="block text-xs font-semibold text-slate-600"
													>
														{period.jenisUpah === "tanpa-komponen"
															? "Upah per bulan (Rp)"
															: "Upah pokok per bulan (Rp)"}
													</label>
													<input
														id={`upah-${period.id}`}
														type="text"
														inputMode="numeric"
														value={period.upahPokok}
														onChange={(e) =>
															updatePeriod(period.id, {
																upahPokok: e.target.value,
															})
														}
														placeholder="Contoh: 5.000.000"
														className="form-input mt-1 !px-4 !py-2.5 text-sm"
													/>
													<FieldError
														message={fieldError(errors, `${prefix}.upahPokok`)}
													/>
												</div>
												{period.jenisUpah !== "tanpa-komponen" && (
													<div>
														<label
															htmlFor={`tunjangan-${period.id}`}
															className="block text-xs font-semibold text-slate-600"
														>
															{period.jenisUpah === "pokok-tunjangan-tetap"
																? "Tunjangan tetap per bulan (Rp)"
																: "Tunjangan tidak tetap per bulan (Rp)"}
														</label>
														<input
															id={`tunjangan-${period.id}`}
															type="text"
															inputMode="numeric"
															value={period.tunjangan}
															onChange={(e) =>
																updatePeriod(period.id, {
																	tunjangan: e.target.value,
																})
															}
															placeholder="Isi 0 jika tidak ada"
															className="form-input mt-1 !px-4 !py-2.5 text-sm"
														/>
														{period.jenisUpah ===
															"pokok-tunjangan-tidak-tetap" && (
															<p className="mt-1.5 text-xs text-slate-500">
																Tunjangan tidak tetap tidak masuk dasar
																perhitungan.
															</p>
														)}
														<FieldError
															message={fieldError(
																errors,
																`${prefix}.tunjangan`
															)}
														/>
													</div>
												)}
											</div>
										</fieldset>
									);
								})}
							</div>

							{periods.length < MAKS_PERIODE && (
								<button
									type="button"
									onClick={addPeriod}
									className="btn-secondary mt-4 !px-5 !py-2.5 text-sm"
								>
									<Plus className="mr-2 h-4 w-4" />
									Tambah perpanjangan
								</button>
							)}

							<div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
								<label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-slate-700">
									<input
										type="checkbox"
										checked={tka}
										onChange={(e) => setTka(e.target.checked)}
										className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
									/>
									<span>Pekerja adalah tenaga kerja asing (TKA)</span>
								</label>
								<label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-slate-700">
									<input
										type="checkbox"
										checked={usahaMikroKecil}
										onChange={(e) => setUsahaMikroKecil(e.target.checked)}
										className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
									/>
									<span>Pemberi kerja usaha mikro atau kecil</span>
								</label>
								<label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-slate-700">
									<input
										type="checkbox"
										checked={diakhiriLebihAwal}
										onChange={(e) => setDiakhiriLebihAwal(e.target.checked)}
										className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
									/>
									<span>Periode terakhir diakhiri lebih awal</span>
								</label>
								{diakhiriLebihAwal && (
									<div className="sm:max-w-xs">
										<label
											htmlFor="tanggal-sebenarnya"
											className="block text-xs font-semibold text-slate-600"
										>
											Tanggal berakhir sebenarnya
										</label>
										<input
											id="tanggal-sebenarnya"
											type="date"
											value={tanggalSebenarnya}
											onChange={(e) => setTanggalSebenarnya(e.target.value)}
											className="form-input mt-1 !px-4 !py-2.5 text-sm"
										/>
										<FieldError
											message={fieldError(errors, "tanggalBerakhirSebenarnya")}
										/>
									</div>
								)}
							</div>

							<p className="mt-6 flex items-center gap-2 text-xs text-slate-500">
								<ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
								Seluruh perhitungan dilakukan di browser Anda. Tidak ada data
								yang disimpan atau dikirim ke server.
							</p>
						</div>

						<div className="lg:col-span-5">
							<div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-lg sm:p-8">
								<p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
									Total uang kompensasi
								</p>
								{result.status === "invalid" ? (
									<div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
										{generalErrors.length > 0
											? generalErrors.map((error) => error.message).join(" ")
											: "Periksa isian yang ditandai merah."}
									</div>
								) : (
									<>
										<p
											className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
											data-testid="pkwt-total"
										>
											{result.tka || result.total === null
												? "Tidak berlaku"
												: formatIdr(result.total)}
										</p>
										{result.tka && (
											<p className="mt-2 text-sm text-slate-600">{TEKS_TKA}</p>
										)}
										{!result.tka && result.usahaMikroKecil && (
											<p className="mt-2 text-sm text-slate-600">
												Angka acuan rumus; besaran untuk usaha mikro dan kecil
												sesuai kesepakatan (PP 35/2021 Pasal 16 ayat 6).
											</p>
										)}

										{result.peringatan.length > 0 && (
											<div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
												<p className="flex items-center gap-2 font-semibold">
													<AlertTriangle className="h-4 w-4 shrink-0" />
													Perlu dicek terhadap UU 27/2026 Pasal 82
												</p>
												<ul className="mt-2 list-disc space-y-1 pl-5">
													{result.peringatan.map((warning) => (
														<li key={`${warning.kode}-${warning.periodeIndex}`}>
															{warning.pesan}
														</li>
													))}
												</ul>
											</div>
										)}

										<div className="mt-5 space-y-3">
											{result.periode.map((item) => (
												<PeriodResultCard
													key={item.index}
													item={item}
													tka={result.tka}
													usahaMikroKecil={result.usahaMikroKecil}
												/>
											))}
										</div>

										{result.diakhiriLebihAwal && (
											<p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
												Pihak yang mengakhiri hubungan kerja sebelum jangka
												waktu PKWT berakhir wajib membayar ganti rugi kepada
												pihak lain sebesar upah pekerja sampai batas waktu
												berakhirnya perjanjian (UU 27/2026 Pasal 90). Ganti rugi
												ini terpisah dan tidak termasuk dalam total di atas.
											</p>
										)}

										{result.catatanPeralihan && (
											<p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
												Kontrak ini dimulai sebelum UU 27/2026 berlaku (28 Okt
												2026). Perlakuan PKWT yang sudah berjalan saat UU
												berlaku belum diatur dan masih menunggu peraturan
												pemerintah.
											</p>
										)}
									</>
								)}

								<div className="mt-6 border-t border-slate-100 pt-5 text-xs text-slate-500">
									<p className="font-semibold text-slate-700">Dasar hukum</p>
									<p className="mt-1">
										UU 27/2026 tentang Pelindungan Ketenagakerjaan Pasal 82, 88,
										90, dan 310; PP 35/2021 Pasal 15 sampai 17.
									</p>
									<p className="mt-2">
										Tanggal data: 20 Desember 2026. Rumus dapat berubah saat
										peraturan pemerintah pelaksana UU 27/2026 terbit, paling
										lambat 28 Oktober 2027 (Pasal 312).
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
											to="/id/tools/surat-perpanjangan-kontrak"
											className="font-semibold text-blue-700 hover:underline"
										>
											Surat perpanjangan kontrak kerja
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
											to="/id/tools/slip-gaji-online"
											className="font-semibold text-blue-700 hover:underline"
										>
											Slip gaji online
										</Link>
									</li>
								</ul>
								<p className="mt-4 text-sm text-slate-600">
									Di Omniflow HRIS, tanggal kontrak dan perpanjangan karyawan
									tersimpan di satu tempat bersama data payroll.
								</p>
								<Link
									to="/id/modules/hris"
									className="mt-3 inline-flex text-sm font-semibold text-blue-700 hover:underline"
								>
									Pelajari Omniflow HRIS
								</Link>
							</div>
						</div>
					</div>

					<section className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
						<h2 className="text-2xl font-bold text-slate-900">
							Cara menghitung uang kompensasi PKWT
						</h2>
						<div className="mt-4 max-w-3xl space-y-3 text-sm text-slate-600">
							<p>
								Uang kompensasi dibayar saat PKWT berakhir, untuk setiap periode
								kontrak termasuk periode sebelum perpanjangan. Rumusnya{" "}
								<strong>masa kerja (bulan) ÷ 12 × 1 bulan upah</strong>, dengan
								masa kerja paling sedikit 1 bulan (PP 35/2021 Pasal 15 dan 16).
							</p>
							<p>
								Dasar upah adalah upah pokok ditambah tunjangan tetap. Bila upah
								terdiri dari upah pokok dan tunjangan tidak tetap, dasarnya upah
								pokok saja. Bila upah tidak dipecah ke komponen, dasarnya
								seluruh upah. Kalkulator ini menghitung bulan yang tidak genap
								sebagai pecahan hari terhadap panjang bulan itu.
							</p>
							<p>
								Pasal PKWT lain yang berubah, seperti pencatatan kontrak dan
								larangan masa percobaan, dirangkum di artikel{" "}
								<Link
									to="/id/blog/aturan-pkwt-uu-27-2026"
									className="font-semibold text-blue-700 hover:underline"
								>
									aturan PKWT terbaru UU 27/2026
								</Link>
								. Untuk pemberitahuan perpanjangan 7 hari sebelum kontrak
								berakhir, pakai{" "}
								<Link
									to="/id/tools/surat-perpanjangan-kontrak"
									className="font-semibold text-blue-700 hover:underline"
								>
									generator surat perpanjangan kontrak kerja
								</Link>
								.
							</p>
						</div>

						<h2 className="mt-10 text-2xl font-bold text-slate-900">
							Batas waktu PKWT: UU 27/2026 dan PP 35/2021
						</h2>
						<div className="mt-4 overflow-x-auto">
							<table className="w-full min-w-[480px] text-sm">
								<thead>
									<tr className="border-b border-slate-200 text-left text-slate-500">
										<th className="py-2 pr-4 font-semibold">Ketentuan</th>
										<th className="py-2 pr-4 font-semibold">
											UU 27/2026 Pasal 82
										</th>
										<th className="py-2 font-semibold">PP 35/2021</th>
									</tr>
								</thead>
								<tbody className="text-slate-700">
									<tr className="border-b border-slate-100">
										<td className="py-2 pr-4">Kontrak awal</td>
										<td className="py-2 pr-4">Paling lama 2 tahun</td>
										<td className="py-2" rowSpan={2}>
											Total paling lama 5 tahun termasuk perpanjangan
										</td>
									</tr>
									<tr className="border-b border-slate-100">
										<td className="py-2 pr-4">Perpanjangan</td>
										<td className="py-2 pr-4">
											2 kali, masing-masing paling lama 1 tahun
										</td>
									</tr>
									<tr>
										<td className="py-2 pr-4">Total</td>
										<td className="py-2 pr-4">4 tahun</td>
										<td className="py-2">5 tahun</td>
									</tr>
								</tbody>
							</table>
						</div>

						<section className="mt-10 max-w-3xl" aria-labelledby="pkwt-faq">
							<h2 id="pkwt-faq" className="text-2xl font-bold text-slate-900">
								Pertanyaan umum
							</h2>
							<div className="mt-4 space-y-6 text-sm text-slate-600">
								<div>
									<h3 className="text-lg font-semibold text-slate-900">
										Kontrak kerja maksimal berapa tahun?
									</h3>
									<p className="mt-2">
										Menurut UU 27/2026 Pasal 82 ayat (2), PKWT paling lama 2
										tahun dan hanya dapat diperpanjang 2 kali, masing-masing
										paling lama 1 tahun. Pemberi kerja yang ingin memperpanjang
										wajib memberi tahu pekerja secara tertulis paling lambat 7
										hari sebelum PKWT berakhir (ayat 3).
									</p>
								</div>
								<div>
									<h3 className="text-lg font-semibold text-slate-900">
										Apa beda uang kompensasi PKWT dan pesangon?
									</h3>
									<p className="mt-2">
										Uang kompensasi diberikan kepada pekerja PKWT saat
										kontraknya berakhir, sesuai masa kerjanya (UU 27/2026 Pasal
										88). Pesangon adalah hak pekerja PKWTT yang mengalami
										pemutusan hubungan kerja dan dihitung dengan aturan lain.
									</p>
								</div>
								<div>
									<h3 className="text-lg font-semibold text-slate-900">
										Bolehkah PKWT memakai masa percobaan?
									</h3>
									<p className="mt-2">
										Tidak. UU 27/2026 Pasal 86 menyatakan PKWT tidak dapat
										mensyaratkan masa percobaan. Bila tetap disyaratkan, masa
										percobaan itu batal demi hukum dan masa kerjanya tetap
										dihitung.
									</p>
								</div>
								<div>
									<h3 className="text-lg font-semibold text-slate-900">
										Bagaimana bila kontrak diakhiri sebelum waktunya?
									</h3>
									<p className="mt-2">
										Uang kompensasi dihitung sampai tanggal kontrak benar-benar
										berakhir (PP 35/2021 Pasal 17). Selain itu, pihak yang
										mengakhiri lebih awal wajib membayar ganti rugi sebesar upah
										pekerja sampai batas waktu PKWT (UU 27/2026 Pasal 90).
									</p>
								</div>
							</div>
						</section>

						<p className="mt-8 text-xs text-slate-500">
							Kalkulator ini memberi estimasi informasional, bukan nasihat
							hukum. Ketentuan perjanjian kerja yang lebih menguntungkan pekerja
							tetap berlaku.
						</p>
					</section>
				</div>
			</div>
		</>
	);
}
