import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("ai.title")}
			subtitle={t("ai.subtitle")}
			illustration="ai"
		/>
	);
}
