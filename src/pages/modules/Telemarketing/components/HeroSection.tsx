import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("telemarketing.hero.title")}
			subtitle={t("telemarketing.hero.subtitle")}
			illustration="telemarketing"
		/>
	);
}
