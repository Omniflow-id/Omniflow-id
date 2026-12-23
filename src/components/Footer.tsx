import { Instagram, Linkedin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { getCurrentLocaleFromPath } from "../lib/website";
import { Link } from "./Link";

export default function Footer() {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const locale = getCurrentLocaleFromPath(pathname);
	const prefix = `/${locale}`;
	const groups = [
		{
			title: t("footer.solutions"),
			links: [
				["modules", t("navigation.modules")],
				["industries", t("navigation.industries")],
				["integrations", t("navigation.integrations")],
				...(locale === "id" ? [["tools", "Tools Gratis"]] : []),
			],
		},
		{
			title: t("footer.company"),
			links: [
				["about", t("footer.aboutUs")],
				["blog", t("common.blog")],
				["careers", t("footer.careers")],
				["affiliate", t("common.affiliate")],
			],
		},
		{
			title: t("common.contact"),
			social: true,
			links: [
				["contact", t("common.contactSales")],
				["support", t("footer.support")],
			],
		},
	];

	return (
		<footer className="bg-ink text-[0.9375rem] text-blue-100 print:hidden">
			<div className="container-enterprise">
				<div className="grid grid-cols-2 gap-x-5 gap-y-7 pt-12 pb-8 md:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:gap-x-12">
					<div className="col-span-full flex flex-col items-start lg:col-span-1">
						<Link to={prefix} className="mb-3 flex min-h-11 items-center">
							<img
								src="/logo-blue.svg"
								alt="Omniflow"
								width="913"
								height="210"
								className="h-auto w-36 brightness-0 invert"
							/>
						</Link>
						<p className="mb-3 max-w-[44ch]">{t("footer.description")}</p>
						<a href={`mailto:${t("contact.info.email.details")}`}>
							{t("contact.info.email.details")}
						</a>
						<a href="tel:+6282125609413">{t("contact.info.phone.details")}</a>
						<span>{t("contact.info.address.details")}</span>
					</div>
					{groups.map((group) => (
						<div key={group.title}>
							<h2 className="mb-1 flex min-h-11 items-center text-base font-semibold tracking-normal text-white">
								{group.title}
							</h2>
							<ul>
								{group.links.map(([path, label]) => (
									<li key={path}>
										<Link to={`${prefix}/${path}`}>{label}</Link>
									</li>
								))}
							</ul>
							{group.social && (
								<div className="mt-2 flex">
									<a
										href="https://www.linkedin.com/company/omniflow-id/"
										target="_blank"
										rel="noopener noreferrer"
										aria-label="Omniflow LinkedIn"
										className="w-11"
									>
										<Linkedin className="size-5" aria-hidden="true" />
									</a>
									<a
										href="https://www.instagram.com/omniflow.id/"
										target="_blank"
										rel="noopener noreferrer"
										aria-label="Omniflow Instagram"
										className="w-11"
									>
										<Instagram className="size-5" aria-hidden="true" />
									</a>
								</div>
							)}
						</div>
					))}
				</div>
				<div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-white/20 py-5 text-sm">
					<p suppressHydrationWarning>
						© {new Date().getFullYear()} Omniflow.id. {t("footer.copyright")}
					</p>
					<div className="flex flex-wrap gap-x-5">
						{["privacy", "terms", "cookies"].map((page) => (
							<Link key={page} to={`${prefix}/${page}`}>
								{t(`footer.${page}`)}
							</Link>
						))}
					</div>
				</div>
			</div>
		</footer>
	);
}
