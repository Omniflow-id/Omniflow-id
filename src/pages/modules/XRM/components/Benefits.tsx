import { Award, CheckCircle, Shield, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";

const benefitKeys = ["security", "scalable", "performance", "flexible"];
const benefitIcons = [CheckCircle, CheckCircle, Shield, TrendingUp];
const benefitColors = [
	"from-blue-500 to-blue-600",
	"from-emerald-500 to-emerald-600",
	"from-purple-500 to-purple-600",
	"from-orange-500 to-orange-600",
];

export default function Benefits() {
	const { t } = useTranslation();

	return (
		<section className="section-enterprise gradient-secondary">
			<div className="container-enterprise">
				<div className="text-center mb-16">
					<div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold mb-6">
						<Award className="h-4 w-4 mr-2" />
						{t("xrm.benefits.badge")}
					</div>
					<h2 className="text-enterprise-primary mb-6">
						{t("xrm.benefits.title")}
					</h2>
					<p className="text-xl text-enterprise-secondary max-w-3xl mx-auto">
						{t("xrm.benefits.subtitle")}
					</p>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
					{benefitKeys.map((benefitKey, index) => {
						const Icon = benefitIcons[index];
						const color = benefitColors[index];
						return (
							<div
								key={benefitKey}
								className="card-enterprise p-8 text-center group"
							>
								<div
									className={`inline-flex p-4 rounded-2xl bg-gradient-to-r ${color} mb-6 group-hover:scale-110 transition-transform duration-300`}
								>
									<Icon className="h-8 w-8 text-white" />
								</div>
								<h3 className="text-3xl font-bold text-enterprise-primary mb-3">
									{t(`xrm.benefits.${benefitKey}.title`)}
								</h3>
								<p className="text-enterprise-secondary leading-relaxed">
									{t(`xrm.benefits.${benefitKey}.description`)}
								</p>
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}
