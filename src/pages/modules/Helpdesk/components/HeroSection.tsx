import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("helpdesk.title")}
			subtitle={t("helpdesk.subtitle")}
			image="https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&q=80&w=800"
		/>
	);
}
