import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"digitalCard",
	"qrCode",
	"nfc",
	"analytics",
	"vcard",
	"team",
	"customDomain",
	"responsive",
];

export default function Features() {
	return <ModuleFeatures moduleKey="bizzcard" features={features} />;
}
