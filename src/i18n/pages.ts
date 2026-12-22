import type { i18n as I18n } from "i18next";

/** The home page only needs the shared translations. */
export function needsPageTranslations(pathname: string) {
	return !/^\/(?:en|id|zh)?\/?$/.test(pathname);
}

const pending = new Map<string, Promise<void>>();

export function loadPageTranslations(i18n: I18n, language: string) {
	const current = pending.get(language);
	if (current) return current;

	const promise = Promise.all([
		i18n.loadLanguages(language),
		i18n.loadNamespaces("pages"),
	]).then(() => {
		// i18next resolves even when the file could not be fetched.
		if (!i18n.hasResourceBundle(language, "pages")) {
			pending.delete(language);
			throw new Error("Cannot load page translations");
		}
	});
	pending.set(language, promise);
	return promise;
}
