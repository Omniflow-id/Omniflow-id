import { ArrowDown, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { Link } from "../../components/Link";
import type { ModuleId } from "../../lib/moduleCatalog";
import { getCurrentLocaleFromPath } from "../../lib/website";

interface ModuleHeroProps {
	title: string;
	subtitle: string;
	illustration: ModuleId;
	demoId?: string;
}

export default function ModuleHero({
	title,
	subtitle,
	illustration,
	demoId,
}: ModuleHeroProps) {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const [failed, setFailed] = useState<ModuleId | null>(null);
	const showImage = failed !== illustration;

	return (
		<header className="catalog-top bg-white">
			<div
				className={`container-enterprise grid items-center gap-8 ${showImage ? "lg:grid-cols-[1.1fr_1fr] lg:gap-16" : ""}`}
			>
				<div>
					<h1>{title}</h1>
					<p>{subtitle}</p>
					<div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
						<Link
							id={demoId}
							state={{ subject: "demo" }}
							className="btn-primary gap-2"
							to={`/${getCurrentLocaleFromPath(pathname)}/contact`}
						>
							{t("common.scheduleDemo")}
							<ArrowRight aria-hidden="true" className="size-4" />
						</Link>
						<div className="flex flex-wrap items-center gap-x-6 gap-y-2">
							<a className="directory-link" href="#features">
								{t("modulesPage.viewFeatures")}
								<ArrowDown aria-hidden="true" className="size-4" />
							</a>
							<a className="directory-link" href="#price">
								{t("modulesPage.price.view")}
								<ArrowDown aria-hidden="true" className="size-4" />
							</a>
						</div>
					</div>
				</div>
				{showImage && (
					<img
						width={1344}
						height={896}
						src={`/modules/${illustration}-1344.avif`}
						srcSet={`/modules/${illustration}-768.avif 768w, /modules/${illustration}-1344.avif 1344w`}
						sizes="(min-width: 1280px) 580px, (min-width: 1024px) 45vw, 95vw"
						alt=""
						onError={() => setFailed(illustration)}
						className="h-auto w-full"
					/>
				)}
			</div>
		</header>
	);
}
