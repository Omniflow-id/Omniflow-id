import { BookOpen, Loader2, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
	type ClientLoaderFunctionArgs,
	type LoaderFunctionArgs,
	useLoaderData,
	useLocation,
} from "react-router";
import { CatalogHeader } from "../../components/Catalog";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import StructuredData from "../../components/StructuredData";
import { publishedBlogs, summarize } from "../../lib/blog";
import { getBlogSnapshot } from "../../lib/blogSnapshot";
import { SITE_ORIGIN } from "../../lib/site";
import {
	getCurrentLocaleFromPath,
	getLangPrefix,
	trackCTAEvent,
} from "../../lib/website";
import type { BlogSummary } from "../../types/blog";
import BlogCard from "./components/BlogCard";

interface BlogListData {
	/** Null without an error means the articles are still loading. */
	posts: BlogSummary[] | null;
	error: string | null;
}

// Runs during the build. Without CMS data the browser loads the list.
export async function loader({
	request,
}: LoaderFunctionArgs): Promise<BlogListData> {
	const locale = getCurrentLocaleFromPath(new URL(request.url).pathname);
	const list = getBlogSnapshot(locale)?.list;
	return { posts: list?.map(summarize) ?? null, error: null };
}

// Articles can change between deployments, so always ask the CMS as well.
export async function clientLoader({
	params,
	serverLoader,
}: ClientLoaderFunctionArgs): Promise<BlogListData> {
	const locale = getCurrentLocaleFromPath(`/${params.lang}`);
	try {
		return {
			posts: [...(await publishedBlogs(locale)).values()].map(summarize),
			error: null,
		};
	} catch (err) {
		const built = await serverLoader<BlogListData>().catch(() => null);
		if (built?.posts) return built;
		return {
			posts: null,
			error:
				err instanceof Error
					? err.message
					: "An error occurred while fetching blogs",
		};
	}
}
clientLoader.hydrate = true as const;

export default function BlogPage() {
	const { t } = useTranslation();
	const location = useLocation();
	const currentLang = getCurrentLocaleFromPath(location.pathname);
	const langPrefix = getLangPrefix(currentLang);
	const { posts, error } = useLoaderData<typeof loader>();

	const handleScheduleDemoClick = () => {
		void trackCTAEvent({
			ctaKey: "blog_listing_schedule_demo",
			locale: currentLang,
			moduleKey: "blog",
		}).catch(() => undefined);
	};

	if (!posts && !error) {
		return (
			<>
				<SEOHead
					title={t("blog.title")}
					description={t("blog.subtitle")}
					keywords="Business Blog, ERP Insights, Technology Trends, Enterprise Solutions, Digital Transformation, HRIS Tips"
					type="website"
				/>

				<div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
					<div className="flex items-center justify-center min-h-screen">
						<div className="text-center">
							<div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
								<Loader2 className="h-8 w-8 animate-spin text-blue-600" />
							</div>
							<h3 className="text-xl font-semibold text-gray-900 mb-2">
								{t("blog.loading")}
							</h3>
							<p className="text-gray-600">{t("blog.loadingDescription")}</p>
						</div>
					</div>
				</div>
			</>
		);
	}

	if (!posts) {
		return (
			<>
				<SEOHead
					title={t("blog.title")}
					description={t("blog.subtitle")}
					keywords="Business Blog, ERP Insights, Technology Trends, Enterprise Solutions, Digital Transformation, HRIS Tips"
					type="website"
				/>

				<div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
					<div className="flex items-center justify-center min-h-screen">
						<div className="text-center max-w-md">
							<div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
								<BookOpen className="h-8 w-8 text-red-600" />
							</div>
							<h3 className="text-xl font-semibold text-gray-900 mb-2">
								{t("blog.error.title")}
							</h3>
							<p className="text-gray-600 mb-6">{error}</p>
							<button
								type="button"
								onClick={() => window.location.reload()}
								className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors font-semibold"
							>
								{t("blog.error.tryAgain")}
							</button>
						</div>
					</div>
				</div>
			</>
		);
	}

	return (
		<>
			<SEOHead
				title={t("blog.title")}
				description={t("blog.subtitle")}
				keywords="Business Blog, ERP Insights, Technology Trends, Enterprise Solutions, Digital Transformation, HRIS Tips, Business Management, Software Reviews"
				type="website"
			/>
			<StructuredData
				type="WebSite"
				data={{
					mainEntity: {
						"@type": "Blog",
						name: t("blog.title"),
						description: t("blog.subtitle"),
						url: `${SITE_ORIGIN}${langPrefix}/blog`,
						author: {
							"@type": "Organization",
							name: "Omniflow.id",
						},
					},
				}}
			/>

			<CatalogHeader page="blog" />
			<section
				data-blog-index
				className="container-enterprise section-enterprise"
			>
				{posts.length === 0 ? (
					<div className="py-10 text-center">
						<Search
							className="mx-auto mb-4 size-7 text-blue-700"
							aria-hidden="true"
						/>
						<h2 className="text-2xl text-ink">{t("blog.comingSoon.title")}</h2>
						<p className="mt-3 text-slate-600">
							{t("blog.comingSoon.message")}
						</p>
					</div>
				) : (
					<>
						<BlogCard post={posts[0]} featured />
						{posts.length > 1 && (
							<div className="mt-10 grid gap-x-8 gap-y-12 border-t border-slate-200 pt-10 sm:grid-cols-2 lg:grid-cols-3">
								{posts.slice(1).map((post) => (
									<BlogCard key={post.id} post={post} />
								))}
							</div>
						)}
					</>
				)}
			</section>
			<section className="bg-mist py-12">
				<div className="container-enterprise flex flex-wrap items-center justify-between gap-6">
					<div className="max-w-[65ch]">
						<h2 className="text-ink">{t("blog.cta.title")}</h2>
						<p className="mt-3 text-slate-600">{t("blog.cta.subtitle")}</p>
					</div>
					<div className="flex flex-wrap items-center gap-x-6 gap-y-2">
						<Link
							to={`${langPrefix}/contact`}
							onClick={handleScheduleDemoClick}
							className="btn-primary"
						>
							{t("blog.cta.consultation")}
						</Link>
						<Link to={`${langPrefix}/modules`} className="directory-link">
							{t("navigation.exploreAll")}
						</Link>
					</div>
				</div>
			</section>
		</>
	);
}
