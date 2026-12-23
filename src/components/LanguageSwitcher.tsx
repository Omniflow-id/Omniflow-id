import { ChevronDown, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";
import { getCurrentLocaleFromPath, type WebsiteLocale } from "../lib/website";

const languages = [
	{ code: "en", name: "English" },
	{ code: "id", name: "Bahasa Indonesia" },
	{ code: "zh", name: "中文" },
] as const;

export default function LanguageSwitcher() {
	const { i18n, t } = useTranslation();
	const navigate = useNavigate();
	const location = useLocation();
	const current = getCurrentLocaleFromPath(location.pathname);

	const handleLanguageChange = async (languageCode: WebsiteLocale) => {
		const currentPath = location.pathname;
		const pathWithoutLang = currentPath.replace(/^\/(en|id|zh)(?=\/|$)/, "");
		let target = pathWithoutLang === "/" ? "" : pathWithoutLang;

		if (pathWithoutLang.startsWith("/blog/")) {
			const from = getCurrentLocaleFromPath(currentPath);
			if (from === languageCode) return;

			try {
				const slug = decodeURIComponent(pathWithoutLang.split("/")[2]);
				const { translatedSlug } = await import("../lib/blog");
				const mapped = await translatedSlug(from, slug, languageCode);
				target = mapped ? `/blog/${encodeURIComponent(mapped)}` : "/blog";
			} catch {
				target = "/blog";
			}
			if (window.location.pathname !== currentPath) return;
		}

		if (pathWithoutLang.startsWith("/tools")) {
			if (current === languageCode) return;
			target = "";
		}

		await i18n.changeLanguage(languageCode);
		navigate(`/${languageCode}${target}`);
	};

	return (
		<label className="relative flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-within:outline-2 focus-within:outline-blue-700">
			<Globe className="size-4" aria-hidden="true" />
			<span aria-hidden="true">{current.toUpperCase()}</span>
			<ChevronDown className="size-3.5" aria-hidden="true" />
			<select
				aria-label={t("common.language")}
				value={current}
				onChange={(event) =>
					void handleLanguageChange(event.target.value as WebsiteLocale)
				}
				className="absolute inset-0 h-full w-full cursor-pointer text-base opacity-0"
			>
				{languages.map(({ code, name }) => (
					<option key={code} value={code} lang={code}>
						{name}
					</option>
				))}
			</select>
		</label>
	);
}
