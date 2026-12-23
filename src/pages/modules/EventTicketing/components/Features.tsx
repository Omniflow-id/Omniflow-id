import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"events",
	"checkin",
	"attendees",
	"payments",
	"communications",
	"analytics",
];

export default function Features() {
	return <ModuleFeatures moduleKey="eventTicketing" features={features} />;
}
