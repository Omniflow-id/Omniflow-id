import {
	ArrowRight,
	Briefcase,
	CalendarDays,
	ClipboardCheck,
	Clock,
	FileBadge,
	FileClock,
	FileOutput,
	FileWarning,
	FileX,
	Gift,
	type LucideIcon,
	Receipt,
	ScrollText,
	Tags,
	Wallet,
} from "lucide-react";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import { PRICE_COMPARISONS } from "../../lib/priceComparisons";
import {
	describeNominal,
	getRegionPage,
	getRegionRow,
	UMK_DATASET,
	UMK_LIST_PATH,
} from "../../lib/tools/umk";
import { ToolPromoStrip } from "./ToolLayout";

interface ToolEntry {
	slug: string;
	title: string;
	description: string;
	basis?: string;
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
		slug: "/id/tools/kalkulator-gaji-bersih",
		title: "Kalkulator Gaji Bersih",
		description: "Gaji bersih setelah BPJS Kesehatan, JHT, JP, dan PPh 21.",
		basis: "PP 58/2023, PP 45/2015, Perpres 59/2024",
		icon: Wallet,
	},
	{
		slug: "/id/tools/kalkulator-lembur",
		title: "Kalkulator Lembur",
		description: "Upah lembur hari kerja, hari istirahat, dan libur resmi.",
		basis: "UU 27/2026",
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
		icon: Wallet,
	},
	{
		slug: "/id/tools/surat-keterangan-kerja",
		title: "Surat Keterangan Kerja",
		description: "Untuk karyawan aktif, atau paklaring setelah berhenti.",
		icon: FileBadge,
	},
	{
		slug: "/id/tools/surat-pengunduran-diri",
		title: "Surat Pengunduran Diri",
		description: "Surat resign formal dengan contoh dan pratinjau langsung.",
		icon: FileOutput,
	},
	{
		slug: "/id/tools/surat-perpanjangan-kontrak",
		title: "Surat Perpanjangan Kontrak Kerja",
		description: "Perpanjangan, tidak diperpanjang, atau permohonan PKWT.",
		icon: ScrollText,
	},
	{
		slug: "/id/tools/surat-peringatan",
		title: "Surat Peringatan (SP 1, 2, 3)",
		description: "Masa berlaku dihitung dari tanggal surat.",
		basis: "UU 27/2026, PP 35/2021",
		icon: FileWarning,
	},
	{
		slug: "/id/tools/surat-phk",
		title: "Surat PHK",
		description: "Pemberitahuan PHK dengan cek jarak 14 hari kerja.",
		basis: "UU 27/2026, PP 35/2021",
		icon: FileX,
	},
	{
		slug: "/id/tools/invoice",
		title: "Invoice Sederhana",
		description: "Cetak tagihan dengan diskon, pajak, dan jatuh tempo.",
		icon: Receipt,
	},
	{
		slug: "/id/tools/surat-penawaran-harga",
		title: "Surat Penawaran Harga",
		description: "Daftar barang atau jasa dengan total otomatis.",
		icon: Tags,
	},
];

const DISC_TEST: ToolEntry = {
	slug: "/id/tools/tes-disc-online",
	title: "Tes DISC Gratis",
	description:
		"Kenali gaya kerja dominan Anda dari 24 soal. Hasil tampil setelah jawaban dikirim.",
	basis: "30 menit, perlu nama dan email",
	icon: ClipboardCheck,
};

const WAGE_PREVIEW = [
	"dki-jakarta",
	"kabupaten-bekasi",
	"kota-tangerang",
	"kota-surabaya",
	"kota-batam",
].flatMap((slug) => {
	const page = getRegionPage(slug);
	const row = page && getRegionRow(UMK_DATASET, page, 2027);
	const nominal = row && describeNominal(UMK_DATASET, row).formatted;
	return page && nominal ? [{ page, nominal }] : [];
});

function ToolCell({ tool }: { tool: ToolEntry }) {
	const Icon = tool.icon;

	return (
		<Link to={tool.slug} className="tool-hub-cell group">
			<Icon className="mt-1 size-5 shrink-0 text-blue-700" aria-hidden="true" />
			<div className="min-w-0">
				<h3 className="group-hover:text-blue-700">{tool.title}</h3>
				<p className="mt-1">{tool.description}</p>
				{tool.basis && (
					<p className="mt-2 text-[0.8125rem] text-slate-600">{tool.basis}</p>
				)}
			</div>
			<ArrowRight
				className="mt-1.5 ml-auto size-4 shrink-0 text-slate-500 group-hover:text-blue-700"
				aria-hidden="true"
			/>
		</Link>
	);
}

