import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
	const { t } = useTranslation();
	return (
		<ModuleHero
			title={t("paymentGateway.hero.title")}
			subtitle={t("paymentGateway.hero.subtitle")}
			illustration="payment-gateway"
		/>
	);
}
