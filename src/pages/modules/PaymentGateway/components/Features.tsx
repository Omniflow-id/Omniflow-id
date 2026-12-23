import { ModuleFeatures } from "../../ModuleFeatures";

const features = [
	"multipleGateways",
	"paymentMethods",
	"security",
	"instantNotification",
	"transactionManagement",
	"analytics",
];

export default function Features() {
	return <ModuleFeatures moduleKey="paymentGateway" features={features} />;
}
