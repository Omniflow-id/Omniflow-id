import { publishedBlogs, readPublishedPost } from "../src/lib/blog.ts";
import type { BlogSnapshot, BlogSnapshots } from "../src/lib/blogSnapshot.ts";
import type { WebsiteLocale } from "../src/lib/website.ts";
import type { BlogPost } from "../src/types/blog.ts";

const CONCURRENCY = 6;

async function readLocale(locale: WebsiteLocale): Promise<BlogSnapshot> {
	let listed: BlogPost[];
	try {
		listed = [...(await publishedBlogs(locale)).values()];
	} catch (error) {
		console.warn(`[CMS] /${locale}/blog ${(error as Error).message}`);
		return { list: null, posts: new Map() };
	}
	if (!listed.length) console.warn(`[CMS] /${locale}/blog has no articles`);

	const posts = new Map<string, BlogPost | null>();
	const queue = [...listed];
	await Promise.all(
		Array.from({ length: CONCURRENCY }, async () => {
			for (let item = queue.shift(); item; item = queue.shift()) {
				const route = `/${locale}/blog/${item.slug}`;
				try {
					const post = await readPublishedPost(locale, item.slug);
					if (post) posts.set(item.slug, post);
					else console.warn(`[CMS] Excluding unavailable article ${route}`);
				} catch (error) {
					posts.set(item.slug, null);
					console.warn(`[CMS] ${route} ${(error as Error).message}`);
				}
			}
		})
	);

	// A stale list can still advertise an unpublished or missing article. Only
	// show the ones that were confirmed.
	return { list: listed.filter(({ slug }) => posts.get(slug)), posts };
}

export async function readBlogSnapshots(): Promise<BlogSnapshots> {
	const [en, id, zh] = await Promise.all([
		readLocale("en"),
		readLocale("id"),
		readLocale("zh"),
	]);
	return { en, id, zh };
}
