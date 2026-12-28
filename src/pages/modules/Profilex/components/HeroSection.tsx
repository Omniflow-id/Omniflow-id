import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("profilex.title")}
			subtitle={t("profilex.subtitle")}
			illustration="profilex"
		/>
	);
}
