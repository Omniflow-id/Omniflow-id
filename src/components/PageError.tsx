import { useTranslation } from "react-i18next";

export default function PageError() {
	const { t, i18n } = useTranslation();

	return (
		<section
			role="alert"
			data-page-error
			className="flex min-h-[70vh] items-center px-6 pt-28 pb-16"
		>
			<div className="mx-auto max-w-lg text-center">
				<h1 className="text-2xl font-bold text-slate-900">
					{t("common.pageErrorTitle")}
				</h1>
				<p className="mt-2 text-slate-600">{t("common.pageErrorText")}</p>
				<div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
					<button
						type="button"
						onClick={() => window.location.reload()}
						className="min-h-11 rounded-md bg-blue-700 px-5 font-semibold text-white hover:bg-blue-800"
					>
						{t("common.reload")}
					</button>
					{/* A full page load also picks up the latest deployment. */}
					<a
						href={`/${i18n.language}`}
						className="inline-flex min-h-11 items-center font-semibold text-blue-700 hover:underline"
					>
						{t("common.home")}
					</a>
				</div>
			</div>
		</section>
	);
}
