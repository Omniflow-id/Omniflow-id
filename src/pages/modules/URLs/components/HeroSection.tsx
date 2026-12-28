import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("urls.hero.title")}
			subtitle={t("urls.hero.subtitle")}
			illustration="urls"
		/>
	);
}
