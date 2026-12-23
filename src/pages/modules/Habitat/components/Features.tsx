import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"members",
	"facilities",
	"announcements",
	"billing",
	"visitors",
	"reports",
];

export default function Features() {
	return <ModuleFeatures moduleKey="habitat" features={features} />;
}
