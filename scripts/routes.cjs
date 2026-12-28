// Single source of truth for prerender + sitemap routes.
// Keep MODULE_SLUGS in sync with `moduleCatalog` in src/lib/moduleCatalog.ts

const umkData = require("../src/data/upah-minimum/2027.json");
const { regionSlugs } = require("./umk-data.cjs");

const LOCALES = ["en", "id", "zh"];

const MODULE_SLUGS = [
	"hris",
	"accounting",
	"sales",
	"purchasing",
	"inventory",
	"asset-management",
	"analytics",
	"xrm",
	"customers",
	"ecommerce",
	"pos",
	"telemarketing",
	"helpdesk",
	"vecta",
	"payment-gateway",
	"lms",
	"booking-engine",
	"event-ticketing",
	"habitat",
	"property-management",
	"simklinik",
	"profilex",
	"urls",
	"bizzcard",
	"ai",
	"ecf",
];

// Static (non-module) pages, relative to the locale prefix.
// `path: ""` is the locale home page.
const STATIC_PAGES = [
	{ path: "", priority: "1.0", changefreq: "weekly" },
	{ path: "/modules", priority: "0.9", changefreq: "weekly" },
	{ path: "/industries", priority: "0.8", changefreq: "monthly" },
	{ path: "/integrations", priority: "0.8", changefreq: "monthly" },
	{ path: "/blog", priority: "0.7", changefreq: "daily" },
	{ path: "/contact", priority: "0.6", changefreq: "monthly" },
	{ path: "/about", priority: "0.6", changefreq: "monthly" },
	{ path: "/careers", priority: "0.4", changefreq: "monthly" },
	{ path: "/support", priority: "0.6", changefreq: "monthly" },
	{ path: "/privacy", priority: "0.4", changefreq: "monthly" },
	{ path: "/terms", priority: "0.4", changefreq: "monthly" },
	{ path: "/cookies", priority: "0.4", changefreq: "monthly" },
	{ path: "/affiliate", priority: "0.6", changefreq: "monthly" },
	{ path: "/consultation", priority: "0.7", changefreq: "monthly" },
];

const MODULE_PAGES = MODULE_SLUGS.map((slug) => ({
	path: `/modules/${slug}`,
	priority: "0.8",
	changefreq: "monthly",
}));

const ALL_PAGES = [...STATIC_PAGES, ...MODULE_PAGES];

// Indonesian-only pages (no /en or /zh equivalent; emitted only in sitemap-id.xml).
const ID_ONLY_PAGES = [
	{ path: "/tools", priority: "0.8", changefreq: "monthly" },
	{ path: "/tools/kalkulator-thr", priority: "0.8", changefreq: "monthly" },
	{ path: "/tools/slip-gaji-online", priority: "0.8", changefreq: "monthly" },
	{ path: "/tools/kalkulator-pph-21", priority: "0.8", changefreq: "monthly" },
	{
		path: "/tools/kalkulator-gaji-bersih",
		priority: "0.8",
		changefreq: "monthly",
	},
	{
		path: "/tools/surat-keterangan-kerja",
		priority: "0.8",
		changefreq: "monthly",
	},
	{
		path: "/tools/surat-pengunduran-diri",
		priority: "0.8",
		changefreq: "monthly",
	},
	{
		path: "/tools/kalkulator-lembur",
		priority: "0.8",
		changefreq: "monthly",
	},
	{
		path: "/tools/kalkulator-cuti",
		priority: "0.8",
		changefreq: "monthly",
	},
	{
		path: "/tools/kalkulator-pesangon",
		priority: "0.8",
		changefreq: "monthly",
	},
	{
		path: "/tools/surat-perpanjangan-kontrak",
		priority: "0.8",
		changefreq: "monthly",
	},
	{
		path: "/tools/kalkulator-kompensasi-pkwt",
		priority: "0.8",
		changefreq: "monthly",
	},
	{ path: "/tools/surat-peringatan", priority: "0.8", changefreq: "monthly" },
	{ path: "/tools/surat-phk", priority: "0.8", changefreq: "monthly" },
	{ path: "/tools/invoice", priority: "0.8", changefreq: "monthly" },
	{ path: "/tools/surat-penawaran-harga", priority: "0.8", changefreq: "monthly" },
	{
		path: "/perbandingan/harga-accurate-online",
		priority: "0.8",
		changefreq: "monthly",
	},
	{
		path: "/perbandingan/harga-mekari-talenta",
		priority: "0.8",
		changefreq: "monthly",
	},
	{ path: "/tools/tes-disc-online", priority: "0.8", changefreq: "monthly" },
	{ path: "/tools/umk", priority: "0.8", changefreq: "monthly" },
	...regionSlugs(umkData).map((slug) => ({
		path: `/tools/umk/${slug}`,
		priority: "0.8",
		changefreq: "monthly",
	})),
];

// Concrete, locale-prefixed application paths to prerender (e.g. "/en/modules/hris").
function getPrerenderPaths() {
	const paths = [];
	for (const lang of LOCALES) {
		for (const page of ALL_PAGES) {
			paths.push(`/${lang}${page.path}`);
		}
	}
	for (const page of ID_ONLY_PAGES) {
		paths.push(`/id${page.path}`);
	}
	return paths;
}

module.exports = {
	LOCALES,
	MODULE_SLUGS,
	STATIC_PAGES,
	MODULE_PAGES,
	ALL_PAGES,
	ID_ONLY_PAGES,
	getPrerenderPaths,
};
