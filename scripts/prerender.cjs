const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const puppeteer = require("puppeteer-core");
const chromium = require("@sparticuz/chromium");
const { getPrerenderPaths, LOCALES, MODULE_SLUGS } = require("./routes.cjs");
const { buildLocaleSitemap } = require("./generate_sitemaps.cjs");

// Matches no route, so the app renders NotFoundPage; its HTML becomes dist/404.html.
const NOT_FOUND_PATH = "/en/__not-found__";

const DIST = path.join(__dirname, "..", "dist");
const PORT = Number(process.env.PRERENDER_PORT) || 45678;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const CONCURRENCY = Number(process.env.PRERENDER_CONCURRENCY) || 4;

const MIME = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".mjs": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp",
	".gif": "image/gif",
	".ico": "image/x-icon",
	".woff": "font/woff",
	".woff2": "font/woff2",
	".ttf": "font/ttf",
	".txt": "text/plain; charset=utf-8",
	".xml": "application/xml; charset=utf-8",
};

// Serve built assets from dist/, with SPA fallback to the original index.html.
function createServer(indexHtml) {
	return http.createServer((req, res) => {
		try {
			const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
			const filePath = path.join(DIST, urlPath);

			if (
				filePath.startsWith(DIST) &&
				urlPath !== "/" &&
				fs.existsSync(filePath) &&
				fs.statSync(filePath).isFile()
			) {
				const ext = path.extname(filePath).toLowerCase();
				res.writeHead(200, {
					"Content-Type": MIME[ext] || "application/octet-stream",
				});
				fs.createReadStream(filePath).pipe(res);
				return;
			}

			// SPA fallback — always the pristine shell so the router renders the route.
			res.writeHead(200, { "Content-Type": MIME[".html"] });
			res.end(indexHtml);
		} catch (error) {
			res.writeHead(500, { "Content-Type": "text/plain" });
			res.end(`Prerender server error: ${error.message}`);
		}
	});
}

function writeHtml(routePath, html) {
	// Vercel serves dist/404.html, with a 404 status, for any path it has no file for.
	if (routePath === NOT_FOUND_PATH) {
		fs.writeFileSync(path.join(DIST, "404.html"), html, "utf8");
		return;
	}
	const outDir = path.join(DIST, routePath);
	fs.mkdirSync(outDir, { recursive: true });
	fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
}

// Reuse the exact same public list pages for detail validation during this
// build. A retry after a stale detail filters a fresh copy, never the cache.
const blogLists = new Map();

// Only relay the app's public CMS reads. The URL comes from the built client,
// including its VITE_API_BASE_URL. No cookies or private headers are forwarded.
async function readBlog(request, routePath, published) {
	let status = 503;
	let body = "{}";
	let reason;
	try {
		const url = request.url();
		const isList = new URL(url).pathname.endsWith("/api/blogs");
		if (blogLists.has(url)) {
			status = 200;
			body = blogLists.get(url);
		} else {
			const response = await fetch(url, {
				headers: { Accept: "application/json" },
				signal: AbortSignal.timeout(8000),
				redirect: "error",
			});
			status = response.status;
			if (response.ok) {
				const payload = await response.json();
				if (payload?.success && payload.data) {
					body = JSON.stringify(payload);
					if (isList) blogLists.set(url, body);
				} else {
					status = 502;
				}
			}
		}
		if (published && isList && status === 200) {
			const payload = JSON.parse(body);
			payload.data.blogs = payload.data.blogs.filter((post) =>
				published.has(`${routePath}/${post.slug}`)
			);
			body = JSON.stringify(payload);
		}
	} catch {
		reason = "unreachable or invalid response";
		status = 503;
	}
	if (status >= 400) {
		console.warn(
			`[CMS] ${routePath} ${reason || `HTTP ${status}`}`
		);
	}
	if (reason) return request.abort();
	return request.respond({
		status,
		headers: { "Access-Control-Allow-Origin": "*" },
		contentType: "application/json",
		body,
	});
}

// Ask the same public CMS for translations. Sitemap annotations are optional:
// only keep reciprocal pairs whose two detail pages rendered successfully.
async function mappedRoutes(lang, slug) {
	const list = blogLists.keys().next().value;
	if (!list) return [];
	const targets = LOCALES.filter((other) => other !== lang);
	return Promise.all(
		targets.map(async (other) => {
			try {
				const url = new URL(list);
				url.search = "";
				url.pathname += `/slug-mapping/${lang}/${encodeURIComponent(slug)}/${other}`;
				const response = await fetch(url, {
					signal: AbortSignal.timeout(3000),
					redirect: "error",
				});
				if (!response.ok) return null;
				const mapping = await response.json();
				if (mapping?.success && mapping.data?.available) {
					return `/${other}/blog/${mapping.data.targetSlug}`;
				}
			} catch {
				console.warn(`[CMS] Skipping unavailable translation ${lang}/${slug} to ${other}`);
			}
			return null;
		})
	);
}

