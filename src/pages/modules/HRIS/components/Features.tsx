import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"recruitment",
	"records",
	"leave",
	"performance",
	"attendance",
	"compliance",
];

export default function Features() {
	return <ModuleFeatures moduleKey="hris" features={features} />;
}
