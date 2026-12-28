import fs from "node:fs";
import path from "node:path";
import { translationSlug } from "../src/lib/blog.ts";
import type { BlogSnapshots } from "../src/lib/blogSnapshot.ts";
import { blogDate, type WebsiteLocale } from "../src/lib/website.ts";
import sitemaps from "./generate_sitemaps.cjs";
import routes from "./routes.cjs";
import { EMPTY_BLOG_PATH, NOT_FOUND_PATH } from "./site-files.ts";

const ROOT = process.cwd();
const CLIENT = path.join(ROOT, "build/client");
const DIST = path.join(ROOT, "dist");
const LOCALES: WebsiteLocale[] = ["en", "id", "zh"];

interface Article {
	route: string;
	modified?: string;
	mapped: string[];
}

/** Turns the framework output into the file layout vercel.json expects. */
export async function finishBuild(snapshots: BlogSnapshots) {
	fs.rmSync(DIST, { recursive: true, force: true });
	fs.cpSync(CLIENT, DIST, { recursive: true });
	fs.rmSync(path.join(DIST, ".vite"), { recursive: true, force: true });

	// Vercel serves dist/404.html, with a 404 status, for any path it has no
	// file for.
	const notFound = path.join(DIST, NOT_FOUND_PATH);
	fs.renameSync(path.join(notFound, "index.html"), path.join(DIST, "404.html"));
	for (const file of [
		NOT_FOUND_PATH,
		EMPTY_BLOG_PATH,
		`${EMPTY_BLOG_PATH}.data`,
	]) {
		fs.rmSync(path.join(DIST, file), { recursive: true, force: true });
	}

	// The shell finds the visitor's language and then renders the page.
	const shell = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
	const writeShell = (file: string) => {
		const target = path.join(DIST, file);
		fs.mkdirSync(path.dirname(target), { recursive: true });
		fs.writeFileSync(target, shell);
	};
	for (const slug of routes.MODULE_SLUGS) {
		writeShell(`modules/${slug}/index.html`);
	}
	for (const [slug, post] of snapshots.en.posts) {
		if (post) writeShell(`blog/${slug}/index.html`);
	}
	// Vercel checks real pages before rewrites. Only emit the wildcard
	// destination when the locale list could not be loaded. Otherwise an
	// unknown slug gets the site's 404.html and an actual HTTP 404.
	for (const lang of LOCALES) {
		if (!snapshots[lang].list) {
			writeShell(`${lang}/blog-fallback.html`);
			console.warn(`[CMS] Enabled browser fallback for /${lang}/blog`);
		}
	}

	assertShareImagesExist();
	const articles = await readArticles(snapshots);
	writeSitemaps(articles);
	console.log(`[CMS] Added ${articles.length} articles to locale sitemaps`);
}

// A new page or wage region without its banner would otherwise share a 404 image.
function assertShareImagesExist() {
	const missing = new Set<string>();
	for (const file of fs.globSync("**/*.html", { cwd: DIST })) {
		const html = fs.readFileSync(path.join(DIST, file), "utf8");
		for (const [, image] of html.matchAll(
			/"https:\/\/omniflow\.id(\/(?:og\/|assets\/photo-)[^"]+)"/g
		)) {
			if (!fs.existsSync(path.join(DIST, image))) missing.add(image);
		}
	}
	if (missing.size > 0) {
		throw new Error(`Missing share images: ${[...missing].join(", ")}`);
	}
}

async function readArticles(snapshots: BlogSnapshots) {
	return Promise.all(
		LOCALES.flatMap((lang) =>
			[...snapshots[lang].posts].flatMap(([slug, post]) =>
				post ? [readArticle(lang, slug, post)] : []
			)
		)
	);
}

// Sitemap annotations are optional: a missing translation is not an error.
async function readArticle(
	lang: WebsiteLocale,
	slug: string,
	post: { updated_at: string; published_at: string | null; created_at: string }
): Promise<Article> {
	const mapped = await Promise.all(
		LOCALES.filter((other) => other !== lang).map(async (other) => {
			try {
				const target = await translationSlug(lang, slug, other);
				return target ? [`/${other}/blog/${target}`] : [];
			} catch {
				console.warn(
					`[CMS] Skipping unavailable translation ${lang}/${slug} to ${other}`
				);
				return [];
			}
		})
	);
	return {
		route: `/${lang}/blog/${slug}`,
		modified:
			blogDate(post.updated_at) ||
			blogDate(post.published_at) ||
			blogDate(post.created_at),
		mapped: mapped.flat(),
	};
}

function writeSitemaps(articles: Article[]) {
	const translations = new Map(
		articles.map(({ route, mapped }) => [route, mapped])
	);
	for (const lang of LOCALES) {
		const entries = articles
			.filter(({ route }) => route.startsWith(`/${lang}/blog/`))
			.sort((a, b) => a.route.localeCompare(b.route))
			.map(({ route, modified, mapped }) => {
				const date = modified ? `<lastmod>${modified}</lastmod>` : "";
				// Only keep pairs that point to each other.
				const verified = mapped.filter((target) =>
					translations.get(target)?.includes(route)
				);
				const alternates = (verified.length ? [route, ...verified] : [])
					.flatMap((target) => {
						const locale = target.split("/")[1];
						const href = `https://omniflow.id${encodeURI(target)}`;
						const codes = locale === "en" ? ["en", "x-default"] : [locale];
						return codes.map(
							(code) =>
								`<xhtml:link rel="alternate" hreflang="${code}" href="${href}"/>`
						);
					})
					.join("");
				return `  <url><loc>https://omniflow.id${encodeURI(route)}</loc>${date}${alternates}</url>`;
			});
		// Start from static routes on every run, even when the CMS is unavailable.
		// Reusing the last snapshot would duplicate or retain stale article URLs.
		const base: string = sitemaps.buildLocaleSitemap(lang);
		const sitemap = entries.length
			? base.replace("</urlset>", `${entries.join("\n")}\n</urlset>`)
			: base;
		const file = `sitemap-${lang}.xml`;
		fs.writeFileSync(path.join(DIST, file), sitemap);
		fs.writeFileSync(path.join(ROOT, "public", file), sitemap);
	}
}
