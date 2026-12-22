import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

interface Messages {
	[key: string]: unknown;
}

const isGroup = (value: unknown): value is Messages =>
	typeof value === "object" && value !== null && !Array.isArray(value);

/** Fills keys that are not translated yet with the English text. */
function withFallback(messages: Messages, english: Messages): Messages {
	const result = { ...messages };
	for (const [key, text] of Object.entries(english)) {
		const own = result[key];
		if (own === undefined) result[key] = text;
		else if (isGroup(own) && isGroup(text)) {
			result[key] = withFallback(own, text);
		}
	}
	return result;
}

// Use the existing translation files as the single source. Serve only the
// shared UI and home copy on first visit, with content hashes for caching.
function localeAssets(): Plugin {
	const shared = new Set([
		"common",
		"navigation",
		"hero",
		"modules",
		"modulesPage",
		"advantages",
		"faq",
		"contact",
		"footer",
	]);

	return {
		name: "locale-assets",
		apply: "build",
		load(id) {
			if (!id.endsWith("/src/i18n/assets.ts")) return;
			const read = (lang: string): Messages =>
				JSON.parse(
					readFileSync(
						new URL(`./src/i18n/locales/${lang}.json`, import.meta.url),
						"utf8"
					)
				);
			const english = read("en");
			const urls: Record<string, string> = {};
			for (const lang of ["en", "id", "zh"]) {
				const entries = Object.entries(withFallback(read(lang), english));
				for (const ns of ["translation", "pages"]) {
					const source = JSON.stringify(
						Object.fromEntries(
							entries.filter(
								([key]) => shared.has(key) === (ns === "translation")
							)
						)
					);
					const hash = createHash("sha256").update(source).digest("hex");
					const fileName = `assets/${lang}-${ns}-${hash.slice(0, 8)}.json`;
					// The build that renders the HTML only needs the addresses.
					if (this.environment.name === "client") {
						this.emitFile({ type: "asset", fileName, source });
					}
					urls[`${lang}-${ns}`] = `/${fileName}`;
				}
			}
			return `export default ${JSON.stringify(urls)}`;
		},
	};
}

export default defineConfig({
	plugins: [reactRouter(), tailwindcss(), localeAssets()],
	environments: {
		client: {
			build: {
				rollupOptions: {
					output: {
						// Otherwise every icon becomes a file of its own.
						manualChunks: (id) =>
							id.includes("/node_modules/lucide-react/") ? "icons" : undefined,
					},
				},
			},
		},
	},
	optimizeDeps: {
		exclude: ["lucide-react"],
		// Found too late otherwise, which breaks the first page after an install.
		include: [
			"i18next",
			"i18next-browser-languagedetector",
			"react-i18next",
			"react-markdown",
			"remark-gfm",
		],
	},
});
