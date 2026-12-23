import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"requisition",
	"rfq",
	"vendors",
	"approvals",
	"reporting",
	"compliance",
];

export default function Features() {
	return <ModuleFeatures moduleKey="purchasing" features={features} />;
}
