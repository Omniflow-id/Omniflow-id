import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("accounting.hero.title")}
			subtitle={t("accounting.hero.subtitle")}
			illustration="accounting"
		/>
	);
}
