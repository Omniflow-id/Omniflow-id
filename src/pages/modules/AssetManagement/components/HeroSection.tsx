import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("assetManagement.title")}
			subtitle={t("assetManagement.subtitle")}
			illustration="asset-management"
		/>
	);
}
