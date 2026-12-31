import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import {
	formatTerRate,
	PTKP_STATUSES,
	type PtkpStatus,
} from "../../lib/tools/pph21";
import {
	calculateTakeHomePay,
	formatGajiInput,
	JKK_KELAS,
	JKK_LABELS,
	type JkkKelas,
	JP_WAGE_CAP,
	JP_WAGE_CAP_EFFECTIVE,
	JP_WAGE_CAP_SOURCE_LABEL,
	JP_WAGE_CAP_SOURCE_URL,
	POPULAR_UMK_SLUGS,
	resolveUmkPrefill,
} from "../../lib/tools/take-home-pay";
import { formatIdr, formatIdrInput, parseIdrInput } from "../../lib/tools/thr";
import {
	ToolForm,
	ToolPage,
	ToolResult,
	ToolSection,
	ToolWhatsApp,
	ToolWorkspace,
} from "./ToolLayout";

const ROUTE = "/id/tools/kalkulator-gaji-bersih";
const OG_IMAGE = "https://omniflow.id/og/banner_tool-kalkulator-gaji-bersih-id.webp";

const STATUS_LABELS: Record<PtkpStatus, string> = {
	"TK/0": "TK/0, tidak kawin, 0 tanggungan",
	"TK/1": "TK/1, tidak kawin, 1 tanggungan",
	"TK/2": "TK/2, tidak kawin, 2 tanggungan",
	"TK/3": "TK/3, tidak kawin, 3 tanggungan",
	"K/0": "K/0, kawin, 0 tanggungan",
	"K/1": "K/1, kawin, 1 tanggungan",
	"K/2": "K/2, kawin, 2 tanggungan",
	"K/3": "K/3, kawin, 3 tanggungan",
};

function parseTanggungan(raw: string): number {
	const trimmed = raw.trim();
	if (trimmed === "") return 0;
	if (/^-\d+$/.test(trimmed)) return -1;
	if (!/^\d+$/.test(trimmed)) return Number.NaN;
	return Number(trimmed);
}

function formatSignedRupiah(raw: string): string {
	const negative = /[-−]/.test(raw);
	const formatted = formatIdrInput(raw);
	if (!negative) return formatted;
	return formatted ? `-${formatted}` : "-";
}

function parseSignedRupiah(raw: string): number {
	if (/[-−]/.test(raw)) return -1;
	return parseIdrInput(raw);
}

function SignedRupiahInput({
	id,
	value,
	onChange,
	placeholder,
}: {
	id: string;
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
}) {
	return (
		<input
			id={id}
			type="text"
			inputMode="numeric"
			autoComplete="off"
			className="tool-input"
			value={value}
			placeholder={placeholder}
			onChange={(event) => onChange(formatSignedRupiah(event.target.value))}
		/>
	);
}

function Row({
	label,
	value,
	strong = false,
}: {
	label: string;
	value: string;
	strong?: boolean;
}) {
	return (
		<div>
			<span>{label}</span>
			<span
				className={`text-right ${strong ? "font-bold text-slate-900" : "font-semibold text-slate-900"}`}
			>
				{value}
			</span>
		</div>
	);
}

