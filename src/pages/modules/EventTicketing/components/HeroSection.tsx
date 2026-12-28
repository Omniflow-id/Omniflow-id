import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("eventTicketing.title")}
			subtitle={t("eventTicketing.subtitle")}
			illustration="event-ticketing"
		/>
	);
}
