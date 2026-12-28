import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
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

test("Hero modul memakai kedua ukuran ilustrasi yang sesuai di setiap bahasa", () => {
	const dist = path.join(import.meta.dirname, "..", "dist");
	for (const slug of routes.MODULE_SLUGS) {
		const small = `/modules/${slug}-768.avif`;
		const large = `/modules/${slug}-1344.avif`;
		for (const image of [small, large]) {
			assert.ok(existsSync(path.join(dist, image)), image);
		}
		for (const locale of routes.LOCALES) {
			const route = `/${locale}/modules/${slug}`;
			const hero = pageContent(route).match(/<header\b[\s\S]*?<\/header>/)?.[0];
			assert.ok(hero?.includes(`src="${large}"`), route);
			assert.ok(hero.includes(`${small} 768w, ${large} 1344w`), route);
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

test("Pilihan bahasa berupa tautan ke halaman yang ada", () => {
	const dist = path.join(import.meta.dirname, "..", "dist");
	const shared = (page) =>
		/^\/(?:tools|perbandingan|404)/.test(page) ? "" : page.replace(/^(\/blog)\/.+/, "$1");
	const files = readdirSync(dist, { recursive: true })
		.map((file) => String(file).split(path.sep).join("/"))
		.filter((file) => /^(?:en|id|zh)\/(?:.+\/)?index\.html$/.test(file));
	assert.ok(files.length > 0);
	for (const file of [...files, "404.html"]) {
		const [, current, page] = file.match(/^(en|id|zh)(.*)\/index\.html$/) ?? [
			"",
			"en",
			"/404",
		];
		const html = readFileSync(path.join(dist, file), "utf8");
		if (!html.includes('id="site-languages"')) {
			assert.match(html, /http-equiv="refresh"/i, file);
			continue;
		}
		const menu = html.match(/<ul id="site-languages"[\s\S]*?<\/ul>/)[0];
		const links = [...menu.matchAll(/<a href="([^"]+)" hrefLang="(\w+)"/gi)];
		assert.deepEqual(
			links.map(([, href, lang]) => [lang, href]),
			routes.LOCALES.filter((lang) => lang !== current).map((lang) => [
				lang,
				`/${lang}${shared(page)}`,
			]),
			file
		);
		for (const [, href] of links)
			assert.ok(existsSync(path.join(dist, href, "index.html")), href);
	}
});
