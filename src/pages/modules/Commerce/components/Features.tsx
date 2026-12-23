import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"products",
	"inventory",
	"orders",
	"payments",
	"reports",
	"analytics",
];

export default function Features() {
	return <ModuleFeatures moduleKey="commerce" features={features} />;
}
