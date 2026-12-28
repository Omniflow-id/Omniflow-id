import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("bizzcard.hero.title")}
			subtitle={t("bizzcard.hero.subtitle")}
			illustration="bizzcard"
		/>
	);
}
