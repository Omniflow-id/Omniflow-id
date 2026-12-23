import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"projects",
	"investors",
	"distribution",
	"kyc",
	"documents",
	"transactions",
];

export default function Features() {
	return <ModuleFeatures moduleKey="ecf" features={features} />;
}
