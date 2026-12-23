import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { moduleCategories } from "../lib/modules";
import { getCurrentLocaleFromPath } from "../lib/website";
import LanguageSwitcher from "./LanguageSwitcher";
import { Link } from "./Link";

function ModuleLinks({
	prefix,
	pathname,
	mobile,
	closeMenus,
}: {
	prefix: string;
	pathname: string;
	mobile: boolean;
	closeMenus: () => void;
}) {
	const { t } = useTranslation();
	return (
		<div className="flex flex-col">
			<div className="grid gap-x-6 lg:grid-cols-4">
				{moduleCategories.map((category) => {
					const title = t(`navigation.categories.${category.key}.label`);
					const items = category.modules.map(
						({ slug, titleKey, icon: Icon }) => {
							const href = `${prefix}/modules/${slug}`;
							return (
								<Link
									key={slug}
									onClick={closeMenus}
									to={href}
									aria-current={pathname === href ? "page" : undefined}
									className="flex min-h-11 items-center gap-3 rounded-md px-2 py-2 text-[0.9375rem] font-medium text-slate-900 hover:bg-blue-50 hover:text-blue-800 aria-[current]:bg-blue-50 aria-[current]:text-blue-800"
								>
									<Icon
										className="size-[1.125rem] shrink-0 text-blue-700"
										aria-hidden="true"
									/>
									{t(titleKey)}
								</Link>
							);
						}
					);
					return mobile ? (
						<details key={category.key} name="nav-category" className="group">
							<summary className="flex min-h-11 list-none items-center justify-between gap-3 text-[0.9375rem] font-medium text-slate-700">
								{title}
								<ChevronDown
									className="size-4 group-open:rotate-180"
									aria-hidden="true"
								/>
							</summary>
							{items}
						</details>
					) : (
						<div key={category.key} className="min-w-0">
							<p className="px-2 py-2 text-sm font-semibold text-slate-600">
								{title}
							</p>
							{items}
						</div>
					);
				})}
			</div>
			<Link
				to={`${prefix}/modules`}
				onClick={closeMenus}
				className="mt-2 flex min-h-11 items-center gap-2 border-t border-slate-200 pt-2 font-semibold text-blue-700 hover:underline"
			>
				{t("navigation.exploreAll")}
				<ArrowRight aria-hidden="true" className="size-4" />
			</Link>
		</div>
	);
}

