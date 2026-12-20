import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import SEOHead from "../../../components/SEOHead";
import { SITE_ORIGIN } from "../../../lib/site";
import Benefits from "./components/Benefits";
import CTASection from "./components/CTASection";
import Features from "./components/Features";
import HeroSection from "./components/HeroSection";
import Screenshots from "./components/Screenshots";

export default function ProfilexPage() {
	const { t, i18n } = useTranslation();

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	return (
		<>
			<SEOHead
				title={t("profilex.seo.title")}
				description={t("profilex.seo.description")}
				keywords="assessment center, aplikasi rekrutmen, asesmen karyawan, aplikasi assessment, tes kepribadian karyawan, Profilex, MBTI, DISC, HR assessment"
				type="website"
			/>
			<script type="application/ld+json">
				{JSON.stringify({
					"@context": "https://schema.org",
					"@type": "SoftwareApplication",
					name: "Omniflow Profilex",
					url: `${SITE_ORIGIN}/${i18n.language}/modules/profilex`,
					description: t("profilex.seo.description"),
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					inLanguage: i18n.language,
					featureList: [
						t("profilex.features.mbti.title"),
						t("profilex.features.disc.title"),
						t("profilex.features.custom.title"),
						t("profilex.features.grading.title"),
						t("profilex.features.analytics.title"),
						t("profilex.features.reports.title"),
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
