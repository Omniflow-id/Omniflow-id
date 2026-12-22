import type { BlogPost, BlogSummary } from "../types/blog";
import {
	fetchWebsiteBlogDetail,
	fetchWebsiteBlogs,
	getApiBaseUrl,
	isPublicBlog,
	type WebsiteLocale,
} from "./website";

// The public list is authoritative for this locale, even if a detail
// endpoint would otherwise return a translation or a fallback article.
export async function publishedBlogs(locale: WebsiteLocale) {
	const posts = new Map<string, BlogPost>();
	const seenPages = new Set<string>();
	for (let page = 1; ; page++) {
		const response = await fetchWebsiteBlogs(locale, page);
		const data = response?.data;
		if (!response?.success || !Array.isArray(data?.blogs)) {
			throw new Error("Invalid blog list");
		}
		for (const post of data.blogs) {
			if (isPublicBlog(post, locale)) posts.set(post.slug, post);
		}

		const { totalPages, hasNext } = data.pagination ?? {};
		if (Number.isInteger(totalPages)) {
			if (page >= totalPages) break;
		} else {
			const slugs = JSON.stringify(data.blogs.map((post) => post.slug));
			if (!hasNext || seenPages.has(slugs) || !data.blogs.length) break;
			seenPages.add(slugs);
		}
	}
	return posts;
}

export async function publishedBlog(locale: WebsiteLocale, slug: string) {
	if (!(await publishedBlogs(locale)).has(slug)) return null;
	return readPublishedPost(locale, slug);
}

/** For a slug that is already known to be in the public list. */
export async function readPublishedPost(locale: WebsiteLocale, slug: string) {
	const response = await fetchWebsiteBlogDetail(locale, slug);
	const post = response?.success && response.data?.blog;
	if (
		!post ||
		!isPublicBlog(post, locale) ||
		post.slug !== slug ||
		!post.title?.trim() ||
		!post.content?.trim()
	) {
		return null;
	}
	return post;
}

export async function translationSlug(
	from: WebsiteLocale,
	slug: string,
	to: WebsiteLocale
): Promise<string | null> {
	const url = `${getApiBaseUrl()}/api/blogs/slug-mapping/${from}/${encodeURIComponent(slug)}/${to}`;
	const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
	if (!response.ok) return null;
	const mapping = await response.json();
	const target = mapping?.data?.targetSlug;
	return mapping?.success && mapping.data?.available && target ? target : null;
}

export async function translatedSlug(
	from: WebsiteLocale,
	slug: string,
	to: WebsiteLocale
) {
	const target = await translationSlug(from, slug, to);
	if (!target) return null;
	return (await publishedBlogs(to)).has(target) ? target : null;
}

function getExcerpt(content: string, maxLength = 120) {
	const plainText = content
		.replace(/#{1,6}\s+/g, "")
		.replace(/\*\*(.*?)\*\*/g, "$1")
		.replace(/\*(.*?)\*/g, "$1")
		.replace(/\[(.*?)\]\(.*?\)/g, "$1")
		.replace(/\n/g, " ")
		.trim();

	return plainText.length > maxLength
		? `${plainText.substring(0, maxLength)}...`
		: plainText;
}

export function summarize(post: BlogPost): BlogSummary {
	const content = post.content || "";
	return {
		id: post.id,
		slug: post.slug,
		title: post.title,
		meta_description: post.meta_description,
		meta_keywords: post.meta_keywords,
		banner_url: post.banner_url,
		created_at: post.created_at,
		published_at: post.published_at,
		excerpt: getExcerpt(content),
		reading_minutes: Math.ceil(content.split(" ").length / 200),
	};
}
