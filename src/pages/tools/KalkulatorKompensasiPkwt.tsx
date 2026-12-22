import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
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
import {
	ToolFaq,
	ToolForm,
	ToolPage,
	ToolResult,
	ToolWorkspace,
} from "./ToolLayout";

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
	return <p className="tool-error">{message}</p>;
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
		<div className="rounded-md border border-slate-200 bg-white px-3 pt-3 pb-1">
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
			<dl className="tool-rows !mt-2">
				<div>
					<dt>Masa kerja</dt>
					<dd>
						{item.bulanPenuh} bulan {item.sisaHari} hari
					</dd>
				</div>
				<div>
					<dt>Dasar upah</dt>
					<dd>{formatIdr(item.dasarUpah)}</dd>
				</div>
				{!tka && (
					<div>
						<dt>Rumus</dt>
						<dd className="text-right font-mono text-xs text-slate-700">
							{item.rumus}
						</dd>
					</div>
				)}
				<div>
					<dt>Uang kompensasi</dt>
					<dd>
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
			<JsonLd
				json={JSON.stringify({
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
			/>

			<ToolPage
				path="/id/tools/kalkulator-kompensasi-pkwt"
				title="Kalkulator Kompensasi PKWT"
				basis="UU 27/2026 dan PP 35/2021"
				intro="Hitung uang kompensasi karyawan kontrak untuk setiap periode PKWT dan perpanjangannya, lalu cek apakah susunan kontrak melewati batas 2 tahun dan 2 kali perpanjangan."
				promo={{
					title: "Pantau tanggal kontrak di satu tempat",
					text: "Di Omniflow HRIS, tanggal kontrak dan perpanjangan karyawan tersimpan bersama data payroll.",
				}}
			>
				<ToolWorkspace>
					<ToolForm>
						<h2>Periode kontrak</h2>
						<div className="mt-3 space-y-3">
							{periods.map((period, index) => {
								const prefix = `periode.${index}`;
								const label =
									index === 0 ? "Periode awal" : `Perpanjangan ke-${index}`;
								return (
									<fieldset
										key={period.id}
										className="relative rounded-md border border-slate-200 px-3"
									>
										<legend className="float-left w-full pt-3 pr-24 font-semibold text-slate-900">
											{label}
										</legend>
										{index > 0 && (
											<button
												type="button"
												onClick={() => removePeriod(period.id)}
												aria-label={`Hapus ${label.toLowerCase()}`}
												className="absolute right-1 top-0 inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-slate-500 hover:text-red-700"
											>
												<Trash2 className="h-4 w-4" />
												Hapus
											</button>
										)}
										<div className="tool-fields clear-both pt-2">
											<div>
												<label
													htmlFor={`mulai-${period.id}`}
													className="tool-label"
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
													className="tool-input"
												/>
												<FieldError
													message={fieldError(errors, `${prefix}.mulai`)}
												/>
											</div>
											<div>
												<label
													htmlFor={`berakhir-${period.id}`}
													className="tool-label"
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
													className="tool-input"
												/>
												<FieldError
													message={fieldError(errors, `${prefix}.berakhir`)}
												/>
											</div>
											<div className="sm:col-span-2">
												<label
													htmlFor={`jenis-${period.id}`}
													className="tool-label"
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
													className="tool-input"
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
													className="tool-label"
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
													className="tool-input"
												/>
												<FieldError
													message={fieldError(errors, `${prefix}.upahPokok`)}
												/>
											</div>
											{period.jenisUpah !== "tanpa-komponen" && (
												<div>
													<label
														htmlFor={`tunjangan-${period.id}`}
														className="tool-label"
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
														className="tool-input"
													/>
													{period.jenisUpah ===
														"pokok-tunjangan-tidak-tetap" && (
														<p className="tool-hint">
															Tunjangan tidak tetap tidak masuk dasar
															perhitungan.
														</p>
													)}
													<FieldError
														message={fieldError(errors, `${prefix}.tunjangan`)}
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
								className="tool-btn mt-3"
							>
								<Plus className="h-4 w-4" />
								Tambah perpanjangan
							</button>
						)}

						<div className="tool-group">
							<label className="tool-check">
								<input
									type="checkbox"
									checked={tka}
									onChange={(e) => setTka(e.target.checked)}
								/>
								<span>Pekerja adalah tenaga kerja asing (TKA)</span>
							</label>
							<label className="tool-check">
								<input
									type="checkbox"
									checked={usahaMikroKecil}
									onChange={(e) => setUsahaMikroKecil(e.target.checked)}
								/>
								<span>Pemberi kerja usaha mikro atau kecil</span>
							</label>
							<label className="tool-check">
								<input
									type="checkbox"
									checked={diakhiriLebihAwal}
									onChange={(e) => setDiakhiriLebihAwal(e.target.checked)}
								/>
								<span>Periode terakhir diakhiri lebih awal</span>
							</label>
							{diakhiriLebihAwal && (
								<div className="sm:max-w-xs">
									<label htmlFor="tanggal-sebenarnya" className="tool-label">
										Tanggal berakhir sebenarnya
									</label>
									<input
										id="tanggal-sebenarnya"
										type="date"
										value={tanggalSebenarnya}
										onChange={(e) => setTanggalSebenarnya(e.target.value)}
										className="tool-input"
									/>
									<FieldError
										message={fieldError(errors, "tanggalBerakhirSebenarnya")}
									/>
								</div>
							)}
						</div>
					</ToolForm>

					<ToolResult
						title="Total uang kompensasi"
						legal={
							<>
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
							</>
						}
					>
						{result.status === "invalid" ? (
							<div className="tool-note tool-note-error">
								{generalErrors.length > 0
									? generalErrors.map((error) => error.message).join(" ")
									: "Periksa isian yang ditandai merah."}
							</div>
						) : (
							<>
								<p className="tool-figure" data-testid="pkwt-total">
									{result.tka || result.total === null
										? "Tidak berlaku"
										: formatIdr(result.total)}
								</p>
								{result.tka && <p className="mt-1">{TEKS_TKA}</p>}
								{!result.tka && result.usahaMikroKecil && (
									<p className="mt-1">
										Angka acuan rumus; besaran untuk usaha mikro dan kecil
										sesuai kesepakatan (PP 35/2021 Pasal 16 ayat 6).
									</p>
								)}

								{result.peringatan.length > 0 && (
									<div className="tool-note tool-note-warning">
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

								<div className="mt-3 space-y-2">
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
									<p className="tool-note">
										Pihak yang mengakhiri hubungan kerja sebelum jangka waktu
										PKWT berakhir wajib membayar ganti rugi kepada pihak lain
										sebesar upah pekerja sampai batas waktu berakhirnya
										perjanjian (UU 27/2026 Pasal 90). Ganti rugi ini terpisah
										dan tidak termasuk dalam total di atas.
									</p>
								)}

								{result.catatanPeralihan && (
									<p className="tool-note">
										Kontrak ini dimulai sebelum UU 27/2026 berlaku (28 Okt
										2026). Perlakuan PKWT yang sudah berjalan saat UU berlaku
										belum diatur dan masih menunggu peraturan pemerintah.
									</p>
								)}
							</>
						)}
					</ToolResult>
				</ToolWorkspace>

				<section className="tool-section">
					<h2>Cara menghitung uang kompensasi PKWT</h2>
					<div className="tool-cells md:grid-cols-3">
						<p className="tool-cell">
							Uang kompensasi dibayar saat PKWT berakhir, untuk setiap periode
							kontrak termasuk periode sebelum perpanjangan. Rumusnya{" "}
							<strong>masa kerja (bulan) ÷ 12 × 1 bulan upah</strong>, dengan
							masa kerja paling sedikit 1 bulan (PP 35/2021 Pasal 15 dan 16).
						</p>
						<p className="tool-cell">
							Dasar upah adalah upah pokok ditambah tunjangan tetap. Bila upah
							terdiri dari upah pokok dan tunjangan tidak tetap, dasarnya upah
							pokok saja. Bila upah tidak dipecah ke komponen, dasarnya seluruh
							upah. Kalkulator ini menghitung bulan yang tidak genap sebagai
							pecahan hari terhadap panjang bulan itu.
						</p>
						<p className="tool-cell">
							Pasal PKWT lain yang berubah, seperti pencatatan kontrak dan
							larangan masa percobaan, dirangkum di artikel{" "}
							<Link to="/id/blog/aturan-pkwt-uu-27-2026" className="tool-link">
								aturan PKWT terbaru UU 27/2026
							</Link>
							. Untuk pemberitahuan perpanjangan 7 hari sebelum kontrak
							berakhir, pakai{" "}
							<Link
								to="/id/tools/surat-perpanjangan-kontrak"
								className="tool-link"
							>
								generator surat perpanjangan kontrak kerja
							</Link>
							.
						</p>
					</div>
				</section>
				<section className="tool-section">
					<h2>Batas waktu PKWT: UU 27/2026 dan PP 35/2021</h2>
					<div className="tool-panel mt-3 overflow-x-auto">
						<table className="tool-table min-w-[480px]">
							<thead>
								<tr>
									<th>Ketentuan</th>
									<th>UU 27/2026 Pasal 82</th>
									<th>PP 35/2021</th>
								</tr>
							</thead>
							<tbody>
								<tr>
									<td>Kontrak awal</td>
									<td>Paling lama 2 tahun</td>
									<td rowSpan={2}>
										Total paling lama 5 tahun termasuk perpanjangan
									</td>
								</tr>
								<tr>
									<td>Perpanjangan</td>
									<td>2 kali, masing-masing paling lama 1 tahun</td>
								</tr>
								<tr>
									<td>Total</td>
									<td>4 tahun</td>
									<td>5 tahun</td>
								</tr>
							</tbody>
						</table>
					</div>
				</section>
				<ToolFaq
					id="pkwt-faq"
					title="Pertanyaan umum"
					items={[
						{
							q: "Kontrak kerja maksimal berapa tahun?",
							a: (
								<>
									Menurut UU 27/2026 Pasal 82 ayat (2), PKWT paling lama 2 tahun
									dan hanya dapat diperpanjang 2 kali, masing-masing paling lama
									1 tahun. Pemberi kerja yang ingin memperpanjang wajib memberi
									tahu pekerja secara tertulis paling lambat 7 hari sebelum PKWT
									berakhir (ayat 3).
								</>
							),
						},
						{
							q: "Apa beda uang kompensasi PKWT dan pesangon?",
							a: "Uang kompensasi diberikan kepada pekerja PKWT saat kontraknya berakhir, sesuai masa kerjanya (UU 27/2026 Pasal 88). Pesangon adalah hak pekerja PKWTT yang mengalami pemutusan hubungan kerja dan dihitung dengan aturan lain.",
						},
						{
							q: "Bolehkah PKWT memakai masa percobaan?",
							a: (
								<>
									Tidak. UU 27/2026 Pasal 86 menyatakan PKWT tidak dapat
									mensyaratkan masa percobaan. Bila tetap disyaratkan, masa
									percobaan itu batal demi hukum dan masa kerjanya tetap
									dihitung.
								</>
							),
						},
						{
							q: "Bagaimana bila kontrak diakhiri sebelum waktunya?",
							a: (
								<>
									Uang kompensasi dihitung sampai tanggal kontrak benar-benar
									berakhir (PP 35/2021 Pasal 17). Selain itu, pihak yang
									mengakhiri lebih awal wajib membayar ganti rugi sebesar upah
									pekerja sampai batas waktu PKWT (UU 27/2026 Pasal 90).
								</>
							),
						},
					]}
				/>

				<p className="mt-2 text-xs text-slate-500">
					Kalkulator ini memberi estimasi informasional, bukan nasihat hukum.
					Ketentuan perjanjian kerja yang lebih menguntungkan pekerja tetap
					berlaku.
				</p>
			</ToolPage>
		</>
	);
}
