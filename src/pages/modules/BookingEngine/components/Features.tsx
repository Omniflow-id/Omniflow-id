import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"online",
	"calendar",
	"resources",
	"payments",
	"notifications",
	"analytics",
];

export default function Features() {
	return <ModuleFeatures moduleKey="bookingEngine" features={features} />;
}
