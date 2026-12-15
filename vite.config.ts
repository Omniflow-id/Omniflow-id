import { readFileSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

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
			const urls = [];
			for (const lang of ["en", "id", "zh"]) {
				const file = new URL(
					`./src/i18n/locales/${lang}.json`,
					import.meta.url
				);
				const entries = Object.entries(JSON.parse(readFileSync(file, "utf8")));
				for (const ns of ["translation", "pages"]) {
					const subset = entries.filter(
						([key]) => shared.has(key) === (ns === "translation")
					);
					const name = `${lang}-${ns}`;
					const ref = this.emitFile({
						type: "asset",
						name: `${name}.json`,
						source: JSON.stringify(Object.fromEntries(subset)),
					});
					urls.push(`"${name}": import.meta.ROLLUP_FILE_URL_${ref}`);
				}
			}
			return `export default {${urls.join(",")}}`;
		},
	};
}

export default defineConfig({
	plugins: [react(), tailwindcss(), localeAssets()],
	build: {
		rollupOptions: {
			output: {
				manualChunks(id) {
					if (
						/\/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(
							id
						)
					) {
						return "react";
					}
					if (
						/\/node_modules\/(i18next|react-i18next|i18next-browser-languagedetector)\//.test(
							id
						)
					) {
						return "i18n";
					}
				},
			},
		},
	},
	optimizeDeps: {
		exclude: ["lucide-react"],
	},
});
