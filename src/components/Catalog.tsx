import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { getCurrentLocaleFromPath } from "../lib/website";
import { Link } from "./Link";

type Catalog = "industriesPage" | "modulesPage" | "integrationsPage" | "blog";

export function CatalogHeader({ page }: { page: Catalog }) {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const prefix = `/${getCurrentLocaleFromPath(pathname)}`;
	return (
		<header className="catalog-top">
			<div className="container-enterprise">
				<h1>{t(`${page}.title`)}</h1>
				<p>{t(`${page}.subtitle`)}</p>
				{page !== "blog" && (
					<div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
						<Link
							to={`${prefix}/contact`}
							state={{ subject: "demo" }}
							className="directory-link"
						>
							{t("common.scheduleDemo")}{" "}
							<ArrowRight aria-hidden="true" className="size-4" />
						</Link>
						{page === "industriesPage" && (
							<Link to={`${prefix}/modules`} className="directory-link">
								{t("industriesPage.viewModules")}{" "}
								<ArrowRight aria-hidden="true" className="size-4" />
							</Link>
						)}
					</div>
				)}
			</div>
		</header>
	);
}

export function CatalogContact({
	page,
}: {
	page: "integrationsPage" | "industriesPage";
}) {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	return (
		<section className="bg-mist py-12">
			<div className="container-enterprise flex flex-wrap items-center justify-between gap-6">
				<div className="max-w-[65ch]">
					<h2 className="text-ink">{t(`${page}.cta.title`)}</h2>
					<p className="mt-3 text-slate-600">{t(`${page}.cta.description`)}</p>
				</div>
				<Link
					to={`/${getCurrentLocaleFromPath(pathname)}/contact`}
					className="btn-primary"
				>
					{t(`${page}.cta.button`)}
				</Link>
			</div>
		</section>
	);
}
