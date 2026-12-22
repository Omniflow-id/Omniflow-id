import {
	Briefcase,
	CalendarDays,
	Clock,
	FileBadge,
	FileClock,
	FileOutput,
	Gift,
	type LucideIcon,
	Receipt,
	ScrollText,
	Wallet,
} from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";
import rawDataset from "../../data/upah-minimum/2027.json";
import {
	describeNominal,
	getRegionPage,
	getRegionRow,
	UMK_LIST_PATH,
	type UmkDataset,
} from "../../lib/tools/umk";
import { ToolPromoStrip } from "./ToolLayout";

interface ToolEntry {
	slug: string;
	title: string;
	description: string;
	basis: string;
	icon: LucideIcon;
}

const CALCULATORS: ToolEntry[] = [
	{
		slug: "/id/tools/kalkulator-thr",
		title: "Kalkulator THR",
		description: "THR penuh dan proporsional, lengkap dengan rumusnya.",
		basis: "Permenaker 6/2016",
		icon: Gift,
	},
	{
		slug: "/id/tools/kalkulator-pph-21",
		title: "Kalkulator PPh 21",
		description: "Potongan bulanan tarif TER dan hitungan ulang Desember.",
		basis: "PP 58/2023, PMK 168/2023",
		icon: Receipt,
	},
	{
		slug: "/id/tools/kalkulator-lembur",
		title: "Kalkulator Lembur",
		description: "Upah lembur hari kerja, hari istirahat, dan libur resmi.",
		basis: "UU 27/2026, PP 35/2021",
		icon: Clock,
	},
	{
		slug: "/id/tools/kalkulator-cuti",
		title: "Kalkulator Cuti Karyawan",
		description: "Sisa cuti tahunan, istirahat panjang, dan cuti melahirkan.",
		basis: "UU 27/2026",
		icon: CalendarDays,
	},
	{
		slug: "/id/tools/kalkulator-pesangon",
		title: "Kalkulator Pesangon",
		description: "Pesangon, penghargaan masa kerja, dan uang pisah.",
		basis: "UU 27/2026",
		icon: Briefcase,
	},
	{
		slug: "/id/tools/kalkulator-kompensasi-pkwt",
		title: "Kalkulator Kompensasi PKWT",
		description: "Uang kompensasi per periode kontrak dan cek batas PKWT.",
		basis: "UU 27/2026, PP 35/2021",
		icon: FileClock,
	},
];

const DOCUMENTS: ToolEntry[] = [
	{
		slug: "/id/tools/slip-gaji-online",
		title: "Slip Gaji Online",
		description: "Rincian pendapatan dan potongan dengan total otomatis.",
		basis: "Cetak atau simpan PDF",
		icon: Wallet,
	},
	{
		slug: "/id/tools/surat-keterangan-kerja",
		title: "Surat Keterangan Kerja",
		description: "Untuk karyawan aktif, atau paklaring setelah berhenti.",
		basis: "Cetak atau simpan PDF",
		icon: FileBadge,
	},
	{
		slug: "/id/tools/surat-pengunduran-diri",
		title: "Surat Pengunduran Diri",
		description: "Surat resign formal dengan contoh dan pratinjau langsung.",
		basis: "Cetak atau simpan PDF",
		icon: FileOutput,
	},
	{
		slug: "/id/tools/surat-perpanjangan-kontrak",
		title: "Surat Perpanjangan Kontrak Kerja",
		description: "Perpanjangan, tidak diperpanjang, atau permohonan PKWT.",
		basis: "Cetak atau simpan PDF",
		icon: ScrollText,
	},
];

const dataset = rawDataset as unknown as UmkDataset;

const WAGE_PREVIEW = [
	"dki-jakarta",
	"kabupaten-bekasi",
	"kota-tangerang",
	"kota-surabaya",
	"kota-batam",
].flatMap((slug) => {
	const page = getRegionPage(slug);
	const row = page && getRegionRow(dataset, page, 2027);
	const nominal = row && describeNominal(dataset, row).formatted;
	return page && nominal ? [{ page, nominal }] : [];
});

