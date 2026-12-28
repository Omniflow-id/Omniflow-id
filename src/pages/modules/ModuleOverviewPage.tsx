import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import StructuredData from "../../components/StructuredData";
import type { ModuleId } from "../../lib/moduleCatalog";
import { getModuleOverviewContent } from "../../lib/moduleOverviewContent";
import { getCurrentLocaleFromPath } from "../../lib/website";
import { ModuleContact } from "./ModuleDetails";
import ModuleHero from "./ModuleHero";
import ModulePrice from "./ModulePrice";

export default function ModuleOverviewPage({
	moduleId,
}: {
	moduleId: ModuleId;
}) {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const locale = getCurrentLocaleFromPath(pathname);
	const content = getModuleOverviewContent(moduleId, locale);
	if (!content) return null;
	return (
		<>
			<SEOHead
				title={content.badge}
				description={content.subtitle}
				keywords={`${content.badge}, ${content.title}, Omniflow`}
				type="website"
			/>
			<StructuredData
				type="SoftwareApplication"
				data={{
					name: `Omniflow ${content.badge}`,
					description: content.subtitle,
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					featureList: content.capabilities,
				}}
			/>

			<ModuleHero
				illustration={moduleId}
				title={content.title}
				subtitle={content.subtitle}
			/>
			<section
				className="container-enterprise section-enterprise grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16"
				id="features"
			>
				<div>
					<h2 className="directory-title">{content.capabilitiesTitle}</h2>
					<p className="mt-4 max-w-[55ch] text-slate-600">
						{content.description}
					</p>
				</div>
				<ul className="divide-y divide-slate-200 border-y border-slate-200">
					{content.capabilities.map((item) => (
						<li key={item} className="py-5 text-lg text-ink">
							{item}
						</li>
					))}
				</ul>
			</section>
			<section className="bg-mist">
				<div className="container-enterprise section-enterprise grid gap-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
					<div>
						<h2 className="directory-title">{content.useCasesTitle}</h2>
						<Link to={`/${locale}/modules`} className="directory-link mt-3">
							{t("navigation.exploreAll")}
							<ArrowRight aria-hidden="true" className="size-4" />
						</Link>
					</div>
					<ul className="ml-5 list-disc space-y-4 text-slate-700 marker:text-blue-700 md:text-lg">
						{content.useCases.map((item) => (
							<li key={item}>{item}</li>
						))}
					</ul>
				</div>
			</section>
			<ModulePrice moduleKey={moduleId} className="bg-white" />
			<ModuleContact moduleKey={moduleId} />
		</>
	);
}
