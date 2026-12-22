import type { BlogPost } from "../types/blog";
import type { WebsiteLocale } from "./website";

/** CMS articles read once per build, shared by the pages and the sitemaps. */
export interface BlogSnapshot {
	/** Public articles, or null when the CMS list could not be read. */
	list: BlogPost[] | null;
	/** Complete articles by slug; null when the CMS did not answer. */
	posts: Map<string, BlogPost | null>;
}

export type BlogSnapshots = Record<WebsiteLocale, BlogSnapshot>;

// The build loads react-router.config.ts more than once and the pages as a
// separate bundle, all in one process. A module variable would not be shared.
const store = globalThis as typeof globalThis & {
	__omniflowBlogSnapshots?: BlogSnapshots;
};

export function setBlogSnapshots(snapshots: BlogSnapshots) {
	store.__omniflowBlogSnapshots = snapshots;
}

export function getBlogSnapshots() {
	return store.__omniflowBlogSnapshots;
}

/** Undefined during development, where pages read the CMS directly. */
export function getBlogSnapshot(locale: WebsiteLocale) {
	return store.__omniflowBlogSnapshots?.[locale];
}
