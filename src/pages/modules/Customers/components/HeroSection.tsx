import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("customers.title")}
			subtitle={t("customers.subtitle")}
			illustration="customers"
		/>
	);
}
