import { ArrowRight, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { moduleCategories } from "../lib/modules";
import { getCurrentLocaleFromPath } from "../lib/website";
import { Link } from "./Link";

export default function Modules({ expanded = false }: { expanded?: boolean }) {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const prefix = `/${getCurrentLocaleFromPath(pathname)}`;

	return (
		<div
			id="modules"
			className={`container-enterprise section-enterprise ${expanded ? "space-y-12" : "grid gap-6 lg:grid-cols-[1fr_1.75fr] lg:gap-16"}`}
		>
			{!expanded && (
				<div>
					<h2 className="directory-title">{t("modules.title")}</h2>
					<p className="mt-4 max-w-[50ch] text-slate-600">
						{t("modules.subtitle")}
					</p>
					<Link to={`${prefix}/modules`} className="directory-link mt-3">
						{t("navigation.exploreAll")}
						<ArrowRight className="size-4" aria-hidden="true" />
					</Link>
				</div>
			)}
			<div
				className={
					expanded ? "space-y-12" : "min-w-0 border-t border-slate-300"
				}
			>
				{moduleCategories.map(({ key, modules }, index) => {
					const label = t(`navigation.categories.${key}.label`);
					const list = (
						<ul key={key} className="grid gap-x-8 sm:grid-cols-2">
							{modules.map(({ key, slug, icon: Icon, titleKey, descKey }) => (
								<li key={key} className="min-w-0">
									<Link
										to={`${prefix}/modules/${slug}`}
										className="directory-row h-full"
									>
										<Icon aria-hidden="true" />
										<span>
											{t(titleKey)}
											{expanded && (
												<span className="mt-1 block text-[0.9375rem] font-normal text-slate-600">
													{t(descKey)}
												</span>
											)}
										</span>
										<ArrowRight aria-hidden="true" />
									</Link>
								</li>
							))}
						</ul>
					);
					return expanded ? (
						<section
							key={key}
							id={key}
							className="grid gap-4 lg:grid-cols-[1fr_3fr] lg:gap-10"
						>
							<h2 className="text-2xl text-ink lg:pt-4">{label}</h2>
							{list}
						</section>
					) : (
						<details
							key={key}
							name="module-group"
							open={index === 0}
							className="group border-b border-slate-300"
						>
							<summary className="flex min-h-16 list-none items-center justify-between gap-4 py-4 text-lg font-semibold text-ink hover:text-blue-700 group-open:text-blue-700 sm:text-xl">
								{label}
								<ChevronDown
									aria-hidden="true"
									className="size-5 shrink-0 group-open:rotate-180"
								/>
							</summary>
							<div className="pb-5">{list}</div>
						</details>
					);
				})}
			</div>
		</div>
	);
}
