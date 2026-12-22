import { ArrowRight, CheckCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "../../../../components/Link";

export default function HeroSection() {
	const { t, i18n } = useTranslation();

	return (
		<section className="section-hero overflow-hidden">
			<div className="container-enterprise">
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
					<div className="space-y-8 animate-fade-in-left">
						<div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
							<CheckCircle className="h-4 w-4 mr-2" />
							{t("xrm.hero.badge")}
						</div>

						<h1 className="text-enterprise-primary">{t("xrm.hero.title")}</h1>

						<p className="text-xl text-enterprise-secondary max-w-2xl">
							{t("xrm.hero.subtitle")}
						</p>

						<div className="flex flex-col sm:flex-row gap-4">
							<Link
								to={`/${i18n.language}/contact`}
								className="btn-primary group"
							>
								{t("xrm.cta.getStarted")}
								<ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
							</Link>
							<Link
								to={`/${i18n.language}/contact`}
								className="btn-secondary group"
							>
								{t("xrm.cta.scheduleDemo")}
							</Link>
						</div>
					</div>

					<div className="relative animate-fade-in-right">
						<div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-indigo-700/20 rounded-3xl transform rotate-3"></div>
						<img
							src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800"
							alt="XRM Dashboard Interface"
							className="relative rounded-3xl shadow-enterprise-lg"
							width={800}
							height={533}
							fetchPriority="high"
						/>
					</div>
				</div>
			</div>
		</section>
	);
}
