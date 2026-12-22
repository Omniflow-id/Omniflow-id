import { ArrowRight, CheckCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { Link } from "../../../../components/Link";
import {
	getCurrentLocaleFromPath,
	getLangPrefix,
	trackCTAEvent,
} from "../../../../lib/website";

export default function CTASection() {
	const { t } = useTranslation();
	const location = useLocation();
	const currentLang = getCurrentLocaleFromPath(location.pathname);
	const langPrefix = getLangPrefix(currentLang);

	const handlePrimaryCTA = () => {
		void trackCTAEvent({
			ctaKey: "profilex_cta_schedule_demo",
			locale: currentLang,
			moduleKey: "profilex",
		}).catch(() => undefined);
	};

	const handleSecondaryCTA = () => {
		void trackCTAEvent({
			ctaKey: "profilex_cta_contact_sales",
			locale: currentLang,
			moduleKey: "profilex",
		}).catch(() => undefined);
	};

	return (
		<section className="section-enterprise gradient-dark text-white">
			<div className="container-enterprise">
				<div className="max-w-3xl">
					<div className="inline-flex items-center px-4 py-2 bg-blue-800 text-blue-100 rounded-full text-sm font-semibold mb-6">
						<CheckCircle className="h-4 w-4 mr-2" />
						{t("profilex.cta.badge")}
					</div>
					<h2 className="text-white mb-6">{t("profilex.cta.title")}</h2>
					<p className="text-blue-100 mb-8 text-xl leading-relaxed">
						{t("profilex.cta.subtitle")}
					</p>
					<div className="flex flex-col sm:flex-row gap-4">
						<Link
							to={`${langPrefix}/contact`}
							onClick={handlePrimaryCTA}
							className="btn-cta-light group"
						>
							{t("profilex.cta.scheduleDemo")}
							<ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
						</Link>
						<Link
							to={`${langPrefix}/contact`}
							onClick={handleSecondaryCTA}
							className="btn-cta-outline"
						>
							{t("profilex.cta.contactSales")}
						</Link>
					</div>
				</div>
			</div>
		</section>
	);
}