export default function KalkulatorGajiBersihPage() {
	const [searchParams, setSearchParams] = useSearchParams();
	const umkSlug = searchParams.get("umk") ?? "";
	const prefill = umkSlug ? resolveUmkPrefill(umkSlug) : null;

	const [gajiRaw, setGajiRaw] = useState("10.000.000");
	const [tunjanganRaw, setTunjanganRaw] = useState("0");
	const [status, setStatus] = useState<PtkpStatus>("TK/0");
	const [jkkKelas, setJkkKelas] = useState<JkkKelas>("sangat-rendah");
	const [ikutKesehatan, setIkutKesehatan] = useState(true);
	const [ikutJp, setIkutJp] = useState(true);
	const [tambahanRaw, setTambahanRaw] = useState("0");
	const [prefillNote, setPrefillNote] = useState("");

	useEffect(() => {
		if (!umkSlug) {
			setPrefillNote("");
			return;
		}
		const next = resolveUmkPrefill(umkSlug);
		if (!next) {
			setPrefillNote(
				"Kode wilayah itu tidak ada di daftar UMK/UMP 2027 yang terverifikasi. Isi gaji pokok secara manual."
			);
			return;
		}
		setGajiRaw(formatGajiInput(next.gajiPokok));
		setPrefillNote(
			`Gaji pokok diisi dari ${next.jenis} ${next.label} 2027: ${next.nominalLabel}.`
		);
	}, [umkSlug]);

	const result = useMemo(() => {
		return calculateTakeHomePay({
			gajiPokok: parseSignedRupiah(gajiRaw),
			tunjanganTetap: parseSignedRupiah(tunjanganRaw),
			statusPtkp: status,
			jkkKelas,
			ikutBpjsKesehatan: ikutKesehatan,
			ikutJp,
			tanggunganTambahan: parseTanggungan(tambahanRaw),
		});
	}, [
		gajiRaw,
		tunjanganRaw,
		status,
		jkkKelas,
		ikutKesehatan,
		ikutJp,
		tambahanRaw,
	]);

	function applyUmk(slug: string) {
		const next = new URLSearchParams(searchParams);
		next.set("umk", slug);
		setSearchParams(next, { replace: true });
	}

	const peek =
		result.status === "valid"
			? formatIdr(result.takeHomePay)
			: "Belum dihitung";

	return (
		<>
			<SEOHead
				title="Kalkulator Gaji Bersih & BPJS"
				description="Hitung gaji bersih setelah potongan BPJS Kesehatan, JHT, JP, dan PPh 21 TER. Bisa diisi otomatis dari UMK atau UMP 2027."
				keywords="kalkulator gaji bersih, take home pay, kalkulator bpjs, potongan bpjs karyawan, pph 21 ter, umk 2027"
				image={OG_IMAGE}
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Kalkulator Gaji Bersih dan BPJS Omniflow",
					url: "https://omniflow.id/id/tools/kalkulator-gaji-bersih",
					inLanguage: "id",
					description:
						"Kalkulator gaji bersih bulanan berbasis browser: potongan BPJS Kesehatan, JHT, JP, dan PPh 21 tarif TER.",
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
				}).replace(/</g, "\\u003c")}
			/>

			<ToolPage
				path={ROUTE}
				whatsapp={null}
				title="Kalkulator Gaji Bersih"
				basis="PP 58/2023, PMK 168/2023, PP 45/2015, Perpres 59/2024"
				art={{
					name: "kalkulator-gaji-bersih",
					alt: "Pasangan mengatur gaji bulanan di meja makan",
					compact: true,
				}}
				intro="Isi gaji pokok dan tunjangan tetap. Hasilnya gaji bersih setelah BPJS dan PPh 21, plus beban iuran yang ditanggung perusahaan."
				promo={{
					title: "Hitung gaji bersih untuk banyak karyawan?",
					text: "Omniflow HRIS menyimpan komponen gaji, status PTKP, dan iuran BPJS untuk payroll bulanan.",
					links: [
						{ to: "/id/tools/kalkulator-pph-21", label: "Kalkulator PPh 21" },
						{ to: "/id/tools/slip-gaji-online", label: "Slip Gaji Online" },
						{ to: "/id/tools/umk", label: "UMK dan UMP 2027" },
					],
				}}
			>
				<ToolWorkspace>
					<ToolForm>
						<section aria-labelledby="gaji-bersih-upah">
							<h2 id="gaji-bersih-upah">Upah sebulan</h2>
							<div className="tool-fields">
								<div className="sm:col-span-2">
									<fieldset className="min-w-0 border-0 p-0">
										<legend className="tool-label">
											Isi dari UMK atau UMP 2027
										</legend>
										<div className="flex flex-wrap gap-2">
											{POPULAR_UMK_SLUGS.map((item) => (
												<button
													key={item.slug}
													type="button"
													className="tool-btn"
													aria-pressed={umkSlug === item.slug}
													onClick={() => applyUmk(item.slug)}
												>
													{item.label}
												</button>
											))}
										</div>
									</fieldset>
									{prefillNote && (
										<p
											className="tool-hint"
											data-umk-prefill={prefill ? "ok" : "invalid"}
										>
											{prefillNote}
										</p>
									)}
								</div>
								<div>
									<label htmlFor="gaji-pokok" className="tool-label">
										Gaji pokok per bulan (Rp)
									</label>
									<SignedRupiahInput
										id="gaji-pokok"
										value={gajiRaw}
										onChange={setGajiRaw}
										placeholder="0"
									/>
								</div>
								<div>
									<label htmlFor="tunjangan-tetap" className="tool-label">
										Tunjangan tetap per bulan (Rp)
									</label>
									<SignedRupiahInput
										id="tunjangan-tetap"
										value={tunjanganRaw}
										onChange={setTunjanganRaw}
										placeholder="0"
									/>
									<p className="tool-hint">
										Dasar iuran BPJS memakai gaji pokok ditambah tunjangan
										tetap.
									</p>
								</div>
								<div className="sm:col-span-2">
									<label htmlFor="status-ptkp" className="tool-label">
										Status PTKP
									</label>
									<select
										id="status-ptkp"
										value={status}
										onChange={(event) =>
											setStatus(event.target.value as PtkpStatus)
										}
										className="tool-input"
									>
										{PTKP_STATUSES.map((item) => (
											<option key={item} value={item}>
												{STATUS_LABELS[item]}
											</option>
										))}
									</select>
								</div>
							</div>
						</section>

						<section aria-labelledby="gaji-bersih-bpjs">
							<h2 id="gaji-bersih-bpjs">BPJS</h2>
							<div className="tool-fields">
								<div>
									<label htmlFor="jkk-kelas" className="tool-label">
										Tingkat risiko JKK
									</label>
									<select
										id="jkk-kelas"
										value={jkkKelas}
										onChange={(event) =>
											setJkkKelas(event.target.value as JkkKelas)
										}
										className="tool-input"
									>
										{JKK_KELAS.map((item) => (
											<option key={item} value={item}>
												{JKK_LABELS[item]}
											</option>
										))}
									</select>
									<p className="tool-hint">
										JKK dan JKM ditanggung perusahaan, tidak dipotong dari gaji.
									</p>
								</div>
								<div>
									<label
										className="tool-label cursor-pointer"
										htmlFor="ikut-kesehatan"
									>
										<input
											id="ikut-kesehatan"
											type="checkbox"
											checked={ikutKesehatan}
											onChange={(event) =>
												setIkutKesehatan(event.target.checked)
											}
											className="mr-2"
										/>
										Ikut BPJS Kesehatan
									</label>
									<p className="tool-hint">
										Pekerja 1%, perusahaan 4%, dasar upah paling tinggi
										Rp12.000.000.
									</p>
								</div>
								<div>
									<label
										className="tool-label cursor-pointer"
										htmlFor="ikut-jp"
									>
										<input
											id="ikut-jp"
											type="checkbox"
											checked={ikutJp}
											onChange={(event) => setIkutJp(event.target.checked)}
											className="mr-2"
										/>
										Ikut Jaminan Pensiun
									</label>
									<p className="tool-hint">
										Pekerja 1%, perusahaan 2%, dasar upah paling tinggi{" "}
										{formatIdr(JP_WAGE_CAP)} mulai {JP_WAGE_CAP_EFFECTIVE}.
									</p>
								</div>
								<div>
									<label htmlFor="tanggungan-tambahan" className="tool-label">
										Tanggungan BPJS Kesehatan tambahan (opsional)
									</label>
									<input
										id="tanggungan-tambahan"
										type="text"
										inputMode="numeric"
										autoComplete="off"
										className="tool-input"
										value={tambahanRaw}
										onChange={(event) => setTambahanRaw(event.target.value)}
									/>
									<p className="tool-hint">
										Iuran PPU sudah mencakup pekerja, pasangan, dan paling
										banyak 3 anak. Anak berikutnya, orang tua, atau mertua
										dihitung 1% per orang dari dasar upah yang sama.
									</p>
								</div>
							</div>
						</section>
					</ToolForm>

					<ToolResult
						title="Gaji bersih"
						peek={peek}
						explain={{
							title: "Cara hitungan ini disusun",
							content: (
								<>
									<p>
										Upah sebulan = gaji pokok + tunjangan tetap. Gaji bersih =
										upah sebulan dikurangi iuran pekerja dan PPh 21.
									</p>
									<p>
										PPh 21 memakai tarif efektif rata-rata (TER) dari tabel yang
										sudah ada di kalkulator PPh 21 Omniflow, yaitu PP 58/2023.
										Penghasilan bruto TER di sini = upah sebulan + premi BPJS
										Kesehatan, JKK, dan JKM yang dibayar perusahaan.
									</p>
									<p>
										JHT tidak punya batas atas upah. JP dibatasi. Hitungan ini
										perkiraan payroll bulanan, bukan penetapan pajak atau iuran
										resmi.
									</p>
								</>
							),
						}}
						legal={
							<ul className="tool-list">
								<li>
									PPh 21 TER: PP 58/2023 dan PMK 168/2023. Tabel TER yang
									dipakai sama dengan kalkulator PPh 21 di situs ini.
								</li>
								<li>
									BPJS Kesehatan: Perpres 59/2024 Pasal 32, batas atas gaji
									Rp12.000.000. Iuran PPU 5% (4% pemberi kerja, 1% pekerja).
								</li>
								<li>
									JHT 2% pekerja dan 3,7% perusahaan; JKK 0,24% sampai 1,74%;
									JKM 0,30%. Sumber tarif: halaman Penerima Upah BPJS
									Ketenagakerjaan.
								</li>
								<li>
									JP 1% pekerja dan 2% perusahaan (PP 45/2015 Pasal 28). Batas
									upah {formatIdr(JP_WAGE_CAP)} berlaku {JP_WAGE_CAP_EFFECTIVE},
									menurut{" "}
									<a
										href={JP_WAGE_CAP_SOURCE_URL}
										target="_blank"
										rel="noopener noreferrer"
										className="tool-link"
									>
										{JP_WAGE_CAP_SOURCE_LABEL}
									</a>
									. PP 45/2015 Pasal 29 mewajibkan penyesuaian tahunan.
								</li>
							</ul>
						}
					>
						{result.status === "invalid" ? (
							<div className="tool-note tool-note-error" role="alert">
								{result.message}
							</div>
						) : (
							<>
								<p className="tool-figure" data-take-home>
									{formatIdr(result.takeHomePay)}
								</p>
								<p className="tool-hint">
									Dari upah sebulan {formatIdr(result.upahSebulan)}.
								</p>
								<div className="tool-rows">
									<Row
										label="BPJS Kesehatan pekerja"
										value={formatIdr(result.karyawan.bpjsKesehatan)}
									/>
									{result.karyawan.bpjsKesehatanTambahan > 0 && (
										<Row
											label="BPJS Kesehatan tanggungan tambahan"
											value={formatIdr(result.karyawan.bpjsKesehatanTambahan)}
										/>
									)}
									<Row
										label="JHT pekerja 2%"
										value={formatIdr(result.karyawan.jht)}
									/>
									<Row
										label="JP pekerja 1%"
										value={formatIdr(result.karyawan.jp)}
									/>
									<Row
										label={`PPh 21 TER ${formatTerRate(result.terRateBasisPoints)} (kategori ${result.terCategory})`}
										value={formatIdr(result.karyawan.pph21)}
									/>
									<Row
										label="Total potongan"
										value={formatIdr(result.karyawan.total)}
										strong
									/>
								</div>
								<h3 className="mt-5">Tanggungan perusahaan</h3>
								<div className="tool-rows">
									<Row
										label="BPJS Kesehatan 4%"
										value={formatIdr(result.perusahaan.bpjsKesehatan)}
									/>
									<Row
										label="JHT 3,7%"
										value={formatIdr(result.perusahaan.jht)}
									/>
									<Row label="JP 2%" value={formatIdr(result.perusahaan.jp)} />
									<Row label="JKK" value={formatIdr(result.perusahaan.jkk)} />
									<Row
										label="JKM 0,30%"
										value={formatIdr(result.perusahaan.jkm)}
									/>
									<Row
										label="Total biaya karyawan"
										value={formatIdr(result.totalBiayaKaryawan)}
										strong
									/>
								</div>
							</>
						)}
					</ToolResult>
				</ToolWorkspace>
				<div data-track-location="gaji_bersih" className="mt-4">
					<ToolWhatsApp
						label="Tanya Otomasi Payroll & BPJS via WhatsApp"
						message="Halo Omniflow, saya baru mencoba Kalkulator Gaji Bersih & BPJS dan ingin tanya demo payroll."
					/>
				</div>

				<ToolSection
					id="gaji-bersih-lanjut"
					title="Lanjut dari angka ini"
					lead="Pakai hasil di atas untuk pajak, slip, upah minimum, atau tambahan lembur."
				>
					<ul className="tool-cells tool-quads">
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
						<li>
							<Link to="/id/tools/umk" className="tool-cell-link">
								UMK dan UMP 2027
							</Link>
						</li>
						<li>
							<Link to="/id/tools/kalkulator-lembur" className="tool-cell-link">
								Kalkulator Lembur
							</Link>
						</li>
					</ul>
				</ToolSection>
			</ToolPage>
		</>
	);
}
