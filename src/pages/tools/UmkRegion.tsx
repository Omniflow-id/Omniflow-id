import { useParams } from "react-router";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import {
	buildRegionView,
	getRegionPage,
	getSiblingPages,
	provinceAnchor,
	UMK_DATASET,
	UMK_LIST_PATH,
} from "../../lib/tools/umk";
import NotFoundPage from "../NotFound";
import { ToolPage, ToolSection } from "./ToolLayout";
import { UmkLegalNote, UmkNominalCard } from "./UmkShared";

export default function UmkRegionPage() {
	const { slug } = useParams<{ slug: string }>();
	const page = slug ? getRegionPage(slug) : null;

	if (!page) return <NotFoundPage />;

	const view = buildRegionView(UMK_DATASET, page);
	if (!view.row2027 || !view.display2027) return <NotFoundPage />;

	const siblings = getSiblingPages(page);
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
			<JsonLd
				json={JSON.stringify({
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
			/>

			<ToolPage
				data-umk-page="region"
				data-umk-slug={page.slug}
				path={`${UMK_LIST_PATH}/${page.slug}`}
				parent={{ to: UMK_LIST_PATH, label: "UMK & UMP 2027" }}
				title={`${page.jenis} ${page.label} 2027`}
				basis={isProvince ? undefined : `Provinsi ${page.provinsi}`}
				intro={`Angka ${page.jenis} ${page.label} 2027 beserta nomor SK, sumber, dan pembanding 2026. Sering dicari sebagai UMR ${umrName}.`}
				promo={{
					title: "Hitung komponen gaji dan administrasi karyawan",
					text: "Pakai angka upah minimum ini untuk PPh 21, THR, dan slip gaji, atau kelola payroll di Omniflow HRIS.",
				}}
			>
				<div className="umk-region tool-cells !mt-0 lg:auto-cols-fr lg:grid-flow-col">
					<section
						data-umk-main
						aria-labelledby="umk-main-title"
						className="tool-cell"
					>
						<h2 id="umk-main-title">
							{page.jenis} {page.label} 2027
						</h2>
						<UmkNominalCard row={view.row2027} display={view.display2027} />
					</section>

					{view.row2026 && view.display2026 && (
						<section
							data-umk-comparison
							aria-labelledby="umk-comparison-title"
							className="tool-cell"
						>
							<h2 id="umk-comparison-title">Pembanding 2026</h2>
							<UmkNominalCard row={view.row2026} display={view.display2026} />
						</section>
					)}

					{view.kenaikan && (
						<section
							data-umk-increase
							aria-labelledby="umk-increase-title"
							className="tool-cell"
						>
							<h2 id="umk-increase-title">Kenaikan 2026 ke 2027</h2>
							<p data-umk-increase-value className="umk-figure">
								{view.kenaikan.rupiah} ({view.kenaikan.persen})
							</p>
							<p className="text-xs text-slate-500">
								Dihitung dari nominal 2027 dan pembanding 2026 pada halaman ini.
							</p>
						</section>
					)}
				</div>

				{!view.row2026 && (
					<p className="tool-hint">
						Pembanding 2026 tidak ditampilkan karena data 2026 belum berstatus
						ok.
					</p>
				)}
				{siblings.length > 0 && (
					<ToolSection
						id="umk-provinsi-title"
						title={
							isProvince
								? `UMK 2027 di ${page.provinsi}`
								: `UMK 2027 lain di ${page.provinsi}`
						}
						lead={
							<Link
								to={`${UMK_LIST_PATH}#${provinceAnchor(page.provinsi)}`}
								className="tool-link"
							>
								Bandingkan angka semua wilayah {page.provinsi}
							</Link>
						}
					>
						<ul data-umk-siblings className="tool-cells tool-quads">
							{siblings.map((other) => (
								<li key={other.slug}>
									<Link
										to={`${UMK_LIST_PATH}/${other.slug}`}
										className="tool-cell-link"
									>
										{other.label}
									</Link>
								</li>
							))}
						</ul>
					</ToolSection>
				)}
				<UmkLegalNote />
			</ToolPage>
		</>
	);
}
