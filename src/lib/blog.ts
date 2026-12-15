import type { BlogPost } from "../types/blog";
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

export async function translatedSlug(
	from: WebsiteLocale,
	slug: string,
	to: WebsiteLocale
) {
	const url = `${getApiBaseUrl()}/api/blogs/slug-mapping/${from}/${encodeURIComponent(slug)}/${to}`;
	const response = await fetch(url);
	if (!response.ok) return null;
	const mapping = await response.json();
	const target = mapping?.data?.targetSlug;
	if (!mapping?.success || !mapping.data?.available || !target) return null;
	return (await publishedBlogs(to)).has(target) ? target : null;
}
