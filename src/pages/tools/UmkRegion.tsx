import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import SEOHead from "../../components/SEOHead";
import rawDataset from "../../data/upah-minimum/2027.json";
import {
	buildRegionView,
	getRegionPage,
	UMK_LIST_PATH,
	type UmkDataset,
} from "../../lib/tools/umk";
import NotFoundPage from "../NotFound";
import { UmkCta, UmkLegalNote, UmkNominalCard } from "./UmkShared";

const dataset = rawDataset as unknown as UmkDataset;

export default function UmkRegionPage() {
	const { slug } = useParams<{ slug: string }>();
	const page = slug ? getRegionPage(slug) : null;

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	if (!page) return <NotFoundPage />;

	const view = buildRegionView(dataset, page);
	if (!view.row2027 || !view.display2027) return <NotFoundPage />;

	const isProvince = page.jenis === "UMP";
	const umrName = isProvince
		? page.label
		: page.wilayah.replace(/^(Kota|Kabupaten) /, "");
	const umrSearchName = page.slug === "dki-jakarta" ? "Jakarta" : umrName;
	const title = isProvince
		? `${page.jenis} ${page.label} 2027 dan UMR ${umrSearchName}`
		: `${page.jenis} ${page.label} 2027`;
	const descriptionParts = [
		`${page.jenis} ${page.label} 2027: ${view.display2027.label} per bulan.`,
		view.kenaikan
			? `Kenaikan dari 2026: ${view.kenaikan.rupiah} (${view.kenaikan.persen}).`
			: "",
		`sering dicari sebagai UMR ${umrSearchName}.`,
		"Lihat nomor SK, tautan sumber, dan tanggal data di halaman ini.",
	].filter(Boolean);
	const description = descriptionParts.join(" ");

	return (
		<>
			<SEOHead
				title={title}
				description={description}
				keywords={`umk ${umrName.toLowerCase()} 2027, umr ${umrSearchName.toLowerCase()} 2027, ${page.jenis.toLowerCase()} ${page.label.toLowerCase()} 2027, upah minimum 2027`}
				type="website"
			/>
			<script type="application/ld+json">
				{JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: `${page.jenis} ${page.label} 2027 Omniflow`,
					url: `https://omniflow.id${UMK_LIST_PATH}/${page.slug}`,
					inLanguage: "id",
					description: `Halaman ${page.jenis} ${page.label} 2027 berisi angka, nomor SK, tautan sumber, dan tanggal data.`,
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
				}).replace(/</g, "\\u003c")}
			</script>

			<div
				data-umk-page="region"
				data-umk-slug={page.slug}
				className="min-h-screen bg-slate-50 pt-20 pb-20 lg:pt-24"
			>
				<div className="container-enterprise">
					<Link
						to={UMK_LIST_PATH}
						className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
					>
						<ArrowLeft className="h-4 w-4" />
						Kembali ke daftar UMK &amp; UMP 2027
					</Link>

					<header className="mt-6 max-w-3xl">
						<p className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3.5 py-1 text-xs font-semibold text-blue-700">
							{page.jenis} {page.provinsi} · 2027
						</p>
						<h1 className="mt-4 text-slate-900">
							{page.jenis} {page.label} 2027
						</h1>
						<p className="mt-4 text-lg text-slate-600">
							{isProvince
								? `Angka UMP ${page.label} 2027 beserta nomor SK, sumber, dan pembanding 2026. Sering dicari sebagai UMR ${umrName}.`
								: `Angka UMK ${page.label} 2027 beserta nomor SK, sumber, dan pembanding 2026. Sering dicari sebagai UMR ${umrName}.`}
						</p>
					</header>

					<div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
						<section
							data-umk-main
							aria-labelledby="umk-main-title"
							className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
						>
							<h2
								id="umk-main-title"
								className="text-xl font-bold text-slate-900"
							>
								{page.jenis} {page.label} 2027
							</h2>
							<UmkNominalCard
								row={view.row2027}
								display={view.display2027}
							/>
						</section>

						{view.row2026 && view.display2026 && (
							<section
								data-umk-comparison
								aria-labelledby="umk-comparison-title"
								className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
							>
								<h2
									id="umk-comparison-title"
									className="text-xl font-bold text-slate-900"
								>
									Pembanding 2026
								</h2>
								<UmkNominalCard
									row={view.row2026}
									display={view.display2026}
								/>
							</section>
						)}
					</div>

					{view.kenaikan && (
						<section
							data-umk-increase
							aria-labelledby="umk-increase-title"
							className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-6"
						>
							<h2
								id="umk-increase-title"
								className="text-xl font-bold text-slate-900"
							>
								Kenaikan 2026 ke 2027
							</h2>
							<p data-umk-increase-value className="mt-2 text-lg text-slate-800">
								Kenaikan 2026 ke 2027:{" "}
								<strong>
									{view.kenaikan.rupiah} ({view.kenaikan.persen})
								</strong>
							</p>
							<p className="mt-1 text-sm leading-7 text-slate-600">
								Dihitung dari nominal 2027 dan pembanding 2026 pada halaman ini.
							</p>
						</section>
					)}

					<div className="mt-8 space-y-6">
						{!view.row2026 && (
							<p className="text-sm text-slate-500">
								Pembanding 2026 tidak ditampilkan karena data 2026 belum
								berstatus ok.
							</p>
						)}
						<UmkLegalNote />
						<UmkCta />
					</div>
				</div>
			</div>
		</>
	);
}