function addBlogSitemapEntries(posts) {
	const translations = new Map(posts.map(({ route, mapped }) => [route, mapped]));
	for (const lang of LOCALES) {
		const entries = posts
			.filter(({ route }) => route.startsWith(`/${lang}/blog/`))
			.sort((a, b) => a.route.localeCompare(b.route))
			.map(({ route, modified, mapped }) => {
				const date = modified ? `<lastmod>${modified}</lastmod>` : "";
				const verified = mapped.filter((target) =>
					translations.get(target)?.includes(route)
				);
				const alternates = [];
				if (verified.length) {
					for (const target of [route, ...verified]) {
						const locale = target.split("/")[1];
						const href = `https://omniflow.id${encodeURI(target)}`;
						for (const code of locale === "en" ? ["en", "x-default"] : [locale]) {
							alternates.push(`<xhtml:link rel="alternate" hreflang="${code}" href="${href}"/>`);
						}
					}
				}
				return `  <url><loc>https://omniflow.id${encodeURI(route)}</loc>${date}${alternates.join("")}</url>`;
			});
		// Start from static routes on every run, even when the CMS is unavailable.
		// Reusing the last snapshot would duplicate or retain stale article URLs.
		const file = `sitemap-${lang}.xml`;
		const base = buildLocaleSitemap(lang);
		const sitemap = entries.length
			? base.replace("</urlset>", `${entries.join("\n")}\n</urlset>`)
			: base;
		fs.writeFileSync(path.join(DIST, file), sitemap);
		fs.writeFileSync(path.join(__dirname, "../public", file), sitemap);
	}
}

async function renderRoute(
	browser,
	routePath,
	{ queue, posts, retry, fallback, published }
) {
	const blog = routePath.match(/^\/(en|id|zh)\/blog(?:\/([^/]+))?$/);
	const page = await browser.newPage();
	try {
		await page.setViewport({ width: 1280, height: 800 });
		// Skip external/analytics requests to keep rendering deterministic and fast.
		await page.setRequestInterception(true);
		page.on("request", async (request) => {
			const url = new URL(request.url());
			try {
				if (url.origin === ORIGIN || url.protocol === "data:") {
					await request.continue();
				} else if (
					blog &&
					request.method() === "GET" &&
					request.resourceType() === "fetch" &&
					url.searchParams.get("locale") === blog[1] &&
					(url.pathname.endsWith("/api/blogs") ||
						(blog[2] &&
							url.pathname.endsWith(`/api/blogs/${encodeURIComponent(blog[2])}`)))
				) {
					await readBlog(request, routePath, published);
				} else {
					await request.abort();
				}
			} catch {
				// The tab may already have closed after a navigation timeout.
				if (!page.isClosed()) await request.abort().catch(() => {});
			}
		});

		await page.goto(`${ORIGIN}${routePath}`, {
			waitUntil: "networkidle0",
			timeout: 45000,
		});
		await page.waitForSelector("main > :not([aria-busy])", { timeout: 45000 });
		if (await page.$("main [data-page-error]")) {
			throw new Error("page crashed while rendering");
		}

		if (blog && !blog[2] && queue && !published) {
			if (await page.$("main [data-blog-index]")) fallback.delete(routePath);
			// BlogCard only links to published, single-segment slugs for this locale.
			const slugs = await page.$$eval(
				"main a[data-blog-post]",
				(links, prefix) =>
					links
						.map((link) => link.getAttribute("href"))
						.filter((href) => href.startsWith(prefix))
						.map((href) => href.slice(prefix.length)),
				`${routePath}/`
			);
			for (const slug of new Set(slugs)) {
				if (/^[\p{L}\p{N}_-]+$/u.test(slug)) queue.push(`${routePath}/${slug}`);
			}
			if (!slugs.length)
				console.warn(`[CMS] ${routePath} has no article links`);
		}

		let article;
		if (blog?.[2]) {
			article = await page.evaluate(() => {
				const data = Array.from(
					document.querySelectorAll('script[type="application/ld+json"]')
				)
					.map((script) => JSON.parse(script.textContent))
					.find((item) => item["@type"] === "BlogPosting");
				if (
					!data ||
					!document.querySelector("main article")?.textContent.trim() ||
					data.headline !==
						document.querySelector("main h1")?.textContent.trim() ||
					data.mainEntityOfPage["@id"] !==
						document.querySelector('link[rel="canonical"]')?.href
				) {
					return null;
				}
				return { modified: data.dateModified };
			});
			if (!article) {
				if (await page.$("main [data-blog-unavailable]")) fallback.add(routePath);
				console.warn(`[CMS] Excluding unavailable article ${routePath}`);
				retry.add(`/${blog[1]}/blog`);
				return false;
			}
		}

		const html = await page.content();
		writeHtml(routePath, html);
		if (article) {
			const mapped = await mappedRoutes(blog[1], blog[2]);
			posts.push({ route: routePath, modified: article.modified, mapped });
		}
		return true;
	} finally {
		await page.close();
	}
}

