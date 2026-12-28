import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("pos.hero.title")}
			subtitle={t("pos.hero.subtitle")}
			illustration="pos"
		/>
	);
}
