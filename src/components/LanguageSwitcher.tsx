import { ChevronDown, Globe } from "lucide-react";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useMatches, useNavigate } from "react-router";
import { getCurrentLocaleFromPath, type WebsiteLocale } from "../lib/website";

const languages = [
	{ code: "en", name: "English" },
	{ code: "id", name: "Bahasa Indonesia" },
	{ code: "zh", name: "中文" },
] as const;

export default function LanguageSwitcher() {
	const { i18n, t } = useTranslation();
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const notFound = useMatches().at(-1)?.id === "pages/NotFound";
	const current = getCurrentLocaleFromPath(pathname);
	const [open, setOpen] = useState(false);
	const menu = useRef<HTMLDivElement>(null);
	const button = useRef<HTMLButtonElement>(null);

	const page = pathname.replace(/^\/(en|id|zh)(?=\/|$)/, "").replace(/\/$/, "");
	const article = page.match(/^\/blog\/([^/]+)/)?.[1];
	// Tools and price comparisons exist in Indonesian only. An article has its own slug per language.
	const sharedPage =
		notFound || /^\/(?:tools|perbandingan)(?:\/|$)/.test(page)
			? ""
			: article
				? "/blog"
				: page;

	useEffect(() => {
		if (!open) return;
		function dismiss(event: Event) {
			if (event.target instanceof Node && !menu.current?.contains(event.target))
				setOpen(false);
		}
		function handleEscape(event: KeyboardEvent) {
			if (event.key !== "Escape") return;
			setOpen(false);
			button.current?.focus();
		}
		document.addEventListener("pointerdown", dismiss);
		document.addEventListener("focusin", dismiss);
		document.addEventListener("keydown", handleEscape);
		return () => {
			document.removeEventListener("pointerdown", dismiss);
			document.removeEventListener("focusin", dismiss);
			document.removeEventListener("keydown", handleEscape);
		};
	}, [open]);

	const changeLanguage = async (
		event: MouseEvent<HTMLAnchorElement>,
		code: WebsiteLocale
	) => {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
			return;
		event.preventDefault();
		setOpen(false);

		let target = sharedPage;
		if (article) {
			try {
				const { translatedSlug } = await import("../lib/blog");
				const slug = await translatedSlug(
					current,
					decodeURIComponent(article),
					code
				);
				if (slug) target = `/blog/${encodeURIComponent(slug)}`;
			} catch {
				// The list of articles is the fallback.
			}
			if (window.location.pathname !== pathname) return;
		}

		await i18n.changeLanguage(code);
		navigate(`/${code}${target}`);
	};

	return (
		<div ref={menu} className="relative">
			<button
				ref={button}
				type="button"
				aria-label={`${t("common.language")}: ${current.toUpperCase()}`}
				aria-expanded={open}
				aria-controls="site-languages"
				onClick={() => setOpen((value) => !value)}
				className="flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
			>
				<Globe className="size-4" aria-hidden="true" />
				<span aria-hidden="true">{current.toUpperCase()}</span>
				<ChevronDown
					className={`size-3.5 ${open ? "rotate-180" : ""}`}
					aria-hidden="true"
				/>
			</button>
			<ul
				id="site-languages"
				hidden={!open}
				className="absolute top-full right-0 z-10 mt-1 w-48 rounded-md border border-slate-200 bg-white p-1 text-[0.9375rem] font-medium text-slate-700 shadow-lg"
			>
				{languages.map(({ code, name }) => (
					<li key={code}>
						{code === current ? (
							<span
								lang={code}
								aria-current="true"
								className="flex min-h-11 items-center rounded-sm bg-blue-50 px-3 text-blue-800"
							>
								{name}
							</span>
						) : (
							<a
								href={`/${code}${sharedPage}`}
								hrefLang={code}
								lang={code}
								onClick={(event) => void changeLanguage(event, code)}
								className="flex min-h-11 items-center rounded-sm px-3 hover:bg-slate-50 hover:text-blue-700"
							>
								{name}
							</a>
						)}
					</li>
				))}
			</ul>
		</div>
	);
}