function ToolCell({ tool }: { tool: ToolEntry }) {
	const Icon = tool.icon;
	return (
		<Link to={tool.slug} className="tool-hub-cell group">
			<Icon className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
			<span className="flex min-w-0 flex-col">
				<h3 className="group-hover:text-blue-700">{tool.title}</h3>
				<span className="mt-0.5 leading-normal">{tool.description}</span>
				<span className="mt-auto pt-2 text-xs text-slate-500">
					{tool.basis}
				</span>
			</span>
		</Link>
	);
}

export default function ToolsHubPage() {
	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	return (
		<>
			<SEOHead
				title="Tools Gratis Omniflow: Kalkulator dan Alat Bisnis Online"
				description="Kumpulan tools gratis dari Omniflow untuk membantu operasional bisnis, UMKM, dan tim kerja Indonesia. Langsung pakai di browser tanpa login dan tanpa menyimpan data di server."
				keywords="tools bisnis gratis, alat bisnis online, kalkulator bisnis gratis, kalkulator thr online, slip gaji online gratis, kalkulator pph 21, kalkulator kompensasi pkwt, surat keterangan kerja, paklaring, umk 2027, umr 2027"
				type="website"
			/>

			<div className="tool-page">
				<div className="container-enterprise">
					<header className="tool-header">
						<div className="tool-header-grid">
							<h1>Tools Gratis untuk Operasional Bisnis</h1>
							<p className="tool-intro">
								Kalkulator dan dokumen HR yang langsung dipakai di browser,
								tanpa daftar. Data yang Anda isi tidak dikirim ke server.
							</p>
						</div>
					</header>

					<section aria-labelledby="tools-hitung">
						<h2 id="tools-hitung">Hitung upah dan hak karyawan</h2>
						<div className="tool-cells sm:grid-cols-2 lg:grid-cols-3">
							{CALCULATORS.map((tool) => (
								<ToolCell key={tool.slug} tool={tool} />
							))}
						</div>
					</section>

					<div className="mt-6 grid gap-x-4 gap-y-6 lg:grid-cols-3">
						<section
							className="flex flex-col lg:col-span-2"
							aria-labelledby="tools-dokumen"
						>
							<h2 id="tools-dokumen">Buat slip dan surat</h2>
							<div className="tool-cells flex-1 sm:grid-cols-2">
								{DOCUMENTS.map((tool) => (
									<ToolCell key={tool.slug} tool={tool} />
								))}
							</div>
						</section>

						<section className="flex flex-col" aria-labelledby="tools-umk">
							<h2 id="tools-umk">Cek UMK &amp; UMP 2027</h2>
							<div className="tool-panel mt-3 flex flex-1 flex-col overflow-hidden">
								<ul className="flex flex-1 flex-col">
									{WAGE_PREVIEW.map(({ page, nominal }) => (
										<li
											key={page.slug}
											className="flex flex-1 border-b border-slate-200"
										>
											<Link
												to={`${UMK_LIST_PATH}/${page.slug}`}
												className="flex min-h-11 flex-1 items-center justify-between gap-4 px-4 py-1.5 transition-colors hover:bg-blue-50 hover:text-blue-700 sm:min-h-9"
											>
												<span>
													{page.jenis} {page.label}
												</span>
												<span className="font-medium text-slate-900 tabular-nums">
													{nominal}
												</span>
											</Link>
										</li>
									))}
								</ul>
								<Link
									to={UMK_LIST_PATH}
									className="flex min-h-11 items-center px-4 font-semibold text-blue-700 hover:bg-blue-50 sm:min-h-9"
								>
									Lihat semua kota dan provinsi
								</Link>
							</div>
						</section>
					</div>

					<ToolPromoStrip
						promo={{
							title: "Butuh sistem bisnis yang terhubung otomatis?",
							text: "Satukan CRM, HRIS, asesmen karyawan, dan operasional perusahaan di Omniflow.",
							links: [
								{ to: "/id/modules", label: "Jelajahi Modul" },
								{ to: "/id/contact", label: "Jadwalkan Demo" },
							],
						}}
					/>
				</div>
			</div>
		</>
	);
}
