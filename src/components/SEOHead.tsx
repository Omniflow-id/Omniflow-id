import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { SITE_ORIGIN } from "../lib/site";
import JsonLd from "./JsonLd";

interface SEOHeadProps {
	title?: string;
	description?: string;
	keywords?: string;
	image?: string;
	url?: string;
	type?: "website" | "article";
	publishedTime?: string;
	modifiedTime?: string;
	author?: string;
	section?: string;
	tags?: string[];
	noindex?: boolean;
}

const OG_BASE = "https://omniflow.id/og";
const OG_WIDTH = "1200";
const OG_HEIGHT = "630";
const OG_TYPE = "image/webp";

const NO_TAGS: string[] = [];

const ROBOTS =
	"index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

const SITE_META = {
	"theme-color": "#2563eb",
	"msapplication-TileColor": "#2563eb",
	"apple-mobile-web-app-capable": "yes",
	"apple-mobile-web-app-status-bar-style": "default",
	"format-detection": "telephone=no",
};

const GEO_META: Record<string, Record<string, string>> = {
	id: {
		"geo.region": "ID",
		"geo.country": "Indonesia",
		"geo.placename": "Jakarta",
	},
	zh: { "geo.region": "CN", "geo.country": "China" },
};

const OG_LOCALES = { en: "en_US", id: "id_ID", zh: "zh_CN" };

const SOCIAL_LINKS = [
	"https://www.linkedin.com/company/omniflow-id",
	"https://www.instagram.com/omniflow.id",
];

// Known route segments that map to language-specific banners
const STATIC_BANNER_KEYS: Record<string, string> = {
	"": "home",
	modules: "modules",
	industries: "industries",
	integrations: "integrations",
	blog: "blog",
	contact: "contact",
	affiliate: "affiliate",
	consultation: "consultation",
	konsultasi: "consultation",
	about: "about",
	careers: "careers",
	support: "support",
	privacy: "privacy",
	terms: "terms",
	cookies: "cookies",
};

function toBannerKey(slug: string): string {
	return `banner_${slug}`;
}

/** Crops an Unsplash cover to the size and type declared in the og:image tags. */
function cropCover(image: string): string {
	if (!URL.canParse(image)) return image;
	const url = new URL(image);
	if (url.hostname !== "images.unsplash.com") return image;
	const crop = { w: OG_WIDTH, h: OG_HEIGHT, fit: "crop", fm: "webp" };
	for (const [key, value] of Object.entries(crop))
		url.searchParams.set(key, value);
	url.searchParams.delete("auto");
	return url.href;
}

function resolveOGImage(
	baseUrl: string,
	lang: string,
	explicitImage?: string
): string {
	if (explicitImage && explicitImage !== OG_BASE)
		return cropCover(explicitImage);

	// Strip lang prefix: "/en/modules/hris" → "modules/hris"
	const normalized = baseUrl.replace(/^\/+/, "");
	const segments = normalized.replace(/\/$/, "").split("/");

	// Home (empty path)
	if (normalized === "" || normalized === "/") {
		return `${OG_BASE}/banner_home-${lang}.webp`;
	}

	// Check for known static pages by first segment
	const first = segments[0];
	const staticKey = STATIC_BANNER_KEYS[first];
	if (staticKey && segments.length === 1) {
		// Home always has lang suffix: banner_home-en.webp
		if (staticKey === "home") {
			return `${OG_BASE}/${toBannerKey(staticKey)}-${lang}.webp`;
		}
		// Other static pages: English = no suffix, others have -id / -zh
		if (lang === "en") {
			return `${OG_BASE}/${toBannerKey(staticKey)}.webp`;
		}
		return `${OG_BASE}/${toBannerKey(staticKey)}-${lang}.webp`;
	}

	// Module detail: "modules/hris" → banner_module-hris.webp (en) or banner_module-hris-{lang}.webp (id/zh)
	if (first === "modules" && segments.length >= 2) {
		const moduleSlug = segments[1];
		const key = `module-${moduleSlug}`;
		if (lang === "en") {
			return `${OG_BASE}/${toBannerKey(key)}.webp`;
		}
		return `${OG_BASE}/${toBannerKey(key)}-${lang}.webp`;
	}

	// Blog detail pages
	if (first === "blog" && segments.length >= 2) {
		if (lang === "en") return `${OG_BASE}/banner_blog.webp`;
		return `${OG_BASE}/banner_blog-${lang}.webp`;
	}

	// The tools only exist in Indonesian: tools, tools/<tool>, tools/umk, tools/umk/<region>
	if (first === "tools") {
		const [, tool, region] = segments;
		if (!tool) return `${OG_BASE}/banner_tools-id.webp`;
		if (tool !== "umk") return `${OG_BASE}/banner_tool-${tool}-id.webp`;
		return `${OG_BASE}/banner_umk${region ? `-${region}` : ""}-id.webp`;
	}

	// Fallback to home banner for the current language
	if (lang === "en") return `${OG_BASE}/banner_home-en.webp`;
	return `${OG_BASE}/banner_home-${lang}.webp`;
}

