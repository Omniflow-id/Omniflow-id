import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("bizzcard.hero.title")}
			subtitle={t("bizzcard.hero.subtitle")}
			image="https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=800"
		/>
	);
}
