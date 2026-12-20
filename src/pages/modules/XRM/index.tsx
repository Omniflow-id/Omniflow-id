import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import SEOHead from "../../../components/SEOHead";
import { SITE_ORIGIN } from "../../../lib/site";
import Benefits from "./components/Benefits";
import CTASection from "./components/CTASection";
import Features from "./components/Features";
import HeroSection from "./components/HeroSection";
import Screenshots from "./components/Screenshots";

export default function XRMPage() {
	const { t, i18n } = useTranslation();

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	return (
		<>
			<SEOHead
				title={t("xrm.seo.title")}
				description={t("xrm.seo.description")}
				keywords="software CRM, aplikasi CRM, sistem CRM, aplikasi sales, aplikasi CRM Indonesia, Omniflow CRM, XRM, manajemen pengguna, RBAC, activity logging"
				type="website"
			/>
			<script type="application/ld+json">
				{JSON.stringify({
					"@context": "https://schema.org",
					"@type": "SoftwareApplication",
					name: "Omniflow CRM",
					url: `${SITE_ORIGIN}/${i18n.language}/modules/xrm`,
					description: t("xrm.seo.description"),
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser, iOS, Android",
					inLanguage: i18n.language,
					featureList: [
						t("xrm.features.mobileApp.title"),
						t("xrm.features.users.title"),
						t("xrm.features.rbac.title"),
						t("xrm.features.activityLogs.title"),
						t("xrm.features.twofa.title"),
						t("xrm.features.caching.title"),
						t("xrm.features.queue.title"),
					],
				}).replace(/</g, "\\u003c")}
			</script>

			<div className="min-h-screen bg-white">
				<HeroSection />
				<Features />
				<Screenshots />
				<Benefits />
				<CTASection />
			</div>
		</>
	);
}
