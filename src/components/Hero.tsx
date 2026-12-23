import { preload } from "react-dom";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { analyticsSources } from "../lib/analyticsSources";
import { moduleSlugs } from "../lib/moduleCatalog";
import { getCurrentLocaleFromPath } from "../lib/website";
import { Link } from "./Link";

export default function Hero() {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const locale = getCurrentLocaleFromPath(pathname);

	preload("/fonts/manrope-latin.woff2", {
		as: "font",
		type: "font/woff2",
		crossOrigin: "anonymous",
	});

	return (
		<section className="home-hero">
			<div className="container-enterprise">
				<div className="grid items-center gap-8 pt-10 pb-8 md:grid-cols-[1fr_1.15fr] md:py-16 xl:gap-12">
					<div>
						<h1 className="heading-1">{t("hero.title")}</h1>
						<p className="body-3 mt-6 max-w-[680px] text-neutral-600">
							{t("hero.subtitle")}
						</p>
						<div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 sm:mt-8 sm:gap-x-6">
							<Link
								to={`/${locale}/contact`}
								state={{ subject: "demo" }}
								className="button-md rounded-lg bg-ink px-3 py-2 text-white hover:bg-blue-800"
							>
								{t("hero.demo")}
							</Link>
							<a
								href="#modules"
								className="title-4 inline-flex min-h-12 items-center text-ink underline decoration-neutral-300 underline-offset-4 hover:text-blue-800 hover:decoration-current"
							>
								{t("hero.viewModules", { count: moduleSlugs.length })}
							</a>
						</div>
					</div>
					<img
						src="/coffee-shop-1344.avif"
						srcSet="/coffee-shop-768.avif 768w, /coffee-shop-1344.avif 1344w"
						sizes="(min-width: 1296px) 616px, (min-width: 768px) 49vw, (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2.5rem)"
						width="1344"
						height="896"
						fetchPriority="high"
						alt={t("hero.illustration")}
						className="w-full"
					/>
				</div>
				<div className="flex flex-col items-center gap-4 border-y border-neutral-200 py-6 lg:flex-row lg:gap-8 lg:py-8 xl:gap-16">
					<p className="title-4 text-neutral-600">{t("hero.integrations")}</p>
					<ul className="grid w-full max-w-md grid-cols-6 items-center justify-items-center gap-4 sm:flex sm:max-w-none sm:justify-between lg:flex-1">
						{analyticsSources.map(([id, name, src, width]) => (
							<li key={id} className="col-span-2 min-w-0 nth-4:col-start-2">
								<img
									src={src}
									alt={name}
									width={width}
									height="40"
									className="h-8 max-w-full object-contain md:h-10"
								/>
							</li>
						))}
					</ul>
				</div>
			</div>
		</section>
	);
}
