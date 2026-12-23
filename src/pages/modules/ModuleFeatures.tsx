import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

type Feature = {
	title: string;
	heading?: ReactNode;
	description: string;
	benefits?: string[];
};

export function FeatureList({
	title,
	subtitle,
	items,
	children,
}: {
	title: string;
	subtitle: string;
	items: Feature[];
	children?: ReactNode;
}) {
	return (
		<section className="container-enterprise section-enterprise" id="features">
			<h2 className="directory-title max-w-[32ch]">{title}</h2>
			<p className="mt-4 max-w-[65ch] text-slate-600 md:text-lg">{subtitle}</p>
			{children}
			<dl className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
				{items.map(({ title, heading, description, benefits }) => (
					<div
						key={title}
						className="grid gap-x-8 gap-y-2 py-6 md:grid-cols-[1fr_2fr]"
					>
						<dt className="text-xl font-semibold tracking-tight text-ink">
							{heading ?? title}
						</dt>
						<dd
							className={
								benefits?.length
									? "grid gap-x-8 gap-y-3 lg:grid-cols-[1.2fr_1fr]"
									: ""
							}
						>
							<p className="max-w-[65ch] text-slate-700">{description}</p>
							{benefits?.length ? (
								<ul className="ml-5 list-disc space-y-1 text-[0.9375rem] text-slate-600 marker:text-blue-700">
									{benefits.map((benefit) => (
										<li key={benefit}>{benefit}</li>
									))}
								</ul>
							) : null}
						</dd>
					</div>
				))}
			</dl>
		</section>
	);
}

export function ModuleFeatures({
	moduleKey,
	features,
	children,
}: {
	moduleKey: string;
	features: string[];
	children?: ReactNode;
}) {
	const { t } = useTranslation();
	const group = `${moduleKey}.features`;
	const items = features.map((feature) => {
		const key = `${group}.${feature}`;
		const benefits = t(`${key}.benefits`, {
			returnObjects: true,
			defaultValue: [],
		});
		return {
			title: t(`${key}.title`),
			description: t(`${key}.description`),
			benefits: Array.isArray(benefits) ? benefits : [],
		};
	});
	return (
		<FeatureList
			title={t(`${group}.title`)}
			subtitle={t(`${group}.subtitle`)}
			items={items}
		>
			{children}
		</FeatureList>
	);
}
