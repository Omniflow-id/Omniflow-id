import {
	ArrowRight,
	ArrowUpRight,
	Calendar,
	Mail,
	MapPin,
	MessageCircle,
	Send,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { Link } from "../components/Link";
import SEOHead from "../components/SEOHead";
import { moduleCategories } from "../lib/modules";
import { getCurrentLocaleFromPath, getLangPrefix } from "../lib/website";
import { whatsappUrl } from "../lib/contactNumber";

type Page = "about" | "careers" | "support" | "privacy" | "terms" | "cookies";
type Section = {
	heading: string;
	text: string;
	link?: { href: string; label: string };
};

const agency = "https://algonetwork.id/unit/omniflow";
const textLink =
	"text-blue-700 font-semibold underline underline-offset-4 hover:text-blue-900";

function Modules({ prefix }: { prefix: string }) {
	const { t } = useTranslation();
	return (
		<section className="py-12 lg:py-16">
			<h2 className="mb-8 text-enterprise-primary">
				{t("footerPages.modules")}
			</h2>
			<div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
				{moduleCategories.map(({ key, modules }) => (
					<div key={key} className="border-t border-blue-200 py-5">
						<h3 className="mb-3 text-lg text-slate-900">
							{t(`navigation.categories.${key}.label`)}
						</h3>
						<ul>
							{modules.map(({ slug, titleKey }) => (
								<li key={slug}>
									<Link
										className="inline-block py-2 text-slate-700 hover:text-blue-700 hover:underline"
										to={`${prefix}/modules/${slug}`}
									>
										{t(titleKey)}
									</Link>
								</li>
							))}
						</ul>
					</div>
				))}
			</div>
		</section>
	);
}

function Policy({
	page,
	email,
}: {
	page: "privacy" | "terms" | "cookies";
	email: string;
}) {
	const { t } = useTranslation();
	const sections = t(`footerPages.${page}.sections`, {
		returnObjects: true,
	}) as Section[];
	return (
		<div className="grid items-start gap-10 py-12 lg:grid-cols-[1fr_3fr] lg:gap-20 lg:py-16">
			<nav
				aria-label={t("footerPages.contents")}
				className="lg:sticky lg:top-28"
			>
				<h2 className="mb-3 text-lg text-slate-900">
					{t("footerPages.contents")}
				</h2>
				{sections.map(({ heading }, index) => (
					<a
						key={heading}
						href={`#section-${index + 1}`}
						className="block border-l-2 border-blue-100 py-2 pl-4 text-slate-700 hover:border-blue-600 hover:text-blue-700"
					>
						{heading}
					</a>
				))}
			</nav>
			<article className="max-w-3xl space-y-10 text-slate-700">
				{sections.map(({ heading, text, link }, index) => (
					<section
						key={heading}
						id={`section-${index + 1}`}
						className="scroll-mt-6"
					>
						<h2 className="mb-3 text-2xl text-slate-900">{heading}</h2>
						<p className="leading-7">{text}</p>
						{link && (
							<a className={`${textLink} mt-3 inline-block`} href={link.href}>
								{link.label}
							</a>
						)}
					</section>
				))}
				<p className="border-t border-slate-200 pt-6">
					{t("footerPages.questions")}{" "}
					<a className={textLink} href={`mailto:${email}`}>
						{email}
					</a>
				</p>
			</article>
		</div>
	);
}

export default function FooterPage() {
	const { t } = useTranslation();
	const location = useLocation();
	const prefix = getLangPrefix(getCurrentLocaleFromPath(location.pathname));
	const page = location.pathname.split("/")[2] as Page;
	const title = t(`footerPages.${page}.title`);
	const description = t(`footerPages.${page}.description`);
	const email = t("contact.info.email.details");
	const isPolicy = page === "privacy" || page === "terms" || page === "cookies";
	const channels = [
		{
			key: "whatsapp",
			icon: MessageCircle,
			href: whatsappUrl(t("footerPages.whatsappMessage", { page: title })),
			label: "WhatsApp · +62 821 2560 9413",
		},
		{ key: "email", icon: Mail, href: `mailto:${email}`, label: email },
		{
			key: "form",
			icon: Send,
			href: `${prefix}/contact`,
			label: t("footerPages.form"),
		},
		{
			key: "consultation",
			icon: Calendar,
			href: `${prefix}/consultation`,
			label: t("footerPages.consultation"),
		},
	];

	return (
		<>
			<SEOHead
				title={title}
				description={t(`footerPages.${page}.seoDescription`, description)}
				type="website"
			/>
			<section className="section-hero pb-12 lg:pb-16">
				<div className="container-enterprise">
					<h1 className="max-w-4xl text-balance text-enterprise-primary">
						{title}
					</h1>
					<p className="mt-6 max-w-3xl text-lg leading-8 text-slate-700 md:text-xl">
						{description}
					</p>
					{isPolicy && (
						<time
							dateTime={page === "terms" ? "2026-12-22" : "2026-12-28"}
							className="mt-5 block text-sm font-medium text-slate-600"
						>
							{t(
								page === "terms"
									? "footerPages.terms.updated"
									: "footerPages.updated"
							)}
						</time>
					)}
					{page === "about" && (
						<div className="mt-8 flex flex-col gap-4 sm:flex-row">
							<Link to={`${prefix}/contact`} className="btn-primary">
								{t("footerPages.form")}
								<ArrowRight className="ml-2 h-5 w-5" />
							</Link>
							<Link to={`${prefix}/consultation`} className="btn-secondary">
								{t("footerPages.consultation")}
							</Link>
						</div>
					)}
				</div>
			</section>
			<div className="container-enterprise">
				{page === "about" && (
					<section className="grid gap-8 border-b border-slate-200 py-12 lg:grid-cols-2 lg:gap-16">
						<div>
							<h2 className="mb-4 text-2xl text-slate-900">
								{t("footerPages.about.operator")}
							</h2>
							<p className="mb-4 max-w-xl text-slate-700">
								{t("footerPages.about.company")}
							</p>
							<a href={agency} className={textLink}>
								{t("footerPages.about.unit")}
								<ArrowUpRight className="ml-1 inline h-4 w-4" />
							</a>
						</div>
						<div className="flex items-start gap-3">
							<MapPin className="mt-1 h-6 w-6 shrink-0 text-blue-700" />
							<div>
								<h2 className="mb-4 text-2xl text-slate-900">
									{t("contact.office.address")}
								</h2>
								<address className="whitespace-pre-line not-italic leading-7 text-slate-700">
									{t("contact.office.addressDetails")}
								</address>
							</div>
						</div>
					</section>
				)}
				{page === "careers" && (
					<section className="max-w-2xl py-14 lg:py-20">
						<h2 className="mb-5 text-enterprise-primary">
							{t("footerPages.careers.apply")}
						</h2>
						<p className="text-lg text-slate-700">
							{t("footerPages.careers.instructions")}
						</p>
						<a
							className="btn-primary mt-7 gap-2 px-5"
							href={`mailto:${email}?subject=${encodeURIComponent("Lamaran – ")}`}
						>
							<Mail className="h-5 w-5" />
							{email}
						</a>
					</section>
				)}
				{page === "support" && (
					<div className="grid gap-x-14 pt-8 md:grid-cols-2">
						{channels.map(({ key, icon: Icon, href, label }) => (
							<a
								key={key}
								href={href}
								className="group flex items-start gap-4 border-b border-slate-200 py-7"
							>
								<Icon className="mt-1 h-6 w-6 shrink-0 text-blue-700" />
								<div className="grow">
									<h2 className="text-lg font-semibold text-blue-700 group-hover:underline">
										{label}
									</h2>
									<p className="mt-2 text-slate-700">
										{t(`footerPages.support.${key}`)}
									</p>
								</div>
								<ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-blue-700" />
							</a>
						))}
					</div>
				)}
				{(page === "about" || page === "support") && (
					<Modules prefix={prefix} />
				)}
				{isPolicy && <Policy page={page} email={email} />}
			</div>
		</>
	);
}
