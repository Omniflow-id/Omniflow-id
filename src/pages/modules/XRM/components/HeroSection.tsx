import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("xrm.hero.title")}
			subtitle={t("xrm.hero.subtitle")}
			illustration="xrm"
		/>
	);
}