export default function SEOHead({
	title,
	description,
	keywords,
	image,
	url,
	type = "website",
	publishedTime,
	modifiedTime,
	author,
	section,
	tags = NO_TAGS,
	noindex = false,
}: SEOHeadProps) {
	const { t, i18n } = useTranslation();
	const location = useLocation();

	// Get base URL without language prefix
	const getBaseUrl = () => {
		const path = location.pathname;
		const langPrefix = path.match(/^\/(en|id|zh)/);
		return langPrefix ? path.replace(langPrefix[0], "") || "/" : path;
	};

	const baseUrl = getBaseUrl();
	const currentUrl = url || `${SITE_ORIGIN}${location.pathname}`;

	const defaultContent = {
			en: {
				title: t("hero.title"),
				description: t("hero.subtitle"),
				keywords:
					"ERP Software, HRIS, Business Management, Enterprise Solutions, Omniflow, Indonesia, Human Resources, Accounting Software, CRM System, Digital Transformation, Business Automation, Inventory Management, Warehouse Software, Point of Sale, POS System, Payroll System, URL Shortener, Digital Business Card, Business Analytics, Payment Gateway Integration, Automated Telemarketing, Procurement Management, eCommerce Platform",
				author: "Omniflow.id Team",
				siteName: "Omniflow.id - Integrated ERP Solutions",
				companyName: "Omniflow.id",
				locale: "en_US",
				direction: "ltr",
			},
			id: {
				title: "Transformasi Bisnis Anda dengan Solusi ERP Terintegrasi",
				description:
					"Omniflow.id menghadirkan alat manajemen bisnis tingkat enterprise yang dirancang untuk menyederhanakan operasi, meningkatkan produktivitas, dan mempercepat pertumbuhan di seluruh organisasi Anda.",
				keywords:
					"Software ERP, HRIS, Manajemen Bisnis, Solusi Enterprise, Omniflow, Indonesia, Sistem Manajemen Bisnis, Sumber Daya Manusia, Software Akuntansi, Sistem CRM, Transformasi Digital, Otomasi Bisnis, Software Stok Barang, Aplikasi Gudang, Aplikasi Kasir, Point of Sale, Manajemen Inventory, Sistem Payroll, URL Shortener, Kartu Nama Digital, Analitik Bisnis, Payment Gateway Indonesia, Telemarketing Otomatis, Manajemen Pengadaan, Platform eCommerce",
				author: "Tim Omniflow.id",
				siteName: "Omniflow.id - Solusi ERP Terintegrasi",
				companyName: "Omniflow.id",
				locale: "id_ID",
				direction: "ltr",
			},
			zh: {
				title: "通过集成ERP解决方案转型您的业务",
				description:
					"Omniflow.id提供企业级业务管理工具，旨在简化运营、提高生产力，并加速整个组织的增长。",
				keywords:
					"ERP软件, 人力资源信息系统, 业务管理, 企业解决方案, Omniflow, 印度尼西亚, 业务管理系统, 人力资源, 会计软件, 客户关系管理系统, 数字化转型, 业务自动化, 进销存管理, 仓库软件, 收银系统, 销售终端, 薪资系统, 短链接生成器, 数字名片, 业务分析, 支付网关集成, 自动化电话营销, 采购管理, 电子商务平台",
				author: "Omniflow.id 团队",
				siteName: "Omniflow.id - 集成ERP解决方案",
				companyName: "Omniflow.id",
				locale: "zh_CN",
				direction: "ltr",
			},
		};

	const langContent =
		defaultContent[i18n.language as keyof typeof defaultContent] ||
		defaultContent.en;

	const pageTitle = title || langContent.title;
	const fullTitle = `${pageTitle} | ${langContent.siteName}`;
	const shortTitle = `${pageTitle} | ${langContent.companyName}`;
	const titleLimit = type === "article" ? 60 : 65;
	const finalTitle =
		[fullTitle, shortTitle].find(({ length }) => length <= titleLimit) ??
		pageTitle;
	const finalDescription = description || langContent.description;
	const finalKeywords = keywords
		? `${keywords}, ${langContent.keywords}`
		: langContent.keywords;
	const finalAuthor = author || langContent.author;

	// Resolve OG image based on current route
	const ogImage = resolveOGImage(baseUrl, i18n.language, image);

	const language = i18n.language;
	const suffix = baseUrl === "/" ? "" : baseUrl;

	// The CMS maps translations to different slugs, and `/tools` is Indonesian-only.
	const allowAlternates =
		!noindex && !baseUrl.startsWith("/blog/") && !baseUrl.startsWith("/tools");

	const metaByName: Record<string, string> = {
		description: finalDescription,
		keywords: finalKeywords,
		author: finalAuthor,
		robots: noindex ? "noindex, follow" : ROBOTS,
		language,
		"content-language": language,
		"revisit-after": "7 days",
		distribution: "global",
		rating: "general",
		...SITE_META,
		...GEO_META[language],
		"twitter:card": "summary_large_image",
		"twitter:title": finalTitle,
		"twitter:description": finalDescription,
		"twitter:image": ogImage,
		"twitter:image:alt": finalTitle,
	};

	const metaByProperty: Record<string, string> = {
		"og:title": finalTitle,
		"og:description": finalDescription,
		"og:image": ogImage,
		"og:image:width": OG_WIDTH,
		"og:image:height": OG_HEIGHT,
		"og:image:type": OG_TYPE,
		"og:image:alt": finalTitle,
		...(noindex ? {} : { "og:url": currentUrl }),
		"og:type": type,
		"og:site_name": langContent.siteName,
		"og:locale": langContent.locale,
	};
	if (type === "article") {
		if (publishedTime) metaByProperty["article:published_time"] = publishedTime;
		if (modifiedTime) metaByProperty["article:modified_time"] = modifiedTime;
		if (finalAuthor) metaByProperty["article:author"] = finalAuthor;
		if (section) metaByProperty["article:section"] = section;
	}

	const webPage = {
		"@context": "https://schema.org",
		"@type": "WebPage",
		url: currentUrl,
		inLanguage: language,
		name: finalTitle,
		description: finalDescription,
		isPartOf: {
			"@type": "WebSite",
			name: langContent.siteName,
			url: SITE_ORIGIN,
			inLanguage: ["en", "id", "zh"],
		},
		publisher: {
			"@type": "Organization",
			name: langContent.companyName,
			url: SITE_ORIGIN,
		},
	};

	const organization = {
		"@context": "https://schema.org",
		"@type": "Organization",
		"@id": `${SITE_ORIGIN}/#organization`,
		name: "Omniflow.id",
		alternateName: "Omniflow",
		url: `${SITE_ORIGIN}/`,
		logo: `${SITE_ORIGIN}/logo-blue.svg`,
		description: "Integrated ERP solutions for enterprise success",
		parentOrganization: { "@id": "https://algonetwork.id/#organization" },
		foundingDate: "2024-12-04",
		address: {
			"@type": "PostalAddress",
			streetAddress: "Jl. Letjen S. Parman No. 28",
			addressLocality: "Grogol Petamburan, Jakarta Barat",
			postalCode: "11470",
			addressCountry: "ID",
		},
		contactPoint: [
			{
				"@type": "ContactPoint",
				telephone: "+62 821 2560 9413",
				contactType: "customer service",
				email: "contact@omniflow.id",
				availableLanguage:
					language === "en"
						? "English"
						: language === "id"
							? "Indonesian"
							: "Chinese",
			},
		],
		sameAs: SOCIAL_LINKS,
	};

	// React moves title, meta and link into <head>, both in the build and when
	// the visitor changes page.
	return (
		<>
			<title>{finalTitle}</title>
			<MetaTags byName={metaByName} byProperty={metaByProperty} />
			{type === "article" &&
				tags.map((tag) => (
					<meta key={tag} property="article:tag" content={tag} />
				))}
			{/* dist/404.html answers for any address, so it has no address of its own. */}
			{!noindex && <link rel="canonical" href={currentUrl} />}
			{allowAlternates && (
				<>
					{Object.entries(OG_LOCALES)
						.filter(([lang]) => lang !== language)
						.map(([lang, locale]) => (
							<meta
								key={lang}
								property="og:locale:alternate"
								content={locale}
							/>
						))}
					<AlternateLinks suffix={suffix} />
				</>
			)}
			<JsonLd name="multilingual" json={JSON.stringify(webPage)} />
			<JsonLd name="organization" json={JSON.stringify(organization)} />
		</>
	);
}

