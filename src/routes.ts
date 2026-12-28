import {
	index,
	layout,
	type RouteConfig,
	route,
} from "@react-router/dev/routes";

// One set of routes serves every locale. LocaleLayout rejects unknown values
// of :lang. Keep the prerendered paths in scripts/routes.cjs in sync.
const module = (slug: string, file: string) =>
	route(`:lang/modules/${slug}`, `pages/modules/${file}`);

const footerPage = (page: string) =>
	route(`:lang/${page}`, "pages/FooterPage.tsx", { id: `footer-${page}` });

export default [
	index("components/LanguageRedirect.tsx"),
	layout("layouts/LocaleLayout.tsx", [
		route(":lang", "pages/Home.tsx"),
		route(":lang/modules", "pages/modules/index.tsx"),
		route(":lang/integrations", "pages/integrations/index.tsx"),
		route(":lang/industries", "pages/industries/index.tsx"),
		route(":lang/blog", "pages/blog/index.tsx"),
		route(":lang/blog/:slug", "pages/blog/[slug].tsx"),
		route(":lang/contact", "pages/Contact.tsx"),
		route(":lang/affiliate", "pages/Affiliate.tsx"),
		route(":lang/consultation", "pages/Consultation.tsx"),
		...["about", "careers", "support", "privacy", "terms", "cookies"].map(
			footerPage
		),

		module("hris", "HRIS/index.tsx"),
		module("ecommerce", "Commerce/index.tsx"),
		module("xrm", "XRM/index.tsx"),
		module("accounting", "Accounting/index.tsx"),
		module("analytics", "Analytics/index.tsx"),
		module("urls", "URLs/index.tsx"),
		module("bizzcard", "Bizzcard/index.tsx"),
		module("pos", "PoS/index.tsx"),
		module("lms", "LMS/index.tsx"),
		module("telemarketing", "Telemarketing/index.tsx"),
		module("payment-gateway", "PaymentGateway/index.tsx"),
		module("sales", "Sales/index.tsx"),
		module("purchasing", "Purchasing/index.tsx"),
		module("asset-management", "AssetManagement/index.tsx"),
		module("inventory", "Inventory/index.tsx"),
		module("ai", "AI/index.tsx"),
		module("booking-engine", "BookingEngine/index.tsx"),
		module("customers", "Customers/index.tsx"),
		module("ecf", "ECF/index.tsx"),
		module("event-ticketing", "EventTicketing/index.tsx"),
		module("habitat", "Habitat/index.tsx"),
		module("helpdesk", "Helpdesk/index.tsx"),
		module("vecta", "Vecta.tsx"),
		module("profilex", "Profilex/index.tsx"),
		module("property-management", "PropertyManagement/index.tsx"),
		module("simklinik", "SIMKlinik/index.tsx"),

		// Old addresses.
		route(":lang/konsultasi", "pages/Redirect.tsx", { id: "old-konsultasi" }),
		route(":lang/modules/commerce", "pages/Redirect.tsx", {
			id: "old-commerce",
		}),

		// Free HR tools exist in Indonesian only.
		route("/id/tools", "pages/tools/index.tsx"),
		route("/id/tools/kalkulator-thr", "pages/tools/ThrCalculator.tsx"),
		route("/id/tools/slip-gaji-online", "pages/tools/PayslipGenerator.tsx"),
		route("/id/tools/kalkulator-pph-21", "pages/tools/Pph21Calculator.tsx"),
		route(
			"/id/tools/kalkulator-gaji-bersih",
			"pages/tools/KalkulatorGajiBersih.tsx"
		),
		route(
			"/id/tools/surat-keterangan-kerja",
			"pages/tools/SuratKeteranganKerja.tsx"
		),
		route(
			"/id/tools/surat-pengunduran-diri",
			"pages/tools/SuratPengunduranDiri.tsx"
		),
		route("/id/tools/kalkulator-lembur", "pages/tools/KalkulatorLembur.tsx"),
		route("/id/tools/kalkulator-cuti", "pages/tools/KalkulatorCuti.tsx"),
		route(
			"/id/tools/kalkulator-pesangon",
			"pages/tools/KalkulatorPesangon.tsx"
		),
		route(
			"/id/tools/surat-perpanjangan-kontrak",
			"pages/tools/SuratPerpanjanganKontrak.tsx"
		),
		route(
			"/id/tools/kalkulator-kompensasi-pkwt",
			"pages/tools/KalkulatorKompensasiPkwt.tsx"
		),
		route("/id/tools/surat-peringatan", "pages/tools/SuratPeringatan.tsx"),
		route("/id/tools/invoice", "pages/tools/Invoice.tsx"),
		route("/id/tools/surat-phk", "pages/tools/SuratPhk.tsx"),
		route(
			"/id/tools/surat-penawaran-harga",
			"pages/tools/SuratPenawaranHarga.tsx"
		),
		route("/id/perbandingan/:slug", "pages/PriceComparison.tsx"),
		route("/id/tools/tes-disc-online", "pages/tools/TesDiscOnline.tsx"),
		route("/id/tools/umk", "pages/tools/UmkList.tsx"),
		route("/id/tools/umk/:slug", "pages/tools/UmkRegion.tsx"),
	]),
	route("*", "pages/NotFound.tsx"),
] satisfies RouteConfig;
