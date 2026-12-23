import { ArrowDown, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { getModuleById, type ModuleId } from "../lib/moduleCatalog";
import { getCurrentLocaleFromPath } from "../lib/website";
import { Link } from "./Link";

const featured: ModuleId[] = [
	"sales",
	"inventory",
	"pos",
	"accounting",
	"hris",
	"analytics",
];

function ModuleMap({ prefix }: { prefix: string }) {
	const { t } = useTranslation();

	return (
		<nav aria-label={t("navigation.modules")} className="module-map">
			<svg
				aria-hidden="true"
				viewBox="0 0 600 360"
				preserveAspectRatio="none"
				fill="none"
				stroke="currentColor"
				className="absolute inset-0 size-full text-blue-300"
				strokeWidth="1.5"
			>
				<path d="M100 60 H154 Q174 60 188 74 L245 131 Q259 145 278 145 H322 Q341 145 355 131 L412 74 Q426 60 446 60 H500 M100 180 H500 M100 300 H154 Q174 300 188 286 L245 229 Q259 215 278 215 H322 Q341 215 355 229 L412 286 Q426 300 446 300 H500" />
			</svg>
			<div className="relative col-start-2 row-start-2 flex size-16 items-center justify-center justify-self-center rounded-2xl bg-white min-[440px]:size-20 md:size-24">
				<img
					src="/logomark-blue.svg"
					width="764"
					height="650"
					alt="Omniflow"
					className="w-2/3"
				/>
			</div>
			{featured.map((slug) => {
				const item = getModuleById(slug);
				if (!item) return null;
				const Icon = item.icon;
				return (
					<Link
						key={slug}
						to={`${prefix}/modules/${slug}`}
						className="map-link"
					>
						<Icon aria-hidden="true" className="size-5 shrink-0 sm:size-6" />
						<span>{t(`hero.links.${slug}`)}</span>
					</Link>
				);
			})}
		</nav>
	);
}

export default function Hero() {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const prefix = `/${getCurrentLocaleFromPath(pathname)}`;

	return (
		<section className="home-hero">
			<div className="container-enterprise grid items-center gap-8 lg:grid-cols-[1fr_1.12fr] lg:gap-12">
				<div>
					<h1 className="max-w-[15ch] text-[clamp(2.5rem,5.35vw,4.875rem)]">
						{t("hero.title")}
					</h1>
					<p className="mt-5 max-w-[47ch] text-[1.0625rem] text-blue-50 md:text-xl">
						{t("hero.subtitle")}
					</p>
					<div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 md:mt-9">
						<Link
							to={`${prefix}/contact`}
							state={{ subject: "demo" }}
							className="btn-cta-light gap-2"
						>
							{t("common.scheduleDemo")}{" "}
							<ArrowRight className="size-[1.125rem]" aria-hidden="true" />
						</Link>
						<a
							href="#modules"
							className="inline-flex min-h-12 items-center gap-2 font-semibold hover:underline"
						>
							{t("hero.viewModules")}{" "}
							<ArrowDown className="size-[1.125rem]" aria-hidden="true" />
						</a>
					</div>
				</div>
				<ModuleMap prefix={prefix} />
			</div>
		</section>
	);
}
