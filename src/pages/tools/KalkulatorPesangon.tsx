import { type ReactNode, useMemo, useState } from "react";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import {
	type AlasanPhk,
	ATURAN_ALASAN,
	hitungPesangon,
	type JenisUpahPesangon,
	type PesangonError,
} from "../../lib/tools/pesangon";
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
	errors: PesangonError[];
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
		<div>
			<dt>
				{label}
				{detail && <span className="tool-detail">{detail}</span>}
			</dt>
			<dd className={strong ? "font-semibold" : undefined}>{value}</dd>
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
				description="Hitung uang pesangon, penghargaan masa kerja, uang penggantian hak, dan uang pisah sesuai alasan PHK menurut UU 27/2026. Gratis di browser."
				keywords="perhitungan pesangon phk, pesangon phk, hitung pesangon, kalkulator pesangon, pesangon uu 27 2026, uang penghargaan masa kerja, uang pisah karyawan resign"
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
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
			/>

			<ToolPage
				path={ROUTE}
				title="Kalkulator Pesangon UU 27/2026"
				basis="UU 27/2026 Pasal 232 sampai 250"
				art={{
					name: "kalkulator-pesangon",
					alt: "Staf HR menyerahkan amplop pesangon kepada karyawan yang membawa kardus barangnya",
					compact: true,
				}}
				intro="Pilih alasan PHK, lalu isi masa kerja dan upah. Uang pesangon, penghargaan masa kerja, dan hak lainnya langsung terhitung."
			>
				<ToolWorkspace>
					<ToolForm>
						<section aria-labelledby="alasan-phk">
							<h2 id="alasan-phk">Alasan PHK</h2>
							<label htmlFor="alasan" className="tool-label mt-3">
								Alasan berakhirnya hubungan kerja
							</label>
							<select
								id="alasan"
								value={alasan}
								onChange={(event) => setAlasan(event.target.value as AlasanPhk)}
								className="tool-input"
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
							<p className="tool-hint">
								{aturan.pasal}: pesangon {formatFaktor(aturan.faktorPesangon)},
								penghargaan masa kerja {formatFaktor(aturan.faktorPenghargaan)}
								{aturan.uangPisah ? ", ditambah uang pisah" : ""}.
							</p>
						</section>

						<section aria-labelledby="masa-kerja">
							<h2 id="masa-kerja">Masa kerja</h2>
							<div className="tool-fields">
								<div>
									<label htmlFor="tanggal-mulai" className="tool-label">
										Tanggal mulai bekerja
									</label>
									<input
										id="tanggal-mulai"
										type="date"
										value={tanggalMulai}
										onChange={(event) => setTanggalMulai(event.target.value)}
										className="tool-input"
									/>
									<FieldError errors={errors} field="tanggalMulai" />
								</div>
								<div>
									<label htmlFor="tanggal-berakhir" className="tool-label">
										Hari terakhir bekerja
									</label>
									<input
										id="tanggal-berakhir"
										type="date"
										value={tanggalBerakhir}
										onChange={(event) => setTanggalBerakhir(event.target.value)}
										className="tool-input"
									/>
									<FieldError errors={errors} field="tanggalBerakhir" />
								</div>
							</div>
						</section>

						<section aria-labelledby="upah">
							<h2 id="upah">Upah</h2>
							<label htmlFor="jenis-upah" className="tool-label mt-3">
								Cara pembayaran upah
							</label>
							<select
								id="jenis-upah"
								value={jenisUpah}
								onChange={(event) =>
									setJenisUpah(event.target.value as JenisUpahPesangon)
								}
								className="tool-input"
							>
								<option value="bulanan">Bulanan</option>
								<option value="harian">Harian</option>
								<option value="satuan-hasil">Satuan hasil</option>
							</select>
							<div className="tool-fields">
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
													Bila rata-rata lebih rendah, dasar perhitungan memakai
													upah minimum. Cek angkanya di{" "}
													<Link to="/id/tools/umk" className="tool-link">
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

						<section aria-labelledby="hak-lain">
							<h2 id="hak-lain">Uang penggantian hak</h2>
							<p className="mt-1 text-sm text-slate-600">
								Biarkan 0 bila tidak ada.
							</p>
							<div className="tool-fields">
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
									label="Hak lain sesuai aturan perusahaan (Rp)"
									hint="Dari perjanjian kerja, peraturan perusahaan, atau perjanjian kerja bersama."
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
							<label className="tool-check">
								<input
									type="checkbox"
									checked={usahaMikroKecil}
									onChange={(event) => setUsahaMikroKecil(event.target.checked)}
								/>
								<span>Pemberi kerja usaha mikro atau kecil</span>
							</label>
						</section>
					</ToolForm>

					<ToolResult
						title="Total hak PHK"
						peek={
							result.status === "invalid"
								? "Periksa isian"
								: result.total === null
									? "Sesuai kesepakatan"
									: formatIdr(result.total)
						}
						explain={{
							title: "Cara menghitung pesangon menurut UU 27/2026",
							content: (
								<>
									<ol className="tool-list">
										<li>
											Sebulan upah = upah pokok + tunjangan tetap (Pasal 234).
										</li>
										<li>
											Uang pesangon = jumlah bulan dari tabel masa kerja ×
											faktor alasan PHK × sebulan upah.
										</li>
										<li>
											Uang penghargaan masa kerja dihitung dengan cara yang
											sama, memakai tabel dan faktornya sendiri.
										</li>
										<li>Tambahkan uang penggantian hak.</li>
									</ol>
									<p>
										Contoh: masa kerja 8 tahun, upah Rp7.000.000, perusahaan
										tutup permanen atas keputusan pemilik. Pesangon 9 bulan × 1
										kali = Rp63.000.000. Penghargaan masa kerja 3 bulan × 1,5
										kali = Rp31.500.000. Totalnya Rp94.500.000 ditambah uang
										penggantian hak.
									</p>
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
								</>
							),
						}}
						legal={
							<>
								<p>
									UU 27/2026 tentang Pelindungan Ketenagakerjaan Pasal 232
									sampai 250.
								</p>
								<p>
									Tanggal data: 21 Desember 2026. Rincian dapat berubah saat
									peraturan pemerintah tentang PHK terbit (Pasal 252), paling
									lambat 28 Oktober 2027.
								</p>
							</>
						}
					>
						{result.status === "invalid" ? (
							<div className="tool-note tool-note-error">
								Periksa isian yang ditandai merah.
							</div>
						) : (
							<>
								<p className="tool-figure" data-testid="pesangon-total">
									{result.total === null
										? "Sesuai kesepakatan"
										: formatIdr(result.total)}
								</p>
								{result.usahaMikroKecil && (
									<p className="mt-1">
										Di usaha mikro dan kecil, besaran pesangon dan hak lainnya
										ditentukan berdasarkan kesepakatan pemberi kerja dan pekerja
										(Pasal 250). Rincian di bawah memakai tabel umum sebagai
										acuan.
									</p>
								)}
								<dl className="tool-rows">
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
								<p className="tool-note">
									Angka pesangon adalah batas paling sedikit, sebelum pajak
									penghasilan.
									{alasan === "pensiun" &&
										" Iuran program pensiun yang dibayar pemberi kerja dapat diperhitungkan sebagai bagian dari kewajiban ini (Pasal 248)."}
									{alasan === "meninggal" &&
										" Dibayarkan kepada ahli waris (Pasal 249)."}
								</p>
							</>
						)}
					</ToolResult>
				</ToolWorkspace>

				<div className="tool-section tool-disclosures">
					<ToolDisclosure title="Tabel pesangon dan penghargaan masa kerja">
						<div className="grid gap-4 md:grid-cols-2">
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
								<div key={tabel.judul} className="tool-panel overflow-hidden">
									<table className="tool-table">
										<caption>{tabel.judul}</caption>
										<thead className="sr-only">
											<tr>
												<th scope="col">Masa kerja</th>
												<th scope="col">Besaran</th>
											</tr>
										</thead>
										<tbody>
											{tabel.rows.map(([masa, besaran]) => (
												<tr key={masa}>
													<td>{masa}</td>
													<td className="text-right font-medium text-slate-900">
														{besaran}
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							))}
						</div>
					</ToolDisclosure>
					<ToolDisclosure title="Faktor pengali per alasan PHK">
						<div className="tool-panel overflow-hidden">
							<table className="tool-table tool-table-fit">
								<thead>
									<tr>
										<th scope="col">Alasan PHK</th>
										<th scope="col">Pesangon</th>
										<th scope="col" className="max-sm:pr-4">
											Penghargaan
										</th>
										<th scope="col" className="max-sm:hidden">
											Pasal
										</th>
									</tr>
								</thead>
								<tbody>
									{GRUP_ALASAN.flatMap((grup) => grup.alasan).map((key) => {
										const item = ATURAN_ALASAN[key];
										return (
											<tr key={key}>
												<td>
													{item.label}
													{item.uangPisah ? " (ditambah uang pisah)" : ""}
													<span className="tool-detail sm:hidden">
														{item.pasal}
													</span>
												</td>
												<td className="text-slate-900 sm:whitespace-nowrap">
													{formatFaktor(item.faktorPesangon)}
												</td>
												<td className="text-slate-900 sm:whitespace-nowrap">
													{formatFaktor(item.faktorPenghargaan)}
												</td>
												<td className="whitespace-nowrap max-sm:hidden">
													{item.pasal}
												</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>
						<p className="tool-fineprint">
							Semua alasan di atas juga mendapat uang penggantian hak (Pasal 232
							ayat 4).
						</p>
					</ToolDisclosure>
				</div>

				<ToolFaq
					id="faq-pesangon"
					title="Pertanyaan tentang pesangon"
					items={[
						{
							q: "Apakah karyawan yang resign dapat pesangon?",
							a: (
								<>
									Tidak. Pekerja yang mengundurkan diri sesuai syarat mendapat
									uang penggantian hak dan uang pisah (Pasal 242). Surat
									pengunduran diri diajukan tertulis paling lambat 30 hari
									sebelumnya.
								</>
							),
						},
						{
							q: "Apakah karyawan kontrak (PKWT) dapat pesangon?",
							a: (
								<>
									Saat PKWT berakhir, karyawan kontrak mendapat uang kompensasi,
									bukan pesangon. Hitung dengan{" "}
									<Link
										to="/id/tools/kalkulator-kompensasi-pkwt"
										className="tool-link"
									>
										kalkulator kompensasi PKWT
									</Link>
									.
								</>
							),
						},
						{
							q: "Komponen upah apa yang dipakai untuk menghitung pesangon?",
							a: (
								<>
									Upah pokok dan tunjangan tetap. Untuk upah harian, upah
									sebulan sama dengan 30 kali upah sehari. Untuk upah satuan
									hasil, dipakai rata-rata 12 bulan terakhir, dan bila lebih
									rendah dari upah minimum, dipakai upah minimum (Pasal 234).
								</>
							),
						},
						{
							q: "Apakah perhitungan pesangon UU Cipta Kerja masih berlaku?",
							a: (
								<>
									Untuk PHK sejak 28 Oktober 2026, tidak. UU 27/2026 mencabut
									ketentuan ketenagakerjaan dalam UU 6/2023 tentang Cipta Kerja
									(Pasal 311). Gugatan perselisihan hubungan industrial yang
									sudah didaftarkan sebelum UU 27/2026 berlaku tetap
									diselesaikan dengan aturan lama (Pasal 300).
								</>
							),
						},
						{
							q: "Apa sanksinya bila pesangon tidak dibayar?",
							a: (
								<>
									Pemberi kerja yang dengan sengaja tidak membayar pesangon,
									penghargaan masa kerja, dan uang penggantian hak dapat
									dipidana penjara paling lama 4 tahun atau denda paling banyak
									kategori IV (Pasal 295).
								</>
							),
						},
					]}
				/>
			</ToolPage>
		</>
	);
}
