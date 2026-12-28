import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";
import i18n, { ready } from "./i18n";
import { loadPageTranslations, needsPageTranslations } from "./i18n/pages";
import { startTracking } from "./lib/pageEvents";
import { startPage } from "./lib/pageStart";
import { resumeNavigation } from "./lib/resumeNavigation";

// The prerendered page stays visible until its translations are available.
// Hydrating earlier would replace its text with translation keys.
async function start() {
	if (resumeNavigation()) return;
	startPage();

	await ready;
	const { language } = i18n;
	if (!i18n.languages.some((l) => i18n.hasResourceBundle(l, "translation"))) {
		throw new Error("Unable to initialize the page locale");
	}
	if (needsPageTranslations(window.location.pathname)) {
		await loadPageTranslations(i18n, language);
	} else {
		// Get the remaining text as soon as the visitor starts interacting.
		const load = () =>
			void loadPageTranslations(i18n, language).catch(() => {});
		for (const event of ["pointerover", "touchstart", "focusin"]) {
			window.addEventListener(event, load, { once: true, passive: true });
		}
	}

	startTransition(() => {
		hydrateRoot(
			document,
			<StrictMode>
				<HydratedRouter />
			</StrictMode>
		);
	});
}

startTracking();
void start();
