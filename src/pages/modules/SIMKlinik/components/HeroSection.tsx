import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("simklinik.title")}
			subtitle={t("simklinik.subtitle")}
			illustration="simklinik"
		/>
	);
}
