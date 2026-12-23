import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"contacts",
	"audio",
	"autodial",
	"analytics",
	"scripts",
	"templates",
];

export default function Features() {
	return <ModuleFeatures moduleKey="telemarketing" features={features} />;
}
