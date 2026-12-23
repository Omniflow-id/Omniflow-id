import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"tickets",
	"multichannel",
	"sla",
	"knowledge",
	"collaboration",
	"reports",
];

export default function Features() {
	return <ModuleFeatures moduleKey="helpdesk" features={features} />;
}
