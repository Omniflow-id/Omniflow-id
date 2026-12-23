import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"predictive",
	"automation",
	"nlp",
	"vision",
	"recommendation",
	"reports",
];

export default function Features() {
	return <ModuleFeatures moduleKey="ai" features={features} />;
}
