import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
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
import {
	RupiahInput,
	ToolDisclosure,
	ToolFaq,
	ToolForm,
	ToolPage,
	ToolResult,
	ToolSection,
	ToolWorkspace,
} from "./ToolLayout";

const ROUTE = "/id/tools/kalkulator-lembur";

const JENIS_HARI_LABEL: Record<JenisHariLembur, string> = {
	"hari-kerja": "Hari kerja",
	"hari-libur": "Hari istirahat atau libur resmi",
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

const RUMUS_LEMBUR = [
	[
		"Batas di hari kerja: 4 jam sehari, 18 jam seminggu",
		"Pasal 26 ayat 1",
		"Pasal 116 ayat 1",
	],
	["Upah sejam: 1/173 upah sebulan", "Pasal 32 ayat 2", "Pasal 116 ayat 3"],
	[
		"Hari kerja: jam pertama 1,5 kali, berikutnya 2 kali",
		"Pasal 31 ayat 1",
		"Pasal 116",
	],
	[
		"Hari istirahat dan libur, 6 hari kerja: 2, 3, lalu 4 kali",
		"Pasal 31 ayat 2",
		"Pasal 125 ayat 3",
	],
	[
		"Hari istirahat dan libur, 5 hari kerja: 2, 3, lalu 4 kali",
		"Pasal 31 ayat 3",
		"Pasal 125 ayat 4",
	],
];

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
	return <p className="tool-error">{message}</p>;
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
			<label htmlFor={id} className="tool-label">
				{label}
			</label>
			<RupiahInput
				id={id}
				value={value}
				onChange={onChange}
				placeholder={placeholder}
			/>
			{hint && <p className="tool-hint">{hint}</p>}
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
				title="Kalkulator Lembur: Rumus 1/173 dan Cara Hitung per Jam"
				description="Hitung upah lembur per jam di hari kerja, hari istirahat, dan libur resmi. Lengkap dengan rumus PP 35/2021 dan UU 27/2026 serta contoh hitungannya."
				keywords="kalkulator lembur, perhitungan lembur, hitung lembur, cara hitung lembur per jam, rumus lembur, lembur hari libur"
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Kalkulator Lembur Omniflow",
					url: `https://omniflow.id${ROUTE}`,
					inLanguage: "id",
					description:
						"Kalkulator upah lembur per jam di hari kerja, hari istirahat mingguan, dan hari libur resmi menurut UU 27/2026 Pasal 116 dan 125.",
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
				title="Kalkulator Lembur per Jam"
				basis="UU 27/2026 Pasal 116 dan 125, PP 35/2021 Pasal 31 sampai 33"
				art={{
					name: "kalkulator-lembur",
					alt: "Dua pekerja toko roti lembur di malam hari",
					compact: true,
				}}
				intro="Isi upah sebulan, lalu jam lembur di hari kerja, hari istirahat, atau libur resmi. Upah lembur langsung terhitung."
			>
				<ToolWorkspace>
					<ToolForm>
						<section aria-labelledby="upah-lembur">
							<h2 id="upah-lembur">Upah dan hari kerja</h2>
							<div className="tool-fields">
								<div>
									<label htmlFor="sistem-kerja" className="tool-label">
										Hari kerja per minggu
									</label>
									<select
										id="sistem-kerja"
										value={sistemKerja}
										onChange={(event) =>
											setSistemKerja(event.target.value as SistemKerja)
										}
										className="tool-input"
									>
										<option value="5-hari">5 hari kerja (8 jam sehari)</option>
										<option value="6-hari">6 hari kerja (7 jam sehari)</option>
									</select>
								</div>
								<div>
									<label htmlFor="jenis-upah-lembur" className="tool-label">
										Cara pembayaran upah
									</label>
									<select
										id="jenis-upah-lembur"
										value={jenisUpah}
										onChange={(event) =>
											setJenisUpah(event.target.value as JenisUpahLembur)
										}
										className="tool-input"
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
											label="Tunjangan tidak tetap (Rp, opsional)"
											value={tunjanganTidakTetap}
											onChange={setTunjanganTidakTetap}
											hint="Per bulan. Tidak menambah upah lembur, hanya untuk mengecek batas 75%."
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

						<section aria-labelledby="jam-lembur">
							<h2 id="jam-lembur">Jam lembur</h2>
							<p className="mt-1 text-sm text-slate-600">
								Contoh: 3 jam di hari kerja selama 4 hari. Tambah lembur bila
								jenis hari atau jamnya beda.
							</p>
							<div className="mt-3 space-y-3">
								{baris.map((b, index) => {
									const prefix = `baris.${index}`;
									return (
										<fieldset
											key={b.id}
											className="relative rounded-md border border-slate-200 px-3"
										>
											<legend className="float-left w-full pt-3 pr-24 font-semibold text-slate-900">
												Lembur {index + 1}
											</legend>
											{baris.length > 1 && (
												<button
													type="button"
													onClick={() => removeBaris(b.id)}
													aria-label={`Hapus lembur ${index + 1}`}
													className="absolute right-1 top-0 inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-slate-500 hover:text-red-700"
												>
													<Trash2 className="h-4 w-4" />
													Hapus
												</button>
											)}
											<div className="tool-fields clear-both grid-cols-2 pt-2 sm:grid-cols-4">
												<div className="col-span-2">
													<label
														htmlFor={`jenis-hari-${b.id}`}
														className="tool-label"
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
														className="tool-input"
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
													<label htmlFor={`jam-${b.id}`} className="tool-label">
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
														className="tool-input"
													/>
													<FieldError errors={errors} field={`${prefix}.jam`} />
												</div>
												<div>
													<label
														htmlFor={`hari-${b.id}`}
														className="tool-label"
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
														className="tool-input"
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
									className="tool-btn mt-3"
								>
									<Plus className="h-4 w-4" />
									Tambah lembur
								</button>
							)}
						</section>
					</ToolForm>

					<ToolResult
						title="Total upah lembur"
						peek={
							result.status === "invalid"
								? "Periksa isian"
								: formatIdr(result.total ?? 0)
						}
						explain={{
							title: "Cara hitung lembur per jam",
							content: (
								<>
									<ol className="tool-list">
										<li>Upah sejam = (upah pokok + tunjangan tetap) ÷ 173.</li>
										<li>
											Di hari kerja, jam pertama dibayar 1,5 kali upah sejam.
										</li>
										<li>Jam berikutnya dibayar 2 kali upah sejam.</li>
									</ol>
									<p>
										Contoh: upah pokok Rp5.000.000 dan tunjangan tetap
										Rp190.000. Upah sejam Rp5.190.000 ÷ 173 = Rp30.000. Lembur 3
										jam di hari kerja = (1 × 1,5 + 2 × 2) × Rp30.000 =
										Rp165.000.
									</p>
									<p>
										Lembur di hari kerja paling lama 4 jam sehari dan 18 jam
										seminggu. Perlu persetujuan pekerja dan perintah tertulis
										atau lewat media digital.
									</p>
								</>
							),
						}}
						legal={
							<>
								<ul className="tool-list">
									<li>
										Hari kerja: UU 27/2026 Pasal 115 dan 116. Pembagi 173 ada di
										Pasal 116 ayat 3 dan Pasal 125 ayat 5.
									</li>
									<li>
										Hari istirahat mingguan dan libur resmi: UU 27/2026 Pasal
										125 ayat 3 sampai 5.
									</li>
									<li>
										Upah harian dan satuan hasil: PP 35/2021 Pasal 33, yang
										tetap berlaku selama tidak bertentangan (UU 27/2026 Pasal
										310).
									</li>
								</ul>
								<p>
									Tanggal data: 24 Desember 2026. Rumus dapat berubah saat
									peraturan pemerintah tentang waktu kerja lembur terbit (Pasal
									116 ayat 5).
								</p>
							</>
						}
					>
						{result.status === "invalid" ? (
							<div className="tool-note tool-note-error">
								{errors.find((error) => error.field === "baris")?.message ??
									"Periksa isian yang ditandai merah."}
							</div>
						) : (
							<>
								<p className="tool-figure" data-testid="lembur-total">
									{formatIdr(result.total ?? 0)}
								</p>
								<p className="mt-1">
									{result.totalJam} jam lembur, sebelum pajak penghasilan.
								</p>
								<dl className="tool-rows">
									<div>
										<dt>
											Upah sebulan
											{result.upahSebulanMemakaiUpahMinimum && (
												<span className="tool-detail">
													Memakai upah minimum
												</span>
											)}
										</dt>
										<dd>{formatIdr(result.upahSebulan)}</dd>
									</div>
									<div>
										<dt>
											Upah sejam
											<span className="tool-detail">Upah sebulan ÷ 173</span>
										</dt>
										<dd>{formatIdr(result.upahSejam)}</dd>
									</div>
									{result.baris.map((b) => (
										<div key={b.index}>
											<dt>
												Lembur {b.index + 1}:{" "}
												{JENIS_HARI_LABEL[b.jenisHari].toLowerCase()}
												<span className="tool-detail">
													({b.rincian}) × {b.jumlahHari} hari
												</span>
											</dt>
											<dd>{formatIdr(b.nilai)}</dd>
										</div>
									))}
								</dl>

								{result.peringatan.length > 0 && (
									<div className="tool-note tool-note-warning">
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
									<p className="tool-note">
										Upah pokok dan tunjangan tetap kurang dari 75% upah
										keseluruhan. Total di atas memakai rumus UU 27/2026, yaitu
										upah pokok dan tunjangan tetap. PP 35/2021 Pasal 32 ayat 4
										memakai dasar lain: 75% upah keseluruhan, atau{" "}
										{formatIdr(result.dasar75Persen)}.
									</p>
								)}
							</>
						)}
					</ToolResult>
				</ToolWorkspace>

				<ToolSection
					id="rumus-lembur"
					title="Rumus lembur PP 35/2021 dan UU 27/2026"
					lead="Tarif lembur di kedua aturan sama. PP 35/2021 masih dipakai untuk hal yang belum diatur ulang, seperti upah harian."
				>
					<div className="tool-panel mt-4 overflow-hidden">
						<table className="tool-table tool-table-fit">
							<thead>
								<tr>
									<th scope="col">Ketentuan</th>
									<th scope="col">PP 35/2021</th>
									<th scope="col">UU 27/2026</th>
								</tr>
							</thead>
							<tbody>
								{RUMUS_LEMBUR.map(([ketentuan, pp, uu]) => (
									<tr key={ketentuan}>
										<td>{ketentuan}</td>
										<td>{pp}</td>
										<td>{uu}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<h3 className="mt-6 font-semibold text-slate-900">
						Contoh lembur di hari libur
					</h3>
					<p className="mt-2 max-w-[65ch]">
						Upah sebulan Rp5.190.000, jadi upah sejam Rp5.190.000 ÷ 173 =
						Rp30.000. Pada 5 hari kerja, lembur 8 jam di hari Minggu dibayar 8 ×
						2 × Rp30.000 = Rp480.000. Jam ke-9 dibayar 3 × Rp30.000 = Rp90.000.
					</p>
				</ToolSection>

				<div className="tool-section tool-disclosures">
					<ToolDisclosure title="Tarif lembur di hari istirahat dan hari libur resmi">
						<div className="grid gap-4 md:grid-cols-2">
							{(["5-hari", "6-hari"] as SistemKerja[]).map((sistem) => (
								<div key={sistem} className="tool-panel overflow-hidden">
									<table className="tool-table">
										<caption>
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
												<tr key={jam}>
													<td>{jam}</td>
													<td>{upah}</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							))}
						</div>
						<p className="tool-fineprint">
							Pada 6 hari kerja, bila libur resmi jatuh di hari kerja terpendek:
							jam ke-1 sampai ke-5 dibayar 2 kali, jam ke-6 3 kali, jam ke-7
							sampai ke-9 4 kali upah sejam.
						</p>
						<p className="tool-fineprint">
							Dasar: UU 27/2026 Pasal 125 ayat 3 (6 hari kerja) dan ayat 4 (5
							hari kerja).
						</p>
					</ToolDisclosure>
				</div>

				<ToolFaq
					id="faq-lembur"
					title="Pertanyaan tentang lembur"
					items={[
						{
							q: "Berapa jam lembur maksimal dalam sehari?",
							a: (
								<>
									Paling lama 4 jam sehari dan 18 jam seminggu (UU 27/2026 Pasal
									116 ayat 1). Batas ini tidak berlaku bagi sektor usaha atau
									pekerjaan tertentu (Pasal 116 ayat 4).
								</>
							),
						},
						{
							q: "Bagaimana menghitung lembur karyawan harian?",
							a: (
								<>
									Upah sebulan sama dengan upah sehari dikali 25 untuk 6 hari
									kerja atau dikali 21 untuk 5 hari kerja (PP 35/2021 Pasal 33
									ayat 1). Setelah itu upah sejam dihitung dengan pembagi 173.
								</>
							),
						},
						{
							q: "Apakah pemberi kerja wajib memberi makan saat lembur?",
							a: (
								<>
									Ya, bila lembur 4 jam atau lebih, pemberi kerja memberi
									makanan dan minuman paling sedikit 1.400 kilokalori, dan tidak
									dapat diganti uang (PP 35/2021 Pasal 29).
								</>
							),
						},
						{
							q: "Apa sanksi lembur tanpa persetujuan pekerja?",
							a: (
								<>
									Pemberi kerja dapat dikenai sanksi administratif berupa
									peringatan tertulis, denda administratif, pembatasan kegiatan
									usaha, atau pencabutan perizinan berusaha (UU 27/2026 Pasal
									117).
								</>
							),
						},
					]}
				/>

				<ToolSection
					id="lembur-lanjut"
					title="Lanjut dari upah lembur"
					lead="Periksa upah minimum daerah Anda, lalu hitung gaji setelah BPJS dan pajak."
				>
					<ul className="tool-cells tool-quads">
						<li>
							<Link
								to="/id/tools/kalkulator-gaji-bersih"
								className="tool-cell-link"
							>
								Kalkulator Gaji Bersih
							</Link>
						</li>
						<li>
							<Link to="/id/tools/umk" className="tool-cell-link">
								UMK dan UMP 2027
							</Link>
						</li>
						<li>
							<Link to="/id/tools/kalkulator-pph-21" className="tool-cell-link">
								Kalkulator PPh 21
							</Link>
						</li>
						<li>
							<Link to="/id/tools/slip-gaji-online" className="tool-cell-link">
								Slip Gaji Online
							</Link>
						</li>
					</ul>
				</ToolSection>
			</ToolPage>
		</>
	);
}
