import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"generalLedger",
	"chartOfAccounts",
	"accountsPayable",
	"accountsReceivable",
	"invoicing",
	"reports",
];

export default function Features() {
	return <ModuleFeatures moduleKey="accounting" features={features} />;
}
