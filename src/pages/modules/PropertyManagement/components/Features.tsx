import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"listings",
	"tenants",
	"leases",
	"maintenance",
	"payments",
	"reports",
];

export default function Features() {
	return <ModuleFeatures moduleKey="propertyManagement" features={features} />;
}
