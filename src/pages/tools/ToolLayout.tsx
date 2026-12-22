import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "../../components/Link";

const TOOL_LINKS = [
	{ to: "/id/tools/kalkulator-thr", label: "Kalkulator THR" },
	{ to: "/id/tools/kalkulator-pph-21", label: "Kalkulator PPh 21" },
	{ to: "/id/tools/kalkulator-lembur", label: "Kalkulator Lembur" },
	{ to: "/id/tools/kalkulator-cuti", label: "Kalkulator Cuti" },
	{ to: "/id/tools/kalkulator-pesangon", label: "Kalkulator Pesangon" },
	{ to: "/id/tools/kalkulator-kompensasi-pkwt", label: "Kompensasi PKWT" },
	{ to: "/id/tools/slip-gaji-online", label: "Slip Gaji Online" },
	{ to: "/id/tools/surat-keterangan-kerja", label: "Surat Keterangan Kerja" },
	{ to: "/id/tools/surat-pengunduran-diri", label: "Surat Pengunduran Diri" },
	{
		to: "/id/tools/surat-perpanjangan-kontrak",
		label: "Surat Perpanjangan Kontrak",
	},
	{ to: "/id/tools/umk", label: "UMK & UMP 2027" },
	{ to: "/id/tools/tes-disc-online", label: "Tes DISC Gratis" },
];

interface ToolPromo {
	title: string;
	text: string;
	links?: { to: string; label: string }[];
	primary?: { to: string; label: string };
}

const HRIS_LINK = {
	to: "/id/modules/hris",
	label: "Pelajari Omniflow HRIS",
};

const DEFAULT_PROMO: ToolPromo = {
	title: "Kelola data HR di satu tempat",
	text: "Omniflow HRIS menyimpan data karyawan, absensi, dan komponen gaji untuk payroll bulanan.",
};

/** Kerangka semua halaman /id/tools: judul, isi, tools lain, lalu tautan modul. */
export function ToolPage({
	path,
	title,
	intro,
	basis,
	parent,
	promo = DEFAULT_PROMO,
	printable = false,
	children,
	...rest
}: {
	/** Path tool ini, supaya tidak muncul di daftar tools lain. */
	path: string;
	title: ReactNode;
	intro: ReactNode;
	basis?: string;
	parent?: { to: string; label: string };
	promo?: ToolPromo;
	/** Halaman surat dan slip: hanya dokumen yang ikut tercetak. */
	printable?: boolean;
	children: ReactNode;
} & { [key: `data-${string}`]: string }) {
	const hideOnPrint = printable ? "print:hidden" : "";

	return (
		<div className="tool-page" {...rest}>
			{/* Tanpa margin halaman, browser tidak mencetak tanggal, judul, dan URL.
			    Jarak tepi kertas datang dari padding .tool-page. */}
			<style>{"@page { margin: 0; }"}</style>
			<div className="container-enterprise print:max-w-none print:px-0">
				<header className={`tool-header ${hideOnPrint}`}>
					<nav aria-label="Breadcrumb" className="tool-crumbs print:hidden">
						<Link to="/id/tools">Tools Gratis</Link>
						{parent && (
							<>
								<span aria-hidden="true">/</span>
								<Link to={parent.to}>{parent.label}</Link>
							</>
						)}
					</nav>
					<div className="tool-header-grid">
						<div>
							<h1>{title}</h1>
							{basis && <p className="tool-basis">{basis}</p>}
						</div>
						<p className="tool-intro">{intro}</p>
					</div>
				</header>

				{children}

				<ToolFooter current={[path, parent?.to]} promo={promo} />
			</div>
		</div>
	);
}

function ToolFooter({
	current,
	promo,
}: {
	current: (string | undefined)[];
	promo: ToolPromo;
}) {
	return (
		<div className="print:hidden">
			<section className="tool-section" aria-labelledby="tools-lain">
				<h2 id="tools-lain">Tools lain</h2>
				<ul className="tool-cells tool-quads">
					{TOOL_LINKS.filter((link) => !current.includes(link.to)).map(
						(link) => (
							<li key={link.to}>
								<Link to={link.to} className="tool-cell-link">
									{link.label}
								</Link>
							</li>
						)
					)}
				</ul>
			</section>
			<ToolPromoStrip promo={promo} />
		</div>
	);
}

export function ToolPromoStrip({ promo }: { promo: ToolPromo }) {
	const primary = promo.primary ?? HRIS_LINK;
	return (
		<aside className="tool-promo">
			<div>
				<h2>{promo.title}</h2>
				<p>{promo.text}</p>
			</div>
			<div className="tool-promo-links">
				{promo.links?.map((link) => (
					<Link key={link.to} to={link.to} className="tool-link">
						{link.label}
					</Link>
				))}
				<Link to={primary.to} className="tool-btn-primary">
					{primary.label}
				</Link>
			</div>
		</aside>
	);
}

/** Panel kerja dua sisi: isian di kiri, hasil atau pratinjau di kanan. */
export function ToolWorkspace({ children }: { children: ReactNode }) {
	return <div className="tool-workspace">{children}</div>;
}

export function ToolForm({
	children,
	printable = false,
	privacy = "Data hanya diproses di browser Anda dan tidak dikirim ke server.",
}: {
	children: ReactNode;
	printable?: boolean;
	privacy?: ReactNode;
}) {
	return (
		<div className={`tool-form ${printable ? "print:hidden" : ""}`}>
			{children}
			<p className="tool-privacy">
				<ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
				<span>{privacy}</span>
			</p>
		</div>
	);
}

export function ToolResult({
	title,
	legal,
	children,
}: {
	title: ReactNode;
	legal?: ReactNode;
	children: ReactNode;
}) {
	return (
		<div className="tool-result">
			<div className="flex-1">
				<div className="lg:sticky lg:top-24">
					<h2>{title}</h2>
					{children}
				</div>
			</div>
			{legal && <div className="tool-legal">{legal}</div>}
		</div>
	);
}

export function ToolSection({
	id,
	title,
	lead,
	children,
}: {
	id: string;
	title: ReactNode;
	lead?: ReactNode;
	children: ReactNode;
}) {
	return (
		<section className="tool-section" aria-labelledby={id}>
			<h2 id={id}>{title}</h2>
			{lead && <p className="tool-lead">{lead}</p>}
			{children}
		</section>
	);
}

/** Pertanyaan dalam dua kolom, atau satu kolom bila `stacked`. */
export function ToolFaq({
	id,
	title,
	items,
	stacked = false,
}: {
	id: string;
	title: string;
	items: { q: string; a: ReactNode }[];
	stacked?: boolean;
}) {
	return (
		<ToolSection id={id} title={title}>
			<div
				className={`tool-cells ${stacked ? "" : "tool-pairs md:grid-cols-2"}`}
			>
				{items.map((item) => (
					<article key={item.q} className="tool-cell">
						<h3>{item.q}</h3>
						<p>{item.a}</p>
					</article>
				))}
			</div>
		</ToolSection>
	);
}
