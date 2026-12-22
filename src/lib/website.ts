import type { BlogDetailResponse, BlogPost, BlogResponse } from "../types/blog";

export type WebsiteLocale = "en" | "id" | "zh";

const DEFAULT_API_BASE_URL = "https://api.omniflow.id";

export function getApiBaseUrl() {
	const configured = import.meta.env.VITE_API_BASE_URL?.trim();
	return (configured || DEFAULT_API_BASE_URL).replace(/\/$/, "");
}

function normalizeApiBaseUrl() {
	return getApiBaseUrl();
}

function getQueryParams(search: string) {
	const params = new URLSearchParams(search);
	return {
		utmSource: params.get("utm_source") || undefined,
		utmMedium: params.get("utm_medium") || undefined,
		utmCampaign: params.get("utm_campaign") || undefined,
	};
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
	if (!response.ok) {
		throw new Error(`HTTP error! status: ${response.status}`);
	}

	return response.json() as Promise<T>;
}

function buildApiUrl(
	path: string,
	query?: Record<string, string | number | undefined>
) {
	const url = new URL(`${normalizeApiBaseUrl()}${path}`);

	if (query) {
		for (const [key, value] of Object.entries(query)) {
			if (value !== undefined && value !== null && value !== "") {
				url.searchParams.set(key, String(value));
			}
		}
	}

	return url.toString();
}

export function getCurrentLocaleFromPath(pathname: string): WebsiteLocale {
	const match = pathname.match(/^\/(en|id|zh)(?:\/|$)/);
	return (match?.[1] as WebsiteLocale | undefined) || "en";
}

export function getLangPrefix(locale: WebsiteLocale) {
	return `/${locale}`;
}

// Accept a single published CMS path segment, never another locale's fallback.
export function isPublicBlog(blog: BlogPost, locale: WebsiteLocale): boolean {
	return (
		(!blog.locale || blog.locale === locale) &&
		(!blog.status || blog.status === "published") &&
		typeof blog.slug === "string" &&
		/^[\p{L}\p{N}_-]+$/u.test(blog.slug)
	);
}

// The CMS supplies local dates without a time zone. Keep the calendar date
// for JSON-LD and lastmod instead of guessing an offset or parsing US dates.
export function blogDate(value: string | null) {
	const local = value?.trim().match(
		/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:,\s*\d{1,2}[.:]\d{2})?$/
	);
	const iso = local
		? `${local[3]}-${local[2].padStart(2, "0")}-${local[1].padStart(2, "0")}`
		: value?.slice(0, 10);
	if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return undefined;
	const date = new Date(iso);
	return Number.isFinite(date.getTime()) && date.toISOString().startsWith(iso)
		? iso
		: undefined;
}

export async function fetchWebsiteBlogs(
	locale: WebsiteLocale,
	page = 1,
	limit = 9
) {
	const response = await fetch(
		buildApiUrl("/api/blogs", {
			locale,
			page,
			limit,
		}),
		{
			method: "GET",
			signal: AbortSignal.timeout(15000),
			headers: {
				Accept: "application/json",
			},
		}
	);

	return parseJsonResponse<BlogResponse>(response);
}

export async function fetchWebsiteBlogDetail(
	locale: WebsiteLocale,
	slug: string
) {
	const response = await fetch(
		buildApiUrl(`/api/blogs/${encodeURIComponent(slug)}`, {
			locale,
		}),
		{
			method: "GET",
			signal: AbortSignal.timeout(15000),
			headers: {
				Accept: "application/json",
			},
		}
	);

	if (response.status === 404) return null;
	return parseJsonResponse<BlogDetailResponse>(response);
}

export interface ContactLeadRequest {
	website?: string;
	name: string;
	email: string;
	company?: string;
	phone?: string;
	jobTitle?: string;
	companySize?: string;
	subjectKey?: string;
	subjectLabel?: string;
	message: string;
	locale: WebsiteLocale;
	sourcePage: string;
	sourceType: string;
}

export async function submitContactLead(payload: ContactLeadRequest) {
	const pageUrl = typeof window !== "undefined" ? window.location.search : "";
	const query = getQueryParams(pageUrl);

	const response = await fetch(buildApiUrl("/api/contact-leads"), {
		method: "POST",
		signal: AbortSignal.timeout(15000),
		headers: {
			Accept: "application/json",
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			...payload,
			website: payload.website ?? "",
			referrer:
				typeof document !== "undefined"
					? document.referrer || undefined
					: undefined,
			...query,
		}),
	});

	return parseJsonResponse<{ success: boolean }>(response);
}

export interface CTAEventRequest {
	ctaKey: string;
	locale: WebsiteLocale;
	moduleKey?: string;
	pagePath?: string;
}

export async function trackCTAEvent(_payload: CTAEventRequest): Promise<void> {
	// CTA events are not collected. Keep existing callers without storing a session ID.
}
