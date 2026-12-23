import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"shortener",
	"analytics",
	"qrcode",
	"customDomain",
	"expiration",
	"password",
	"team",
	"security",
];

export default function Features() {
	return <ModuleFeatures moduleKey="urls" features={features} />;
}
