import { use, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Outlet, useLocation } from "react-router";
import PageError from "../components/PageError";
import { loadPageTranslations, needsPageTranslations } from "../i18n/pages";
import NotFoundPage from "../pages/NotFound";

export default function LocaleLayout() {
	const { pathname } = useLocation();
	const { i18n } = useTranslation();
	const language = pathname.match(/^\/(en|id|zh)(?:\/|$)/)?.[1];

	// The back button can return to a page in another language.
	useEffect(() => {
		if (language && i18n.language !== language) {
			void i18n.changeLanguage(language);
		}
	}, [language, i18n]);

	if (!language) return <NotFoundPage />;

	// Navigations are transitions: the current page stays until this resolves.
	if (
		needsPageTranslations(pathname) &&
		!i18n.hasResourceBundle(language, "pages")
	) {
		use(loadPageTranslations(i18n, language));
	}

	return <Outlet />;
}

export function ErrorBoundary() {
	return <PageError />;
}
