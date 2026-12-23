import { Cable } from "lucide-react";
import { useTranslation } from "react-i18next";
import { FeatureList } from "../../ModuleFeatures";

const services = [
	["bca", "BCA", "/logos/bca.svg", 120],
	["orderonline", "OrderOnline", "/logos/orderonline.png", 144],
	["majoo", "Majoo", "/logos/majoo.webp", 102],
	["moka", "Moka", "/logos/moka.png", 98],
	["shopee", "Shopee", "/logos/shopee.png", 118],
	["custom", "API"],
] as const;

export default function Features() {
	const { t } = useTranslation();
	const items = services.map(([id, title, src, width]) => {
		const key = `analytics.integrations.${id}`;
		return {
			title,
			heading: src ? (
				<img
					src={src}
					width={width}
					height="48"
					className="h-12 object-contain object-left"
					alt={title}
				/>
			) : (
				<span className="inline-flex h-12 items-center gap-2.5">
					<Cable aria-hidden="true" className="size-6 text-blue-700" />
					{title}
				</span>
			),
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
