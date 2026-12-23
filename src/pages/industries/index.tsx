import { useTranslation } from "react-i18next";
import { CatalogContact, CatalogHeader } from "../../components/Catalog";
import SEOHead from "../../components/SEOHead";
import { industryCatalog } from "../../lib/industryCatalog";

export default function IndustriesPage() {
	const { t } = useTranslation();
	return (
		<>
			<SEOHead
				title={t("industriesPage.title")}
				description={t("industriesPage.subtitle")}
				keywords="industri yang didukung, vertical SaaS, booking system, fitness, beauty, klinik, sewa ruang, pet, otomotif, Omniflow industries"
				type="website"
			/>
			<CatalogHeader page="industriesPage" />
			<div className="container-enterprise section-enterprise">
				<ul className="divide-y divide-slate-200 border-y border-slate-200">
					{industryCatalog.map(({ id, icon: Icon }) => {
						const items = t(`industriesPage.categories.${id}.items`, {
							returnObjects: true,
						}) as Record<string, string>;
						return (
							<li
								key={id}
								className="grid gap-3 py-7 md:grid-cols-[1fr_1.65fr] md:gap-10"
							>
								<h2 className="flex items-start gap-3 text-xl font-semibold text-ink md:text-2xl">
									<Icon
										aria-hidden="true"
										className="mt-0.5 size-6 shrink-0 text-blue-700"
									/>
									{t(`industriesPage.categories.${id}.title`)}
								</h2>
								<div>
									<p className="text-base text-slate-700">
										{t(`industriesPage.categories.${id}.tagline`)}
									</p>
									<ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-600">
										{Object.values(items).map((item) => (
											<li
												key={item}
												className="list-inside list-disc marker:text-blue-700"
											>
												{item}
											</li>
										))}
									</ul>
								</div>
							</li>
						);
					})}
				</ul>
			</div>
			<CatalogContact page="industriesPage" />
		</>
	);
}
