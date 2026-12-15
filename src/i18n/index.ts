import i18n, { type BackendModule } from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import assets from "./assets";

const backend: BackendModule = {
	type: "backend",
	init() {},
	read(language, namespace, callback) {
		const url = assets[`${language}-${namespace}`];
		if (!url) return callback(new Error("Unknown locale"), false);
		fetch(url)
			.then((response) => {
				if (!response.ok) throw new Error("Cannot load translations");
				return response.json();
			})
			.then((data) => callback(null, data))
			.catch((error) => callback(error, false));
	},
};

export const ready = i18n
	.use(backend)
	.use(LanguageDetector)
	.use(initReactI18next)
	.init({
		fallbackNS: "pages",
		fallbackLng: "en",
		debug: false,

		interpolation: {
			escapeValue: false,
		},

		detection: {
			order: ["path", "localStorage", "navigator", "htmlTag"],
			lookupFromPathIndex: 0,
			caches: ["localStorage"],
			convertDetectedLanguage: (lng: string) => {
				// Handle path-based language detection
				const pathMatch = window.location.pathname.match(/^\/(en|id|zh)/);
				if (pathMatch) {
					return pathMatch[1];
				}
				return lng;
			},
		},

		// Whitelist supported languages
		supportedLngs: ["en", "id", "zh"],
		nonExplicitSupportedLngs: false,

		// Load namespace
		ns: ["translation"],
		defaultNS: "translation",

		// React options
		react: {
			useSuspense: false,
		},
	});

export default i18n;
