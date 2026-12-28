import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("analytics.hero.title")}
			subtitle={t("analytics.hero.subtitle")}
			illustration="analytics"
			demoId="hero-schedule-demo-analytics"
		/>
	);
}
