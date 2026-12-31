import {
	ArrowDown,
	MessageCircle,
	Minus,
	Plus,
	ShieldCheck,
} from "lucide-react";
import {
	type InputHTMLAttributes,
	type ReactNode,
	useEffect,
	useRef,
	useState,
} from "react";
import { Link } from "../../components/Link";
import { whatsappUrl } from "../../lib/contactNumber";
import { formatIdrInput } from "../../lib/tools/thr";
import { TOOL_ICONS } from "./toolIcons";

const TOOL_LINKS: { to: keyof typeof TOOL_ICONS; label: string }[] = [
	{ to: "/id/tools/kalkulator-thr", label: "Kalkulator THR" },
	{ to: "/id/tools/kalkulator-pph-21", label: "Kalkulator PPh 21" },
	{ to: "/id/tools/kalkulator-gaji-bersih", label: "Kalkulator Gaji Bersih" },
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
	{ to: "/id/tools/surat-peringatan", label: "Surat Peringatan (SP)" },
	{ to: "/id/tools/surat-phk", label: "Surat PHK" },
	{ to: "/id/tools/invoice", label: "Invoice Sederhana" },
	{ to: "/id/tools/surat-penawaran-harga", label: "Surat Penawaran Harga" },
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

/** Isi pesan tidak boleh memuat data yang diketik pengunjung. */
export function ToolWhatsApp({
	label,
	message,
	className = "tool-btn",
}: {
	label: string;
	message: string;
	className?: string;
}) {
	return (
		<a
			href={whatsappUrl(message)}
			target="_blank"
			rel="noopener noreferrer"
			className={`${className} print:hidden`}
		>
			<MessageCircle className="size-4 shrink-0" aria-hidden="true" />
			{label}
		</a>
	);
}

/** Kerangka semua halaman /id/tools: judul, isi, tools lain, lalu tautan modul. */
export function ToolPage({
	path,
	title,
	intro,
	basis,
	art,
	parent,
	promo = DEFAULT_PROMO,
	whatsapp,
	printable = false,
	children,
	...rest
}: {
	/** Path tool ini, supaya tidak muncul di daftar tools lain. */
	path: string;
	title: ReactNode;
	intro: ReactNode;
	basis?: string;
	art?: ToolArtProps;
	parent?: { to: string; label: string };
	promo?: ToolPromo;
	/** null bila halaman sudah menaruh tombol WhatsApp sendiri. */
	whatsapp?: { label: string; message: string } | null;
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
					<div className={`tool-header-grid ${art ? "tool-header-art" : ""}`}>
						<div>
							<h1>{title}</h1>
							{basis && <p className="tool-basis">{basis}</p>}
							{art && <p className="tool-intro mt-3">{intro}</p>}
						</div>
						{art ? <ToolArt {...art} /> : <p className="tool-intro">{intro}</p>}
					</div>
				</header>

				{children}

				<ToolFooter
					current={[path, parent?.to]}
					promo={promo}
					whatsapp={
						whatsapp === undefined
							? {
									label: "Tanya via WhatsApp",
									message: `Halo Omniflow, saya baru membuka omniflow.id${path} dan ingin bertanya.`,
								}
							: whatsapp
					}
				/>
			</div>
		</div>
	);
}

type ToolArtProps = {
	name: string;
	alt: string;
	/** Kalkulator: gambar kecil, disembunyikan di ponsel supaya form tetap di atas. */
	compact?: boolean;
};

export function ToolArt({ name, alt, compact = false }: ToolArtProps) {
	return (
		<img
			src={`/ilustrasi/${name}-1024.avif`}
			srcSet={`/ilustrasi/${name}-640.avif 640w, /ilustrasi/${name}-1024.avif 1024w`}
			sizes={compact ? "300px" : "(min-width: 1024px) 420px, 288px"}
			width={1024}
			height={683}
			alt={alt}
			loading={compact ? "lazy" : "eager"}
			fetchPriority={compact ? "auto" : "high"}
			className={`tool-art print:hidden ${compact ? "tool-art-compact" : ""}`}
		/>
	);
}

function ToolFooter({
	current,
	promo,
	whatsapp,
}: {
	current: (string | undefined)[];
	promo: ToolPromo;
	whatsapp: { label: string; message: string } | null;
}) {
	return (
		<div className="print:hidden">
			<section className="tool-section" aria-labelledby="tools-lain">
				<h2 id="tools-lain">Tools lain</h2>
				<ul className="tool-cells tool-quads">
					{TOOL_LINKS.filter((link) => !current.includes(link.to)).map(
						(link) => {
							const Icon = TOOL_ICONS[link.to];
							return (
								<li key={link.to}>
									<Link to={link.to} className="tool-cell-link gap-3">
										<Icon
											className="size-5 shrink-0 text-blue-700"
											aria-hidden="true"
										/>
										{link.label}
									</Link>
								</li>
							);
						}
					)}
				</ul>
			</section>
			<ToolPromoStrip promo={promo}>
				{whatsapp && <ToolWhatsApp {...whatsapp} />}
			</ToolPromoStrip>
		</div>
	);
}

export function ToolPromoStrip({
	promo,
	children,
}: {
	promo: ToolPromo;
	children?: ReactNode;
}) {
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
				{children}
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
	onClear,
	privacy = "Data hanya diproses di browser Anda dan tidak dikirim ke server.",
}: {
	children: ReactNode;
	printable?: boolean;
	/** Mengosongkan data contoh di halaman surat dan slip. */
	onClear?: () => void;
	privacy?: ReactNode;
}) {
	const form = useRef<HTMLDivElement>(null);
	const [cleared, setCleared] = useState(false);

	return (
		<div ref={form} className={`tool-form ${printable ? "print:hidden" : ""}`}>
			{onClear && !cleared && (
				<div className="tool-example-bar">
					<p>Isian ini hanya contoh.</p>
					<button
						type="button"
						className="tool-btn"
						onClick={() => {
							onClear();
							setCleared(true);
							form.current
								?.querySelector<HTMLInputElement>("input:not([type=radio])")
								?.focus();
						}}
					>
						Kosongkan
					</button>
				</div>
			)}
			{children}
			<p className="tool-privacy">
				<ShieldCheck
					className="h-4 w-4 shrink-0 text-emerald-600"
					aria-hidden="true"
				/>
				<span>{privacy}</span>
			</p>
		</div>
	);
}

