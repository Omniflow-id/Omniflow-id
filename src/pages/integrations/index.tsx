import { useTranslation } from "react-i18next";
import { CatalogContact, CatalogHeader } from "../../components/Catalog";
import SEOHead from "../../components/SEOHead";

const integrations = [
	["odoo", "Odoo"],
	["sap", "SAP"],
	["salesforce", "Salesforce"],
	["shopify", "Shopify"],
	["woocommerce", "WooCommerce"],
	["magento", "Magento"],
	["dynamics", "Microsoft Dynamics"],
	["quickbooks", "QuickBooks"],
	["xero", "Xero"],
	["slack", "Slack"],
	["zoom", "Zoom"],
	["zapier", "Zapier"],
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
				<dl className="grid gap-x-16 md:grid-cols-2">
					{integrations.map(([id, name]) => (
						<div key={id} className="border-t border-slate-200 py-6">
							<dt className="text-xl font-semibold text-ink">{name}</dt>
							<dd className="mt-2 leading-relaxed text-slate-600">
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
