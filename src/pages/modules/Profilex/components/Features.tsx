import { ModuleFeatures } from "../../ModuleFeatures";

const features = ["mbti", "disc", "custom", "grading", "analytics", "reports"];

export default function Features() {
	return <ModuleFeatures moduleKey="profilex" features={features} />;
}
