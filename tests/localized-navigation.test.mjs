import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import routes from "../scripts/routes.cjs";
import translations from "../src/i18n/locales/id.json" with { type: "json" };

function pageContent(route) {
	const file = path.join(
		import.meta.dirname,
		"..",
		"dist",
		route,
		"index.html"
	);
	const html = readFileSync(file, "utf8");
	const content = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
	assert.ok(content, `Konten utama tidak ditemukan di ${route}`);
	return content.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
}

test("Tautan modul dari katalog sampai ke fitur dan kontak dalam bahasa yang dipilih", () => {
	for (const locale of routes.LOCALES) {
		const catalog = pageContent(`${locale}/modules`);
		for (const slug of routes.MODULE_SLUGS) {
			const route = `/${locale}/modules/${slug}`;
			assert.ok(catalog.includes(`href="${route}"`), route);
			const content = pageContent(route);
			assert.ok(content.includes(`href="/${locale}/contact"`), route);
			assert.doesNotMatch(
				content,
				new RegExp(`href="/(?!${locale}/)[a-z]+/contact"`),
				route
			);
			const anchors = [...content.matchAll(/<a\b[^>]*href="#([^"]+)"/g)];
			assert.ok(anchors.length > 0, route);
			for (const [, anchor] of anchors) {
				assert.ok(content.includes(`id="${anchor}"`), `${route}#${anchor}`);
			}
		}
	}
});

test("Katalog, blog, dan halaman modul tidak menampilkan kunci terjemahan yang hilang", () => {
	const pages = [
		"",
		"blog",
		"modules",
		"integrations",
		"industries",
		...routes.MODULE_SLUGS.map((slug) => `modules/${slug}`),
	];
	for (const locale of routes.LOCALES) {
		for (const page of pages) {
			const route = `/${locale}/${page}`;
			const content = pageContent(route);
			const labels = content.matchAll(
				/(?:>|(?:alt|aria-label|title|placeholder)=")([a-z][\w-]*(?:\.[a-zA-Z][\w-]*)+)(?:<|")/g
			);
			const keys = Array.from(labels, ([, label]) => label).filter((label) =>
				Object.hasOwn(translations, label.split(".")[0])
			);
			assert.deepEqual(keys, [], route);
			assert.doesNotMatch(content, /\{\{[\w.]+\}\}/, route);
		}
	}
});
