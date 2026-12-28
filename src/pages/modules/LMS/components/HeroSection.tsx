import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("lmsModule.hero.title")}
			subtitle={t("lmsModule.hero.subtitle")}
			illustration="lms"
		/>
	);
}
