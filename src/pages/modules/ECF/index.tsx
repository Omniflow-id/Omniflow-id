import { useTranslation } from "react-i18next";
import SEOHead from "../../../components/SEOHead";
import StructuredData from "../../../components/StructuredData";
import ModuleDetails from "../ModuleDetails";
import Features from "./components/Features";
import HeroSection from "./components/HeroSection";

export default function ECFPage() {
	const { t } = useTranslation();

	return (
		<>
			<SEOHead
				title={t("ecf.title")}
				description={t("ecf.subtitle")}
				keywords="Equity Crowdfunding, ECF Platform, Investment Platform, Project Funding, Profit Sharing, Indonesia ECF, crowdfunding, pendanaan proyek"
				type="website"
			/>
			<StructuredData
				type="SoftwareApplication"
				data={{
					name: "Omniflow ECF",
					description: t("ecf.subtitle"),
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: {
						"@type": "Offer",
						price: "0",
						priceCurrency: "USD",
						description: t("ecf.cta.features.trial"),
					},
					featureList: [
						t("ecf.features.projects.title"),
						t("ecf.features.investors.title"),
						t("ecf.features.distribution.title"),
						t("ecf.features.kyc.title"),
						t("ecf.features.documents.title"),
						t("ecf.features.transactions.title"),
					],
				}}
			/>

			<div className="min-h-screen bg-white">
				<HeroSection />
				<Features />
				<ModuleDetails
					moduleKey="ecf"
					benefits={["transparency", "compliance", "speed", "reach"]}
					examples={["dashboard", "investor", "reports"]}
				/>
			</div>
		</>
	);
}
