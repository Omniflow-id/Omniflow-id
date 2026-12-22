import { type ComponentType, lazy } from "react";
import translations from "../i18n";

const RELOADED_KEY = "omniflow:reloaded-path";

// A tab opened before a deployment asks for page files that no longer exist.
// Reload once per path to get the new ones; if it still fails, the error
// boundary takes over instead of reloading forever.
function reloadOnce() {
	const path = window.location.pathname.replace(/\/+$/, "");
	try {
		if (!navigator.onLine || sessionStorage.getItem(RELOADED_KEY) === path) {
			return false;
		}
		sessionStorage.setItem(RELOADED_KEY, path);
	} catch {
		return false;
	}
	window.location.reload();
	return true;
}

function clearReloaded() {
	try {
		sessionStorage.removeItem(RELOADED_KEY);
	} catch {
		// Storage can be blocked; there is nothing to clear then.
	}
}

export function lazyPage<Props extends object>(
	load: () => Promise<{ default: ComponentType<Props> }>
) {
	return lazy(async () => {
		try {
			const [page] = await Promise.all([
				load(),
				translations.loadNamespaces("pages"),
			]);
			// i18next resolves even when the file could not be fetched.
			if (
				!translations.languages.some((lang) =>
					translations.hasResourceBundle(lang, "pages")
				)
			) {
				throw new Error("Cannot load page translations");
			}
			clearReloaded();
			return page;
		} catch (error) {
			// Keep the loading state while the browser reloads.
			if (reloadOnce()) return new Promise<never>(() => {});
			throw error;
		}
	});
}
