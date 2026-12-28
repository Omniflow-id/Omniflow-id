import { useTranslation } from "react-i18next";

export default function ModulePrice({
	moduleKey,
	className,
}: {
	moduleKey: string;
	className: string;
}) {
	const { t } = useTranslation();
	const rows = moduleKey === "xrm" ? ["module", "whatsapp"] : ["module"];

	return (
		<section id="price" aria-labelledby="price-title" className={className}>
			<div className="container-enterprise section-enterprise grid gap-7 lg:grid-cols-[1fr_1.75fr] lg:gap-16">
				<h2 id="price-title" className="directory-title">
					{t("modulesPage.price.title")}
				</h2>
				<dl className="border-t border-slate-300">
					{rows.map((row) => (
						<div
							key={row}
							className="grid gap-x-10 gap-y-2 border-b border-slate-300 py-5 sm:grid-cols-2"
						>
							<dt className="text-lg font-semibold text-ink">
								{t(`modulesPage.price.${row}.label`)}
								<span className="mt-1 block text-blue-700 tabular-nums">
									{t(`modulesPage.price.${row}.from`)}
								</span>
							</dt>
							<dd className="text-slate-700">
								{t(`modulesPage.price.${row}.scope`)}
							</dd>
						</div>
					))}
				</dl>
			</div>
		</section>
	);
}
