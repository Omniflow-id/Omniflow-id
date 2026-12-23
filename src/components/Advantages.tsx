import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { getCurrentLocaleFromPath } from "../lib/website";
import { Link } from "./Link";

const workflows = ["inventory", "accounting", "hris"] as const;

export default function Advantages() {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const prefix = `/${getCurrentLocaleFromPath(pathname)}`;

	return (
		<section className="section-enterprise bg-mist">
			<div className="container-enterprise">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h2 className="directory-title">{t("advantages.title")}</h2>
					<Link to={`${prefix}/industries`} className="directory-link">
						{t("advantages.viewIndustries")}
						<ArrowRight className="size-4" aria-hidden="true" />
					</Link>
				</div>
				<ul className="mt-6 divide-y divide-slate-300 border-y border-slate-300">
					{workflows.map((slug) => (
						<li
							key={slug}
							className="grid gap-x-10 gap-y-2 py-6 md:grid-cols-[1fr_1.45fr] md:items-baseline lg:grid-cols-[1fr_1.6fr_0.65fr]"
						>
							<h3 className="text-xl text-ink">
								{t(`advantages.${slug}.title`)}
							</h3>
							<p className="max-w-[65ch] text-slate-600">
								{t(`advantages.${slug}.description`)}
							</p>
							<Link
								className="directory-link md:col-start-2 lg:col-start-auto lg:justify-self-end"
								to={`${prefix}/modules/${slug}`}
							>
								{t(`navigation.${slug}`)}{" "}
								<ArrowRight className="size-4 shrink-0" aria-hidden="true" />
							</Link>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
