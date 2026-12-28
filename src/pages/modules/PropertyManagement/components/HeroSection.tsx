import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("propertyManagement.title")}
			subtitle={t("propertyManagement.subtitle")}
			illustration="property-management"
		/>
	);
}
