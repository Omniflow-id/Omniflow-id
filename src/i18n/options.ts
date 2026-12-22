import type { InitOptions } from "i18next";

// Shared by the browser and the build, so both render the same text.
export const i18nOptions: InitOptions = {
	fallbackNS: "pages",
	fallbackLng: "en",
	debug: false,
	interpolation: { escapeValue: false },
	supportedLngs: ["en", "id", "zh"],
	nonExplicitSupportedLngs: false,
	ns: ["translation"],
	defaultNS: "translation",
	react: { useSuspense: false },
};
