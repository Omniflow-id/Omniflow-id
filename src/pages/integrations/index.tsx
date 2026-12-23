import { useTranslation } from "react-i18next";
import { CatalogContact, CatalogHeader } from "../../components/Catalog";
import SEOHead from "../../components/SEOHead";

const integrations = [
	["odoo", "Odoo", 112],
	["sap", "SAP", 80],
	["salesforce", "Salesforce", 72],
	["shopify", "Shopify", 104],
	["woocommerce", "WooCommerce", 88],
	["magento", "Magento", 110],
	["dynamics", "Microsoft Dynamics", 46],
	["quickbooks", "QuickBooks", 112],
	["xero", "Xero", 46],
	["slack", "Slack", 44],
	["zoom", "Zoom", 96],
	["zapier", "Zapier", 96],
] as const;

export default function IntegrationsPage() {
	const { t } = useTranslation();
	return (
		<>
			<SEOHead
				title={t("integrationsPage.title")}
				description={t("integrationsPage.subtitle")}
				keywords="ERP integrations, Omniflow integrations, Odoo, SAP, Salesforce, Shopify, WooCommerce"
				type="website"
			/>
			<CatalogHeader page="integrationsPage" />
			<div className="container-enterprise section-enterprise">
				<dl className="grid gap-x-12 lg:grid-cols-2 xl:gap-x-16">
					{integrations.map(([id, name, width]) => (
						<div
							key={id}
							className="relative border-t border-slate-200 py-5 sm:py-6 sm:pl-34"
						>
							<dt className="flex items-center gap-5 text-lg font-semibold text-ink sm:block">
								<span className="flex h-14 w-28 shrink-0 items-center justify-center sm:absolute sm:top-1/2 sm:left-0 sm:-translate-y-1/2">
									<img
										src={`/logos/${id}.svg`}
										width={width}
										height="56"
										className="h-14 object-contain"
										alt=""
									/>
								</span>
								{name}
							</dt>
							<dd className="mt-2 max-w-[65ch] text-[0.9375rem] leading-relaxed text-slate-600 sm:mt-1">
								{t(`integrationsPage.${id}.description`)}
							</dd>
						</div>
					))}
				</dl>
			</div>
			<CatalogContact page="integrationsPage" />
		</>
	);
}
