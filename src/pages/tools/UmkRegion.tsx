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
import { getRegionArt, REGION_ART } from "../../lib/tools/umk-art";
import NotFoundPage from "../NotFound";
import { ToolPage, ToolSection, ToolWhatsApp } from "./ToolLayout";
import { UmkLegalNote, UmkNominalCard } from "./UmkShared";

const UMP_UMR_SHORT: Record<string, string> = {
	"sumatera-selatan": "Sumsel",
	"kepulauan-bangka-belitung": "Babel",
	"nusa-tenggara-barat": "NTB",
	"nusa-tenggara-timur": "NTT",
	"kalimantan-barat": "Kalbar",
	"kalimantan-tengah": "Kalteng",
	"kalimantan-selatan": "Kalsel",
	"kalimantan-timur": "Kaltim",
	"kalimantan-utara": "Kaltara",
	"sulawesi-selatan": "Sulsel",
	"sulawesi-tenggara": "Sultra",
	"papua-barat-daya": "PBD",
};

export default function UmkRegionPage() {
	const { slug } = useParams<{ slug: string }>();
	const page = slug ? getRegionPage(slug) : null;

	if (!page) return <NotFoundPage />;

	const view = buildRegionView(UMK_DATASET, page);
	if (!view.row2027 || !view.display2027) return <NotFoundPage />;

	const siblings = getSiblingPages(page);
	const art = getRegionArt(page);
	const isProvince = page.jenis === "UMP";
	const umrName = isProvince
		? page.label
		: page.wilayah.replace(/^(Kota|Kabupaten) /, "");
	const umrSearchName =
		page.slug === "dki-jakarta"
			? "Jakarta"
			: page.slug === "kabupaten-bekasi"
				? "Cikarang"
				: umrName;
	const umrTitleName = UMP_UMR_SHORT[page.slug] ?? umrSearchName;
	const titleCandidates = isProvince
		? [
				`${page.jenis} ${page.label} 2027 dan UMR ${umrSearchName}`,
				`${page.jenis} ${page.label} 2027 dan UMR ${umrTitleName}`,
			]
		: page.aliases.length > 0
			? [
					`${page.jenis} & UMR ${page.label} 2027`,
					`${page.jenis} ${page.label} 2027`,
				]
			: [
					`${page.jenis} ${page.label} 2027 dan UMR ${umrSearchName}`,
					`${page.jenis} & UMR ${page.label} 2027`,
					`${page.jenis} ${page.label} 2027`,
				];
	const title =
		titleCandidates.find((candidate) => candidate.length <= 48) ??
		titleCandidates[titleCandidates.length - 1];
	const umrMetaName =
		isProvince && umrTitleName !== umrSearchName && title.includes(`UMR ${umrTitleName}`)
			? umrTitleName
			: umrSearchName;
	const increase = view.kenaikan
		? `, naik ${view.kenaikan.rupiah} (${view.kenaikan.persen}) dari 2026`
		: "";
	const descriptionCandidates = [
		`${page.jenis} ${page.label} 2027: ${view.display2027.label}/bln${increase} (UMR ${umrMetaName}). Cek SK, bandingkan kota sekitar, dan hitung lembur atau PPh 21.`,
		`${page.jenis} ${page.label} 2027: ${view.display2027.label}/bln${increase} (UMR ${umrMetaName}). Cek SK dan hitung lembur atau PPh 21.`,
		`${page.jenis} ${page.label} 2027: ${view.display2027.label} per bulan${increase}. Sering dicari sebagai UMR ${umrMetaName}. Cek SK dan sumbernya.`,
		`${page.jenis} ${page.label} 2027: ${view.display2027.label} per bulan. Cek SK dan hitung lembur atau PPh 21.`,
	];
	const description =
		descriptionCandidates.find((candidate) => candidate.length <= 155) ??
		descriptionCandidates[descriptionCandidates.length - 1];

	return (
		<>
			<SEOHead
				title={title}
				description={description}
				keywords={`umk ${umrName.toLowerCase()} 2027, umr ${umrMetaName.toLowerCase()} 2027, ${page.jenis.toLowerCase()} ${page.label.toLowerCase()} 2027, upah minimum 2027`}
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
				art={{ name: art, alt: REGION_ART[art] }}
				intro={
					view.row2026
						? `${page.jenis} ${page.label} 2027, nomor SK, sumbernya, dan kenaikannya dari 2026. Sering dicari sebagai UMR ${umrName}.`
						: `${page.jenis} ${page.label} 2027, nomor SK, dan sumbernya. Sering dicari sebagai UMR ${umrName}.`
				}
				promo={{
					title: "Hitung komponen gaji dan administrasi karyawan",
					text: "Pakai angka upah minimum ini untuk PPh 21, THR, dan slip gaji, atau kelola payroll di Omniflow HRIS.",
				}}
				whatsapp={null}
			>
				<div className="umk-region tool-cells !mt-0 lg:auto-cols-fr lg:grid-flow-col">
					<section
						data-umk-main
						aria-labelledby="umk-main-title"
						className="tool-cell"
					>
						<h2 id="umk-main-title">Berlaku 1 Januari 2027</h2>
						<UmkNominalCard row={view.row2027} display={view.display2027} />
					</section>

					{view.row2026 && view.display2026 && (
						<section
							data-umk-comparison
							aria-labelledby="umk-comparison-title"
							className="tool-cell"
						>
							<h2 id="umk-comparison-title">{page.jenis} 2026</h2>
							<UmkNominalCard row={view.row2026} display={view.display2026} />
						</section>
					)}

					{view.kenaikan && (
						<section
							data-umk-increase
							aria-labelledby="umk-increase-title"
							className="tool-cell"
						>
							<h2 id="umk-increase-title">Kenaikan dari 2026</h2>
							<p data-umk-increase-value className="umk-figure">
								{view.kenaikan.rupiah} ({view.kenaikan.persen})
							</p>
						</section>
					)}
				</div>

				{!view.row2026 && (
					<p className="tool-hint">
						Angka 2026 belum ditampilkan karena sumbernya belum bisa dipastikan.
					</p>
				)}
				<p className="tool-lead">
					<Link
						to={`/id/tools/kalkulator-gaji-bersih?umk=${page.slug}`}
						className="tool-link"
					>
						Hitung gaji bersih dari angka ini
					</Link>{" "}
					atau{" "}
					<Link to="/id/tools/kalkulator-lembur" className="tool-link">
						hitung upah lembur per jam
					</Link>
				</p>
				<div data-track-location="umk_region" className="mt-3">
					<ToolWhatsApp
						label={`Konsultasi Payroll ${page.label} via WhatsApp`}
						message={`Halo Omniflow, saya melihat ${page.jenis} ${page.label} 2027 sebesar ${view.display2027.label} per bulan dan ingin konsultasi payroll.`}
					/>
				</div>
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
