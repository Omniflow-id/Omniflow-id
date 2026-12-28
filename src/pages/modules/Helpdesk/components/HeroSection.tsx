import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("helpdesk.title")}
			subtitle={t("helpdesk.subtitle")}
			illustration="helpdesk"
		/>
	);
}
