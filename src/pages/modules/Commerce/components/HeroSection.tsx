import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("commerce.hero.title")}
			subtitle={t("commerce.hero.subtitle")}
			illustration="ecommerce"
		/>
	);
}
