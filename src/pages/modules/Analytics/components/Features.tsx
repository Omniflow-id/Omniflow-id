import { useTranslation } from "react-i18next";
import { FeatureList } from "../../ModuleFeatures";

const services = [
	["bca", "BCA"],
	["orderonline", "OrderOnline"],
	["majoo", "Majoo"],
	["moka", "Moka"],
	["shopee", "Shopee"],
	["custom", "API"],
];

export default function Features() {
	const { t } = useTranslation();
	const items = services.map(([id, title]) => {
		const key = `analytics.integrations.${id}`;
		return {
			title,
			description: t(`${key}.desc`),
			benefits: [t(`${key}.b1`), t(`${key}.b2`), t(`${key}.b3`)],
		};
	});
	return (
		<FeatureList
			title={t("analytics.features.title")}
			subtitle={t("analytics.features.subtitle")}
			items={items}
		/>
	);
}
