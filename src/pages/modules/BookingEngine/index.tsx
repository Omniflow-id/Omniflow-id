import { useTranslation } from "react-i18next";
import SEOHead from "../../../components/SEOHead";
import StructuredData from "../../../components/StructuredData";
import ModuleDetails from "../ModuleDetails";
import Features from "./components/Features";
import HeroSection from "./components/HeroSection";

export default function BookingEnginePage() {
	const { t } = useTranslation();

	return (
		<>
			<SEOHead
				title={t("bookingEngine.title")}
				description={t("bookingEngine.subtitle")}
				keywords="Booking Engine, Reservation System, Online Booking, Hotel Booking Software, Appointment Scheduling, Indonesia booking, sistem reservasi, aplikasi booking online"
				type="website"
			/>
			<StructuredData
				type="SoftwareApplication"
				data={{
					name: "Omniflow BookingEngine",
					description: t("bookingEngine.subtitle"),
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: {
						"@type": "Offer",
						price: "0",
						priceCurrency: "USD",
						description: t("bookingEngine.cta.features.trial"),
					},
					featureList: [
						t("bookingEngine.features.online.title"),
						t("bookingEngine.features.calendar.title"),
						t("bookingEngine.features.resources.title"),
						t("bookingEngine.features.payments.title"),
						t("bookingEngine.features.notifications.title"),
						t("bookingEngine.features.analytics.title"),
					],
				}}
			/>

			<div className="min-h-screen bg-white">
				<HeroSection />
				<Features />
				<ModuleDetails
					moduleKey="bookingEngine"
					benefits={["efficiency", "revenue", "satisfaction", "noshow"]}
					examples={["dashboard", "calendar", "customer"]}
				/>
			</div>
		</>
	);
}
