import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"tracking",
	"depreciation",
	"lifecycle",
	"maintenance",
	"reports",
	"integration",
];

export default function Features() {
	return <ModuleFeatures moduleKey="assetManagement" features={features} />;
}
