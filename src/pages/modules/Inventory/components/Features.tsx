import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"tracking",
	"warehouse",
	"orders",
	"forecasting",
	"reporting",
	"barcoding",
];

export default function Features() {
	return <ModuleFeatures moduleKey="inventory" features={features} />;
}
