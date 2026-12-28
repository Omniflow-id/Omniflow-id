import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";

interface FaqItem {
	q: string;
	a: string;
	link?: { to: string; label: string };
}

export default function ModuleFaq({ moduleKey }: { moduleKey: string }) {
	const { t } = useTranslation();
	const items = t(`${moduleKey}.faq.items`, {
		returnObjects: true,
		defaultValue: [],
	}) as unknown as FaqItem[];
	if (!Array.isArray(items) || items.length === 0) return null;

	return (
		<section className="bg-white">
			<JsonLd
				json={JSON.stringify({
					"@context": "https://schema.org",
					"@type": "FAQPage",
					mainEntity: items.map(({ q, a }) => ({
						"@type": "Question",
						name: q,
						acceptedAnswer: { "@type": "Answer", text: a },
					})),
				}).replace(/</g, "\\u003c")}
			/>
			<div className="container-enterprise section-enterprise grid gap-7 lg:grid-cols-[1fr_1.75fr] lg:gap-16">
				<h2 className="directory-title">{t(`${moduleKey}.faq.title`)}</h2>
				<div className="border-t border-slate-300">
					{items.map(({ q, a, link }, index) => (
						<details
							key={q}
							open={index === 0}
							className="group border-b border-slate-300"
						>
							<summary className="flex list-none items-center justify-between gap-4 py-5 text-lg font-semibold text-ink hover:text-blue-700 group-open:text-blue-700">
								<h3 className="text-lg font-semibold text-inherit">{q}</h3>
								<ChevronDown
									aria-hidden="true"
									className="size-5 shrink-0 group-open:rotate-180"
								/>
							</summary>
							<div className="max-w-[65ch] pb-6 text-slate-700">
								<p>{a}</p>
								{link && (
									<Link to={link.to} className="directory-link mt-2">
										{link.label}
									</Link>
								)}
							</div>
						</details>
					))}
				</div>
			</div>
		</section>
	);
}
