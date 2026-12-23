import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"profiles",
	"segmentation",
	"history",
	"loyalty",
	"communication",
	"analytics",
];

export default function Features() {
	return <ModuleFeatures moduleKey="customers" features={features} />;
}
