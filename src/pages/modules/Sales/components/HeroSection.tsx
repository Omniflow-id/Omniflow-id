import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("sales.title")}
			subtitle={t("sales.subtitle")}
			illustration="sales"
		/>
	);
}