function MetaTags({
	byName,
	byProperty,
}: {
	byName: Record<string, string>;
	byProperty: Record<string, string>;
}) {
	return (
		<>
			{Object.entries(byName).map(([name, content]) => (
				<meta key={name} name={name} content={content} />
			))}
			{Object.entries(byProperty).map(([property, content]) => (
				<meta key={property} property={property} content={content} />
			))}
		</>
	);
}

function AlternateLinks({ suffix }: { suffix: string }) {
	return ["en", "id", "zh", "x-default"].map((lang) => (
		<link
			key={lang}
			rel="alternate"
			hrefLang={lang}
			href={`${SITE_ORIGIN}/${lang === "x-default" ? "en" : lang}${suffix}`}
		/>
	));
}

/** Head of the shell page, replaced as soon as the real page renders. */
export function DefaultHead() {
	const title = "Omniflow.id - Integrated ERP Solutions for Enterprise Success";
	const shortTitle = "Omniflow.id - Integrated ERP Solutions";
	const description =
		"Transform your business with integrated ERP solutions. Comprehensive HRIS, accounting, CRM, and business management tools.";
	const image = `${OG_BASE}/banner_home-en.webp`;

	return (
		<>
			<title>{title}</title>
			<MetaTags
				byName={{
					description:
						"Transform your business with Omniflow.id's integrated ERP solutions. Comprehensive HRIS, accounting, CRM, and business management tools for enterprise success.",
					keywords:
						"ERP Software, HRIS, Business Management, Enterprise Solutions, Omniflow, Indonesia, Human Resources, Accounting Software, CRM System, Digital Transformation, Business Automation",
					author: "Omniflow.id Team",
					robots: ROBOTS,
					language: "en",
					"content-language": "en",
					"twitter:card": "summary_large_image",
					"twitter:title": shortTitle,
					"twitter:description": description,
					"twitter:image": image,
					"twitter:image:alt": shortTitle,
					...SITE_META,
				}}
				byProperty={{
					"og:title": title,
					"og:description": description,
					"og:image": image,
					"og:image:width": OG_WIDTH,
					"og:image:height": OG_HEIGHT,
					"og:image:type": OG_TYPE,
					"og:image:alt": title,
					"og:url": SITE_ORIGIN,
					"og:type": "website",
					"og:site_name": "Omniflow.id",
					"og:locale": "en_US",
				}}
			/>
			<link rel="canonical" href={SITE_ORIGIN} />
			<AlternateLinks suffix="" />
		</>
	);
}

// Same on every page, in <head> (see root.tsx).
export const organizationJsonLd = JSON.stringify({
	"@context": "https://schema.org",
	"@type": "Organization",
	"@id": "https://omniflow.id/#organization",
	parentOrganization: { "@id": "https://algonetwork.id/#organization" },
	name: "Omniflow.id",
	alternateName: "Omniflow",
	url: "https://omniflow.id/",
	logo: "https://omniflow.id/logo-blue.svg",
	description: "Integrated ERP solutions for enterprise success",
	foundingDate: "2024-12-04",
	address: {
		"@type": "PostalAddress",
		streetAddress: "Jl. Sudirman No. 123",
		addressLocality: "Jakarta Pusat",
		postalCode: "10220",
		addressCountry: "ID",
	},
	contactPoint: {
		"@type": "ContactPoint",
		telephone: "+62-821-2560-9413",
		contactType: "customer service",
		email: "contact@omniflow.id",
		availableLanguage: ["English", "Indonesian", "Chinese"],
	},
	sameAs: SOCIAL_LINKS,
});