async function main() {
	if (!fs.existsSync(path.join(DIST, "index.html"))) {
		console.error(
			"dist/index.html not found. Run `vite build` before prerendering."
		);
		process.exit(1);
	}

	const indexHtml = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
	// Keep browser-language detection for legacy module URLs, but only for known slugs.
	for (const slug of MODULE_SLUGS) {
		writeHtml(`/modules/${slug}`, indexHtml);
	}
	let routes = [...getPrerenderPaths(), NOT_FOUND_PATH];
	const limit = Number(process.env.PRERENDER_LIMIT) || 0;
	if (limit > 0) {
		routes = routes.slice(0, limit);
	}
	const server = createServer(indexHtml);
	await new Promise((resolve) => server.listen(PORT, "127.0.0.1", resolve));
	console.log(`Prerendering ${routes.length} routes from ${ORIGIN}`);

	const browser = await puppeteer.launch({
		args: chromium.default.args,
		executablePath: await chromium.default.executablePath(),
		headless: true,
	});

	let ok = 0;
	let failed = 0;
	const queue = [...routes];
	const posts = [];
	const retry = new Set();
	const fallback = new Set(LOCALES.map((lang) => `/${lang}/blog`));
	const state = { queue: limit ? null : queue, posts, retry, fallback };

	async function worker() {
		while (queue.length > 0) {
			const routePath = queue.shift();
			try {
				if (!(await renderRoute(browser, routePath, state))) continue;
				ok += 1;
				console.log(`  ✓ ${routePath}`);
			} catch (error) {
				const blog = routePath.match(/^(\/(en|id|zh)\/blog)(?:\/[^/]+)?$/);
				if (blog) {
					console.warn(`[CMS] Cannot render ${routePath}, falling back to CSR`);
					fallback.add(routePath);
					if (routePath !== blog[1]) retry.add(blog[1]);
					continue;
				}
				failed += 1;
				console.error(`  ✗ ${routePath} — ${error.message}`);
			}
		}
	}

	try {
		await Promise.all(
			Array.from({ length: Math.min(CONCURRENCY, routes.length) }, worker)
		);
		// A stale listing can still advertise an unpublished or missing detail.
		// Only repeat affected indexes, filtering their cards to confirmed pages.
		const published = new Set(posts.map(({ route }) => route));
		for (const route of retry) {
			try {
				await renderRoute(browser, route, { published });
			} catch {
				console.warn(`[CMS] Cannot refresh ${route}, falling back to CSR`);
				writeHtml(route, indexHtml);
			}
		}
	} finally {
		await browser.close();
		server.close();
	}

	// Vercel checks real pages before rewrites. Only emit the wildcard
	// destination when the locale list could not be loaded. Otherwise an
	// unknown slug gets the site's 404.html and an actual HTTP 404.
	for (const route of fallback) {
		writeHtml(route, indexHtml);
		if (/^\/(en|id|zh)\/blog$/.test(route)) {
			fs.writeFileSync(path.join(DIST, `${route}-fallback.html`), indexHtml);
			console.warn(`[CMS] Enabled CSR fallback for ${route}`);
		}
	}
	for (const { route } of posts) {
		if (route.startsWith("/en/blog/")) writeHtml(route.slice(3), indexHtml);
	}

	addBlogSitemapEntries(posts);
	console.log(`[CMS] Added ${posts.length} articles to locale sitemaps`);
	console.log(`Done. ${ok} prerendered, ${failed} failed.`);
	if (failed > 0) {
		process.exit(1);
	}
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
