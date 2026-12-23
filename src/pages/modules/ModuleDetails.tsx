import { ArrowRight, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { Link } from "../../components/Link";
import { getCurrentLocaleFromPath, trackCTAEvent } from "../../lib/website";

interface ModuleDetailsProps {
	moduleKey: string;
	benefits: string[];
	examples?: string[];
}

interface Testimonial {
	quote: string;
	author: string;
	position?: string;
	role?: string;
	company: string;
}

function ModuleExamples({
	moduleKey,
	examples,
}: {
	moduleKey: string;
	examples: string[];
}) {
	const { t } = useTranslation();
	return (
		<section className="bg-mist">
			<div className="container-enterprise section-enterprise grid gap-7 lg:grid-cols-[1fr_1.75fr] lg:gap-16">
				<h2 className="directory-title">{t("modulesPage.examples")}</h2>
				<div className="border-t border-slate-300">
					{examples.map((example, index) => {
						const key = `${moduleKey}.screenshots.${example}`;
						const tasks = t(`${key}.features`, {
							returnObjects: true,
							defaultValue: [],
						});
						return (
							<details
								key={example}
								open={index === 0}
								className="group border-b border-slate-300"
							>
								<summary className="flex list-none items-center justify-between gap-4 py-5 text-lg font-semibold text-ink hover:text-blue-700 group-open:text-blue-700">
									{t(`${key}.title`)}
									<ChevronDown
										aria-hidden="true"
										className="size-5 shrink-0 group-open:rotate-180"
									/>
								</summary>
								<div className="pb-6 text-slate-700">
									<p className="max-w-[65ch]">{t(`${key}.description`)}</p>
									{Array.isArray(tasks) && tasks.length > 0 && (
										<ul className="mt-4 ml-5 grid list-disc gap-x-8 gap-y-1 marker:text-blue-700 sm:grid-cols-2">
											{tasks.map((task) => (
												<li key={task}>{task}</li>
											))}
										</ul>
									)}
								</div>
							</details>
						);
					})}
				</div>
			</div>
		</section>
	);
}

function CustomerQuotes({ moduleKey }: { moduleKey: string }) {
	const { t } = useTranslation();
	const items = t<
		string,
		{ returnObjects: true; defaultValue: [] },
		Testimonial[]
	>(`${moduleKey}.testimonials.items`, {
		returnObjects: true,
		defaultValue: [],
	});
	if (!Array.isArray(items) || items.length === 0) return null;
	return (
		<section className="container-enterprise border-t border-slate-200 py-12 lg:py-16">
			<h2 className="text-2xl font-semibold text-ink">
				{t("modulesPage.customers")}
			</h2>
			<div className="mt-7 grid gap-8 md:grid-cols-3 lg:gap-12">
				{items.map(({ author, quote, position, role, company }) => (
					<figure key={author} className="flex flex-col justify-between gap-4">
						<blockquote className="text-base leading-relaxed text-slate-700">
							“{quote}”
						</blockquote>
						<figcaption className="text-sm text-slate-600">
							<span className="block font-semibold text-ink">{author}</span>
							{[position ?? role, company].filter(Boolean).join(", ")}
						</figcaption>
					</figure>
				))}
			</div>
		</section>
	);
}

export function ModuleContact({ moduleKey }: { moduleKey: string }) {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const locale = getCurrentLocaleFromPath(pathname);
	const getStarted = moduleKey === "accounting" || moduleKey === "xrm";
	const track = (action: string) => {
		void trackCTAEvent({
			ctaKey: `${moduleKey}_cta_${action}`,
			locale,
			moduleKey,
		}).catch(() => undefined);
	};
	return (
		<section className="bg-blue-700 text-white">
			<div className="container-enterprise flex flex-wrap items-center justify-between gap-7 py-12 lg:py-16">
				<div className="max-w-[65ch]">
					<h2 className="text-white">{t("modulesPage.demoTitle")}</h2>
					<p className="mt-3 text-blue-50">{t("modulesPage.demoIntro")}</p>
				</div>
				<div className="flex flex-wrap items-center gap-3">
					<Link
						to={`/${locale}/contact`}
						state={{ subject: "demo" }}
						id={
							moduleKey === "analytics"
								? "cta-schedule-demo-analytics"
								: undefined
						}
						className="btn-cta-light gap-2"
						onClick={() => track("schedule_demo")}
					>
						{t("common.scheduleDemo")}{" "}
						<ArrowRight aria-hidden="true" className="size-4" />
					</Link>
					<Link
						to={`/${locale}/contact`}
						state={{ subject: "sales" }}
						id={
							moduleKey === "analytics"
								? "cta-contact-sales-analytics"
								: undefined
						}
						className="btn-cta-outline"
						onClick={() => track(getStarted ? "get_started" : "contact_sales")}
					>
						{getStarted
							? t(`${moduleKey}.cta.getStarted`)
							: t("common.contactSales")}
					</Link>
				</div>
			</div>
		</section>
	);
}

export default function ModuleDetails({
	moduleKey,
	benefits,
	examples,
}: ModuleDetailsProps) {
	const { t } = useTranslation();
	const group = `${moduleKey}.benefits`;
	return (
		<>
			{examples && <ModuleExamples moduleKey={moduleKey} examples={examples} />}
			<section className={examples ? "bg-white" : "bg-mist"}>
				<div className="container-enterprise section-enterprise grid gap-7 lg:grid-cols-[1fr_1.75fr] lg:gap-16">
					<div>
						<h2 className="directory-title">{t(`${group}.title`)}</h2>
						<p className="mt-4 max-w-[55ch] text-slate-600">
							{t(`${group}.subtitle`)}
						</p>
					</div>
					<dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
						{benefits.map((id) => (
							<div key={id} className="border-t border-slate-300 pt-4">
								<dt className="text-lg font-semibold text-ink">
									{t(`${group}.${id}.title`)}
								</dt>
								<dd className="mt-2 text-slate-600">
									{t(`${group}.${id}.description`)}
								</dd>
							</div>
						))}
					</dl>
				</div>
			</section>
			<CustomerQuotes moduleKey={moduleKey} />
			<ModuleContact moduleKey={moduleKey} />
		</>
	);
}