export default function ToolsHubPage() {
	return (
		<>
			<SEOHead
				title="Tools Gratis Omniflow: Kalkulator dan Alat Bisnis Online"
				description="Kumpulan tools gratis dari Omniflow untuk membantu operasional bisnis, UMKM, dan tim kerja Indonesia. Kalkulator dan surat langsung dipakai di browser tanpa login."
				keywords="tools bisnis gratis, alat bisnis online, kalkulator bisnis gratis, kalkulator thr online, slip gaji online gratis, kalkulator pph 21, kalkulator kompensasi pkwt, surat keterangan kerja, paklaring, umk 2027, umr 2027, tes disc online"
				type="website"
			/>
			<div className="tool-page tool-hub">
				<div className="container-enterprise">
					<header className="tool-header">
						<h1>Tools gratis untuk HR dan keuangan</h1>
						<p className="tool-intro mt-3 max-w-[68ch]">
							Hitung upah atau buat dokumen tanpa daftar. Isian kalkulator dan
							dokumen tetap di browser Anda. Tes DISC memerlukan nama dan email.
						</p>
						<nav
							aria-label="Bagian tools"
							className="mt-2 flex flex-wrap gap-x-5 lg:hidden"
						>
							<a href="#tools-hitung" className="directory-link">
								Kalkulator
							</a>
							<a href="#tools-dokumen" className="directory-link">
								Dokumen
							</a>
							<a href="#tools-umk" className="directory-link">
								UMK &amp; UMP
							</a>
							<a href="#tools-tes" className="directory-link">
								Tes DISC
							</a>
						</nav>
					</header>

					<div className="grid items-start gap-9 lg:grid-cols-[minmax(0,2fr)_minmax(20rem,1fr)] xl:gap-14">
						<div className="space-y-9">
							<section aria-labelledby="tools-hitung">
								<h2 id="tools-hitung">Hitung upah dan hak karyawan</h2>
								<div className="tool-directory">
									{CALCULATORS.map((tool) => (
										<ToolCell key={tool.slug} tool={tool} />
									))}
								</div>
							</section>

							<section aria-labelledby="tools-dokumen">
								<div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
									<h2 id="tools-dokumen">Buat slip, surat, dan invoice</h2>
									<p className="text-sm">Cetak atau simpan PDF</p>
								</div>
								<div className="tool-directory">
									{DOCUMENTS.map((tool) => (
										<ToolCell key={tool.slug} tool={tool} />
									))}
								</div>
							</section>
						</div>
						<div className="grid gap-9 md:grid-cols-2 lg:grid-cols-1">
							<section aria-labelledby="tools-umk">
								<h2 id="tools-umk">UMK &amp; UMP 2027</h2>
								<ul className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
									{WAGE_PREVIEW.map(({ page, nominal }) => (
										<li key={page.slug}>
											<Link
												to={`${UMK_LIST_PATH}/${page.slug}`}
												className="group flex min-h-14 items-center justify-between gap-4 py-3 text-slate-700 hover:text-blue-700"
											>
												<span>
													{page.jenis} {page.label}
												</span>
												<span className="shrink-0 font-semibold text-ink tabular-nums">
													{nominal}
												</span>
											</Link>
										</li>
									))}
								</ul>
								<Link to={UMK_LIST_PATH} className="directory-link mt-2">
									Lihat semua kota dan provinsi{" "}
									<ArrowRight aria-hidden="true" className="size-4" />
								</Link>
							</section>
							<section aria-labelledby="tools-tes">
								<h2 id="tools-tes">Kenali gaya kerja</h2>
								<div className="mt-3 border-y border-slate-200">
									<ToolCell tool={DISC_TEST} />
								</div>
							</section>
							<section aria-labelledby="tools-harga">
								<h2 id="tools-harga">Bandingkan harga software</h2>
								<ul className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
									{PRICE_COMPARISONS.map(({ slug, product }) => (
										<li key={slug}>
											<Link
												to={`/id/perbandingan/${slug}`}
												className="flex min-h-14 items-center py-3 text-slate-700 hover:text-blue-700"
											>
												Harga {product}
											</Link>
										</li>
									))}
								</ul>
							</section>
						</div>
					</div>

					<ToolPromoStrip
						promo={{
							title: "Kelola data karyawan di Omniflow",
							text: "Hubungkan data karyawan dengan kehadiran dan penggajian bulanan.",
							links: [
								{ to: "/id/modules", label: "Lihat modul" },
								{ to: "/id/contact", label: "Jadwalkan demo" },
							],
						}}
					/>
				</div>
			</div>
		</>
	);
}
