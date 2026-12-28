import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("hris.title")}
			subtitle={t("hris.subtitle")}
			illustration="hris"
		/>
	);
}