export default function Header() {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const locale = getCurrentLocaleFromPath(pathname);
	const prefix = `/${locale}`;
	const [mobile, setMobile] = useState(false);
	const [modules, setModules] = useState<"hover" | "open" | null>(null);
	const nav = useRef<HTMLElement>(null);
	const moduleButton = useRef<HTMLButtonElement>(null);
	const menuButton = useRef<HTMLButtonElement>(null);

	const links = [
		["industries", t("navigation.industries")],
		["integrations", t("navigation.integrations")],
		...(locale === "id" ? [["tools", "Tools Gratis"]] : []),
		["blog", t("common.blog")],
	];

	const closeMenus = useCallback(() => {
		setMobile(false);
		setModules(null);
	}, []);

	useEffect(() => {
		const wide = window.matchMedia("(min-width: 64rem)");
		wide.addEventListener("change", closeMenus);
		return () => wide.removeEventListener("change", closeMenus);
	}, [closeMenus]);

	useEffect(() => {
		if (!mobile && !modules) return;
		function dismiss(event: Event) {
			if (event.target instanceof Node && !nav.current?.contains(event.target))
				closeMenus();
		}
		function handleEscape(event: KeyboardEvent) {
			if (event.key !== "Escape") return;
			if (modules) {
				setModules(null);
				moduleButton.current?.focus();
			} else {
				setMobile(false);
				menuButton.current?.focus();
			}
		}
		document.addEventListener("pointerdown", dismiss);
		document.addEventListener("focusin", dismiss);
		document.addEventListener("keydown", handleEscape);
		return () => {
			document.removeEventListener("pointerdown", dismiss);
			document.removeEventListener("focusin", dismiss);
			document.removeEventListener("keydown", handleEscape);
		};
	}, [mobile, modules, closeMenus]);

	return (
		<header className="absolute inset-x-0 top-0 z-50 border-b border-slate-200 bg-white print:hidden">
			<a
				href="#main-content"
				className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-md focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-blue-800"
			>
				{t("navigation.skip")}
			</a>
			<nav
				ref={nav}
				aria-label={t("navigation.menu")}
				className="container-enterprise relative flex h-16 items-center gap-2 lg:h-18 lg:gap-8 xl:gap-12"
			>
				<Link
					to={prefix}
					className="mr-auto flex min-h-11 shrink-0 items-center lg:mr-0"
					onClick={closeMenus}
				>
					<img
						src="/logo-blue.svg"
						alt="Omniflow"
						width="913"
						height="210"
						className="h-auto w-[7.25rem] sm:w-36"
					/>
				</Link>
				<button
					ref={menuButton}
					type="button"
					className="order-last grid size-11 shrink-0 place-items-center rounded-md text-slate-900 hover:bg-slate-100 lg:hidden"
					aria-label={t("navigation.menu")}
					aria-expanded={mobile}
					aria-controls="site-links"
					onClick={() => (mobile ? closeMenus() : setMobile(true))}
				>
					{mobile ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
				</button>
				<div
					id="site-links"
					className={`site-links ${mobile ? "flex" : "hidden lg:flex"}`}
				>
					{/* biome-ignore lint/a11y/noStaticElementInteractions: the button also opens the menu without a pointer */}
					<div
						className="lg:flex lg:h-full lg:items-center"
						onPointerEnter={(event) => {
							if (
								event.pointerType === "mouse" &&
								window.matchMedia("(hover: hover) and (min-width: 64rem)")
									.matches
							) {
								setModules((value) => value ?? "hover");
							}
						}}
						onPointerLeave={() =>
							setModules((value) => (value === "hover" ? null : value))
						}
						onBlur={(event) => {
							if (
								event.relatedTarget &&
								!event.currentTarget.contains(event.relatedTarget)
							)
								setModules(null);
						}}
					>
						<button
							ref={moduleButton}
							type="button"
							className="nav-link w-full justify-between"
							data-active={pathname.startsWith(`${prefix}/modules`)}
							aria-expanded={Boolean(modules)}
							aria-controls="site-modules"
							onClick={() =>
								setModules((value) => (value === "open" ? null : "open"))
							}
						>
							{t("navigation.modules")}
							<ChevronDown
								aria-hidden="true"
								className={`size-4 ${modules ? "rotate-180" : ""}`}
							/>
						</button>
						<div id="site-modules" className="site-modules" hidden={!modules}>
							<ModuleLinks
								prefix={prefix}
								pathname={pathname}
								mobile={mobile}
								closeMenus={closeMenus}
							/>
						</div>
					</div>
					{links.map(([path, label]) => (
						<Link
							key={path}
							to={`${prefix}/${path}`}
							className="nav-link"
							aria-current={
								pathname.split("/")[2] === path ? "page" : undefined
							}
							onClick={closeMenus}
						>
							{label}
						</Link>
					))}
					<Link
						to={`${prefix}/contact`}
						className="nav-link sm:hidden"
						onClick={closeMenus}
					>
						{t("common.contact")}
					</Link>
				</div>
				<div className="flex shrink-0 items-center gap-4 lg:gap-6">
					<LanguageSwitcher />
					<Link
						to={`${prefix}/contact`}
						state={{ subject: "sales" }}
						className="btn-primary hidden sm:inline-flex"
						onClick={closeMenus}
					>
						{t("common.contactSales")}
					</Link>
				</div>
			</nav>
		</header>
	);
}
