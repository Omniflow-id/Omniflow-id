import { ArrowDown, Minus, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

const faqKeys = [
	"difference",
	"implementation",
	"customization",
	"support",
	"security",
	"integration",
];

export default function FAQ() {
	const { t } = useTranslation();
	return (
		<section className="container-enterprise section-enterprise grid gap-6 lg:grid-cols-[1fr_1.75fr] lg:gap-16">
			<div>
				<h2 className="directory-title">{t("faq.title")}</h2>
				<a href="#contact" className="directory-link mt-3">
					{t("faq.contactExperts")}{" "}
					<ArrowDown className="size-4" aria-hidden="true" />
				</a>
			</div>
			<div className="border-t border-slate-300">
				{faqKeys.map((key) => (
					<details
						key={key}
						name="questions"
						className="group border-b border-slate-300"
					>
						<summary className="flex list-none items-center justify-between gap-6 py-5 text-base font-semibold text-ink hover:text-blue-700 group-open:text-blue-700 sm:text-lg">
							{t(`faq.questions.${key}.question`)}
							<Plus
								aria-hidden="true"
								className="size-5 shrink-0 group-open:hidden"
							/>
							<Minus
								aria-hidden="true"
								className="hidden size-5 shrink-0 group-open:block"
							/>
						</summary>
						<p className="max-w-[70ch] pb-6 text-slate-600">
							{t(`faq.questions.${key}.answer`)}
						</p>
					</details>
				))}
			</div>
		</section>
	);
}
