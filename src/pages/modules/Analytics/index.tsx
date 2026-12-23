import { useTranslation } from "react-i18next";
import SEOHead from "../../../components/SEOHead";
import StructuredData from "../../../components/StructuredData";
import ModuleDetails from "../ModuleDetails";
import Features from "./components/Features";
import HeroSection from "./components/HeroSection";

export default function AnalyticsPage() {
	const { t } = useTranslation();

	return (
		<>
			<SEOHead
				title={t("analytics.title", "Analytics & Integrations - Omniflow")}
				description={t("analytics.subtitle", "Integrated Analytics Solutions")}
				keywords={t(
					"analytics.keywords",
					"Analytics, BCA, OrderOnline, Majoo, Moka, Integrations, Dashboard, Enterprise Analytics"
				)}
				type="website"
			/>
			<StructuredData
				type="SoftwareApplication"
				data={{
					name: "Omniflow Analytics",
					description: t(
						"analytics.subtitle",
						"Integrated Analytics Solutions"
					),
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: {
						"@type": "Offer",
						price: "0",
						priceCurrency: "IDR",
						description: t("common.scheduleDemo", "Schedule Demo"),
					},
					featureList: [
						"BCA Integration",
						"OrderOnline Integration",
						"Majoo Integration",
						"Moka Integration",
						"Shopee Integration",
						"Custom API Integration",
					],
				}}
			/>
			<StructuredData
				type="Service"
				data={{
					name: "Enterprise Analytics Integration Hub",
					description: t(
						"analytics.subtitle",
						"Integrated Analytics Solutions"
					),
					serviceType: "Data Analytics Platform",
				}}
			/>
			<div className="min-h-screen bg-white">
				<HeroSection />
				<Features />
				<ModuleDetails
					moduleKey="analytics"
					benefits={["b1", "b2", "b3", "b4"]}
					examples={["f1", "f2"]}
				/>
			</div>
		</>
	);
}
