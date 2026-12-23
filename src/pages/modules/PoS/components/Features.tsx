import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"posSystem",
	"inventory",
	"payment",
	"receipts",
	"offline",
	"multiStore",
];

export default function Features() {
	return <ModuleFeatures moduleKey="pos" features={features} />;
}
