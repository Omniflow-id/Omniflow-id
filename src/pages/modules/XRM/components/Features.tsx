import { useTranslation } from "react-i18next";
import { Link } from "../../../../components/Link";
import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"mobileApp",
	"users",
	"rbac",
	"activityLogs",
	"twofa",
	"caching",
	"queue",
];

export default function Features() {
	const { t, i18n } = useTranslation();
	return (
		<ModuleFeatures moduleKey="xrm" features={features}>
			{i18n.language === "id" && (
				<Link to="/id/blog/crm-adalah" className="directory-link mt-3">
					{t("xrm.crmGuide")}
				</Link>
			)}
		</ModuleFeatures>
	);
}
