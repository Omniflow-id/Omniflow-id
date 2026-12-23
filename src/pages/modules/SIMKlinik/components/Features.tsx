import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"patients",
	"appointments",
	"records",
	"pharmacy",
	"billing",
	"doctors",
];

export default function Features() {
	return <ModuleFeatures moduleKey="simklinik" features={features} />;
}
