import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("inventory.title")}
			subtitle={t("inventory.subtitle")}
			illustration="inventory"
		/>
	);
}
