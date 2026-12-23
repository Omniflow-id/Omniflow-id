import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("analytics.hero.title")}
			subtitle={t("analytics.hero.subtitle")}
			image="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800"
			demoId="hero-schedule-demo-analytics"
		/>
	);
}
