import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"pipeline",
	"leads",
	"deals",
	"forecasting",
	"mobile",
	"integration",
];

export default function Features() {
	return <ModuleFeatures moduleKey="sales" features={features} />;
}
