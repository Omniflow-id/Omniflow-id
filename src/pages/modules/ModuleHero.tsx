import { ArrowDown, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { Link } from "../../components/Link";
import { getCurrentLocaleFromPath } from "../../lib/website";

interface ModuleHeroProps {
	title: string;
	subtitle: string;
	image?: string;
	illustration?: string;
	demoId?: string;
}

export default function ModuleHero({
	title,
	subtitle,
	image,
	illustration,
	demoId,
}: ModuleHeroProps) {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const [failed, setFailed] = useState(false);
	const showImage = Boolean(illustration || image) && !failed;

	return (
		<header className={illustration ? "catalog-top bg-white" : "catalog-top"}>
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
						width={illustration ? 1344 : 800}
						height={illustration ? 896 : 500}
						src={illustration ? `/modules/${illustration}-1344.avif` : image}
						srcSet={
							illustration
								? `/modules/${illustration}-768.avif 768w, /modules/${illustration}-1344.avif 1344w`
								: undefined
						}
						sizes={
							illustration
								? "(min-width: 1280px) 580px, (min-width: 1024px) 45vw, 95vw"
								: undefined
						}
						alt=""
						onError={() => setFailed(true)}
						className={
							illustration
								? "h-auto w-full"
								: "aspect-[16/9] h-auto w-full rounded-xl bg-slate-200 object-cover lg:aspect-[8/5]"
						}
					/>
				)}
			</div>
		</header>
	);
}
