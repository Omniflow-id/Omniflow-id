import { useParams } from "react-router";
import JsonLd from "../components/JsonLd";
import { Link } from "../components/Link";
import SEOHead from "../components/SEOHead";
import { PRICE_CHECKED_AT, PRICE_COMPARISONS } from "../lib/priceComparisons";
import { formatIdr } from "../lib/tools/thr";
import NotFoundPage from "./NotFound";
import { ToolSection, ToolWhatsApp } from "./tools/ToolLayout";

const QUESTIONS = [
	"Berapa biaya untuk jumlah pengguna atau karyawan yang sama?",
	"Apakah harganya sudah termasuk PPN?",
	"Apakah ada biaya pemasangan, pelatihan, atau pemindahan data?",
	"Berapa lama kontrak paling pendek, dan bagaimana cara berhenti?",
	"Bagaimana data bisa diekspor saat berhenti berlangganan?",
];

export default function PriceComparisonPage() {
	const { slug } = useParams<{ slug: string }>();
	const item = PRICE_COMPARISONS.find((entry) => entry.slug === slug);
	if (!item) return <NotFoundPage />;

	const { product, example } = item;
	const path = `/id/perbandingan/${item.slug}`;
	const total = example?.rows.reduce((sum, [, value]) => sum + value, 0) ?? 0;
	const others = PRICE_COMPARISONS.filter((entry) => entry !== item);

	return (
		<>
			<SEOHead
				title={item.metaTitle}
				description={item.description}
				keywords={item.keyword}
				image={`https://omniflow.id/og/banner_${item.slug}-id.webp`}
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebPage",
					name: item.h1,
					url: `https://omniflow.id${path}`,
					inLanguage: "id",
					description: item.description,
					dateModified: "2026-12-28",
				}).replace(/</g, "\\u003c")}
			/>
			<div className="tool-page">
				<div className="container-enterprise">
					<header className="tool-header">
						<p className="tool-basis">
							Harga dicek pada {PRICE_CHECKED_AT} di{" "}
							{item.sources.map((source, index) => (
								<span key={source.url}>
									{index > 0 && " dan "}
									<a href={source.url} className="tool-link" rel="noopener">
										{source.label}
									</a>
								</span>
							))}
							.
						</p>
						<h1 className="mt-3">{item.h1}</h1>
						<p className="tool-intro mt-3 max-w-[68ch]">{item.intro}</p>
						<div data-track-location="price_intro" className="mt-4">
							<ToolWhatsApp {...item.whatsapp} className="tool-btn-primary" />
						</div>
					</header>

					<ToolSection
						id="daftar-harga"
						title={item.priceTitle}
						lead={item.priceNote}
					>
						<div className="tool-panel mt-3 px-4 sm:px-6">
							<dl className="divide-y divide-slate-200">
								{item.prices.map((row) => (
									<div
										key={row.item}
										className="grid gap-x-6 gap-y-0.5 py-3 sm:grid-cols-[14rem_10rem_1fr]"
									>
										<dt className="font-semibold text-slate-900">{row.item}</dt>
										<dd className="font-semibold text-slate-900 tabular-nums">
											{row.price}
										</dd>
										<dd>{row.note}</dd>
									</div>
								))}
							</dl>
						</div>
					</ToolSection>

					{example && (
						<ToolSection id="contoh-hitungan" title={example.title}>
							<div className="tool-panel mt-3 max-w-xl px-4 sm:px-6">
								<dl className="divide-y divide-slate-200">
									{example.rows.map(([label, value]) => (
										<div
											key={label}
											className="flex justify-between gap-4 py-3"
										>
											<dt>{label}</dt>
											<dd className="tabular-nums">{formatIdr(value)}</dd>
										</div>
									))}
									<div className="flex justify-between gap-4 py-3 font-bold text-slate-900">
										<dt>Total per bulan</dt>
										<dd className="tabular-nums" data-testid="example-total">
											{formatIdr(total)}
										</dd>
									</div>
								</dl>
							</div>
							<p className="tool-hint max-w-xl">{example.note}</p>
						</ToolSection>
					)}

					<ToolSection
						id="perbandingan"
						title={`${product} dan Omniflow berdampingan`}
					>
						<div className="mt-3 space-y-px overflow-hidden rounded-xl border border-slate-300 bg-slate-200">
							{item.compare.map((row) => (
								<div
									key={row.aspect}
									className="grid gap-x-6 gap-y-3 bg-white p-4 sm:grid-cols-[12rem_1fr_1fr] sm:px-6"
								>
									<h3>{row.aspect}</h3>
									<p>
										<span className="block text-[0.8125rem] text-slate-600">
											{product}
										</span>
										{row.competitor}
									</p>
									<p>
										<span className="block text-[0.8125rem] text-slate-600">
											Omniflow
										</span>
										{row.omniflow}
									</p>
								</div>
							))}
						</div>
					</ToolSection>

					<ToolSection id="pilih" title="Mana yang cocok">
						<div className="mt-3 grid gap-x-12 gap-y-5 md:grid-cols-2">
							<div>
								<h3>Pilih {product} jika</h3>
								<p className="mt-1">{item.fit.competitor}</p>
							</div>
							<div>
								<h3>Pilih Omniflow jika</h3>
								<p className="mt-1">{item.fit.omniflow}</p>
							</div>
						</div>
					</ToolSection>

					<ToolSection
						id="tanya"
						title="Yang perlu ditanyakan sebelum menerima penawaran"
						lead="Kirim pertanyaan yang sama ke semua vendor supaya angkanya bisa dibandingkan."
					>
						<ul className="tool-list mt-3">
							{QUESTIONS.map((question) => (
								<li key={question}>{question}</li>
							))}
						</ul>
					</ToolSection>

					<ToolSection id="modul" title="Modul Omniflow yang terkait">
						<ul className="tool-cells tool-quads">
							{item.modules.map((module) => (
								<li key={module.slug}>
									<Link
										to={`/id/modules/${module.slug}`}
										className="tool-cell-link !flex-col !items-start"
									>
										<span>Omniflow {module.label}</span>
										<span className="font-normal text-slate-600">
											{module.text}
										</span>
									</Link>
								</li>
							))}
						</ul>
					</ToolSection>

					<p className="tool-fineprint mt-8 max-w-3xl">
						Harga dan isi paket dapat berubah sewaktu-waktu. Halaman ini dibuat
						oleh Omniflow dan tidak berafiliasi dengan {product}. Nama dan merek
						milik pemiliknya masing-masing. Lihat juga{" "}
						{others.map((entry) => (
							<Link
								key={entry.slug}
								to={`/id/perbandingan/${entry.slug}`}
								className="tool-link"
							>
								harga {entry.product}
							</Link>
						))}
						.
					</p>
				</div>
			</div>
		</>
	);
}
