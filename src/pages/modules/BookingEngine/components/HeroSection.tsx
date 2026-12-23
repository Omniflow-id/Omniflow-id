import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("bookingEngine.title")}
			subtitle={t("bookingEngine.subtitle")}
			image="https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&q=80&w=800"
		/>
	);
}