/** Input rupiah; titik ribuan muncul saat mengetik. */
export function RupiahInput({
	onChange,
	className = "",
	...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & {
	onChange: (value: string) => void;
}) {
	return (
		<input
			type="text"
			inputMode="numeric"
			autoComplete="off"
			className={`tool-input ${className}`}
			{...props}
			onChange={(event) => {
				const input = event.currentTarget;
				const caret = input.selectionStart ?? input.value.length;
				let digitsAfter = input.value.slice(caret).replace(/\D/g, "").length;
				const next = formatIdrInput(input.value);
				let position = next.length;
				while (digitsAfter > 0 && position > 0) {
					position -= 1;
					if (next[position] !== ".") digitsAfter -= 1;
				}
				// Berhenti sebelum titik supaya Backspace menghapus angka, bukan titiknya.
				if (next[position - 1] === ".") position -= 1;
				input.value = next;
				input.setSelectionRange(position, position);
				onChange(next);
			}}
		/>
	);
}

/** Bilah hasil di bawah layar ponsel selama panel hasil belum terlihat. */
export function ToolPeek({
	label,
	value,
	action = "Lihat rincian",
}: {
	label: string;
	value: string;
	action?: string;
}) {
	const bar = useRef<HTMLAnchorElement>(null);
	const [below, setBelow] = useState(false);

	useEffect(() => {
		const panel = bar.current?.parentElement;
		if (!panel) return;
		const observer = new IntersectionObserver(
			([entry]) => setBelow(!entry.isIntersecting),
			{ rootMargin: "100000px 0px -128px 0px" }
		);
		observer.observe(panel);
		return () => observer.disconnect();
	}, []);

	return (
		<a ref={bar} href="#hasil" className="tool-peek" hidden={!below}>
			<span className="min-w-0">
				<span className="block text-[0.8125rem] text-slate-600">{label}</span>
				<strong>{value}</strong>
			</span>
			<span className="tool-peek-action">
				{action}
				<ArrowDown className="size-4" aria-hidden="true" />
			</span>
		</a>
	);
}

/** Isian yang masih kosong diringkas satu kalimat; hanya kesalahan yang merah. */
export function LetterErrors({ errors }: { errors: string[] }) {
	const suffix = " wajib diisi.";
	const missing = errors
		.filter((error) => error.endsWith(suffix))
		.map((error) => error[0].toLowerCase() + error.slice(1, -suffix.length));
	const mistakes = errors.filter((error) => !error.endsWith(suffix));

	return (
		<div className="mb-3 space-y-2 print:hidden">
			{missing.length > 0 && (
				<output className="tool-note !mt-0 block">
					Belum diisi: {missing.join(", ")}.
				</output>
			)}
			{mistakes.length > 0 && (
				<p role="alert" className="tool-note tool-note-error !mt-0">
					{mistakes.join(" ")}
				</p>
			)}
		</div>
	);
}

/** Isi yang tertutup tetap ada di HTML, jadi tetap terbaca mesin pencari. */
export function ToolDisclosure({
	title,
	as: Heading = "h2",
	id,
	aside,
	open,
	children,
}: {
	title: ReactNode;
	as?: "h2" | "h3";
	id?: string;
	aside?: ReactNode;
	open?: boolean;
	children: ReactNode;
}) {
	return (
		<details className="tool-disclosure group" open={open}>
			<summary>
				<Heading id={id}>{title}</Heading>
				{aside && <span className="tool-disclosure-aside">{aside}</span>}
				<Plus className="group-open:hidden" aria-hidden="true" />
				<Minus className="hidden group-open:block" aria-hidden="true" />
			</summary>
			<div className="tool-disclosure-body">{children}</div>
		</details>
	);
}

export function ToolResult({
	title,
	peek,
	explain,
	legal,
	children,
}: {
	title: string;
	/** Hasil singkat untuk bilah di ponsel. */
	peek?: string;
	explain?: { title: string; content: ReactNode };
	legal?: ReactNode;
	children: ReactNode;
}) {
	return (
		<div className="tool-result" id="hasil">
			{peek && <ToolPeek label={title} value={peek} />}
			<div className="lg:sticky lg:top-6">
				<h2>{title}</h2>
				{children}
				{(explain || legal) && (
					<div className="tool-disclosures">
						{explain && (
							<ToolDisclosure title={explain.title}>
								{explain.content}
							</ToolDisclosure>
						)}
						{legal && (
							<ToolDisclosure title="Dasar hukum">{legal}</ToolDisclosure>
						)}
					</div>
				)}
			</div>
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

export function ToolFaq({
	id,
	title,
	items,
}: {
	id: string;
	title: string;
	items: { q: string; a: ReactNode }[];
}) {
	return (
		<section className="tool-section tool-faq" aria-labelledby={id}>
			<h2 id={id}>{title}</h2>
			<div className="tool-disclosures">
				{items.map((item) => (
					<ToolDisclosure key={item.q} as="h3" title={item.q}>
						<p>{item.a}</p>
					</ToolDisclosure>
				))}
			</div>
		</section>
	);
}
