import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"assessments",
	"questionBank",
	"questionTypes",
	"tracking",
	"bulkUpload",
	"multiTenant",
];

export default function Features() {
	return <ModuleFeatures moduleKey="lmsModule" features={features} />;
}
