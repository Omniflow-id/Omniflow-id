import { useTranslation } from "react-i18next";
import { CatalogHeader } from "../../components/Catalog";
import Modules from "../../components/Modules";
import SEOHead from "../../components/SEOHead";

export default function ModulesPage() {
	const { t } = useTranslation();
	return (
		<>
			<SEOHead
				title={t("modulesPage.title")}
				description={t("modulesPage.subtitle")}
				keywords="ERP modules, business software modules, HRIS, accounting, POS, CRM, LMS, Omniflow modules"
				type="website"
			/>
			<CatalogHeader page="modulesPage" />
			<Modules expanded />
		</>
	);
}
