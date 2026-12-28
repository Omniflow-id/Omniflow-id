import "./article.css";
import {
	ArrowLeft,
	BookOpen,
	Facebook,
	Linkedin,
	Loader2,
	Twitter,
} from "lucide-react";
import { Children } from "react";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import {
	type ClientLoaderFunctionArgs,
	type LoaderFunctionArgs,
	useLoaderData,
	useLocation,
} from "react-router";
import remarkGfm from "remark-gfm";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import StructuredData from "../../components/StructuredData";
import { publishedBlog } from "../../lib/blog";
import { getBlogSnapshot } from "../../lib/blogSnapshot";
import { SITE_ORIGIN } from "../../lib/site";
import {
	blogDate,
	getCurrentLocaleFromPath,
	getLangPrefix,
	trackCTAEvent,
} from "../../lib/website";
import type { BlogPost } from "../../types/blog";
import NotFoundPage from "../NotFound";
import { articleThumbnail } from "./articleThumbnail";
import { blogCover } from "./blogCover";

interface BlogPostData {
	post: BlogPost | null;
	error: string | null;
	/** The build could not read this article; the browser tries again. */
	loading: boolean;
}

// Runs during the build, for every article the CMS lists.
export async function loader({
	params,
	request,
}: LoaderFunctionArgs): Promise<BlogPostData> {
	const locale = getCurrentLocaleFromPath(new URL(request.url).pathname);
	const post = getBlogSnapshot(locale)?.posts.get(params.slug ?? "") ?? null;
	return { post, error: null, loading: !post };
}

// Articles can change between deployments, so always ask the CMS as well.
export async function clientLoader({
	params,
	serverLoader,
}: ClientLoaderFunctionArgs): Promise<BlogPostData> {
	const locale = getCurrentLocaleFromPath(`/${params.lang}`);
	try {
		return {
			post: await publishedBlog(locale, params.slug ?? ""),
			error: null,
			loading: false,
		};
	} catch (err) {
		const built = await serverLoader<BlogPostData>().catch(() => null);
		if (built?.post) return built;
		return {
			post: null,
			error:
				err instanceof Error
					? err.message
					: "An error occurred while fetching the blog post",
			loading: false,
		};
	}
}
clientLoader.hydrate = true as const;

const shareOptions = [
	{ id: "facebook", label: "Facebook", Icon: Facebook },
	{ id: "twitter", label: "X", Icon: Twitter },
	{ id: "linkedin", label: "LinkedIn", Icon: Linkedin },
] as const;

function focusScrollableTable(container: HTMLDivElement | null) {
	if (!container) return;
	const observer = new ResizeObserver(() => {
		container.tabIndex = container.scrollWidth > container.clientWidth ? 0 : -1;
	});
	observer.observe(container);
	return () => observer.disconnect();
}

export default function BlogDetailPage() {
	const { t } = useTranslation();
	const location = useLocation();
	const currentLang = getCurrentLocaleFromPath(location.pathname);
	const langPrefix = getLangPrefix(currentLang);
	const { post, error, loading } = useLoaderData<typeof loader>();

	const handleShare = (platform: (typeof shareOptions)[number]["id"]) => {
		const shareUrl = window.location.href;
		const shareTitle = post?.title || "";
		const urls = {
			facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
			twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`,
			linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
		};

		window.open(urls[platform], "_blank", "width=600,height=400");
	};

	const handleConsultationClick = () => {
		void trackCTAEvent({
			ctaKey: "blog_detail_consultation",
			locale: currentLang,
			moduleKey: "blog",
		}).catch(() => undefined);
	};

	if (loading) {
		return (
			<>
				<SEOHead
					title={t("blog.loading")}
					description={t("blog.subtitle")}
					keywords="Blog Article, Business Insights, ERP, Technology"
					type="article"
				/>

				<div className="min-h-screen bg-white">
					<section className="section-hero">
						<div className="container-enterprise">
							<div className="text-center">
								<div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold mb-6">
									<BookOpen className="h-4 w-4 mr-2" />
									{t("blog.loading")}
								</div>
								<div className="flex items-center justify-center min-h-[200px]">
									<div className="text-center">
										<Loader2 className="h-12 w-12 animate-spin mx-auto mb-6 text-blue-600" />
										<p className="text-xl text-enterprise-secondary">
											{t("blog.loading")}
										</p>
									</div>
								</div>
							</div>
						</div>
					</section>
				</div>
			</>
		);
	}

	if (!post && !error) return <NotFoundPage />;

	if (!post) {
		return (
			<>
				<SEOHead
					title={t("blog.error.title")}
					description={t("blog.subtitle")}
					noindex
				/>

				<div data-blog-unavailable className="min-h-screen bg-white">
					<section className="section-hero">
						<div className="container-enterprise">
							<div className="text-center">
								<Link
									to={`${langPrefix}/blog`}
									className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-8 transition-colors"
								>
									<ArrowLeft className="h-4 w-4 mr-2" />
									{t("blog.backToBlog")}
								</Link>
								<div className="card-enterprise p-12 max-w-md mx-auto">
									<div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
										<BookOpen className="h-8 w-8 text-red-600" />
									</div>
									<h3 className="text-xl font-bold text-enterprise-primary mb-4">
										{t("blog.error.title")}
									</h3>
									<p className="text-enterprise-secondary mb-6">{error}</p>
									<Link to={`${langPrefix}/blog`} className="btn-primary">
										{t("blog.backToBlog")}
									</Link>
								</div>
							</div>
						</div>
					</section>
				</div>
			</>
		);
	}

	const published = blogDate(post.published_at) || blogDate(post.created_at);
	const modified = blogDate(post.updated_at) || published;
	// Some CMS entries repeat the hero title as the first Markdown heading.
	const content = post.content.replace(
		/^# +([^\r\n]+)\r?\n/,
		(line, heading) => (heading.trim() === post.title.trim() ? "" : line)
	);
	const keywords = (post.meta_keywords || "")
		.split(",")
		.map((word) => word.trim())
		.filter(Boolean);
	const {
		src: banner,
		width: bannerWidth,
		height: bannerHeight,
	} = blogCover(post);
	const shareImage = banner?.startsWith("/")
		? new URL(banner, SITE_ORIGIN).href
		: banner;
	const readingMinutes = Math.ceil(post.content.split(" ").length / 200);
	const home = `${SITE_ORIGIN}${langPrefix}`;
	const breadcrumbs = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{ name: "Omniflow.id", item: home },
			{ name: t("common.blog"), item: `${home}/blog` },
			{
				name: post.title,
				item: `${home}/blog/${encodeURIComponent(post.slug)}`,
			},
		].map((entry, index) => ({
			"@type": "ListItem",
			position: index + 1,
			...entry,
		})),
	};

	return (
		<>
			<SEOHead
				title={post.meta_title || post.title}
				description={post.meta_description}
				keywords={post.meta_keywords}
				image={shareImage}
				type="article"
				publishedTime={published}
				modifiedTime={modified}
				author={post.author_name || "Omniflow.id Team"}
				section="Business Technology"
				tags={keywords}
			/>
			<StructuredData
				type="Article"
				data={{
					headline: post.title,
					description: post.meta_description,
					image: shareImage,
					publishedTime: published,
					modifiedTime: modified,
					keywords: post.meta_keywords,
					wordCount: content.trim().split(/\s+/).length,
					content,
					section: "Business Technology",
				}}
			/>
			<JsonLd json={JSON.stringify(breadcrumbs).replace(/</g, "\\u003c")} />

			<article className="bg-white pt-16 lg:pt-18 print:pt-0">
				<header className="relative isolate bg-neutral-950 text-white print:bg-white print:text-black">
					{banner && (
						<img
							src={banner}
							width={bannerWidth}
							height={bannerHeight}
							alt=""
							fetchPriority="high"
							className="absolute inset-0 -z-10 size-full object-cover opacity-35 print:hidden"
						/>
					)}
					<div className="container-enterprise pt-6 pb-10 sm:pt-8 sm:pb-12 lg:pb-16">
						<Link
							to={`${langPrefix}/blog`}
							className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-white hover:underline focus-visible:outline-white print:hidden"
						>
							<ArrowLeft className="size-4" aria-hidden="true" />
							{t("blog.backToBlog")}
						</Link>
						<h1 className="mt-4 text-[clamp(1.625rem,8vw,1.875rem)] font-semibold leading-tight sm:text-4xl lg:mt-6 lg:text-5xl">
							{Children.map(post.title.split(/(\([^()]+\)\p{P}*)/u), (part) =>
								part.startsWith("(") ? (
									<span className="inline-block max-w-full">{part}</span>
								) : (
									part
								)
							)}
						</h1>
						{post.meta_description && (
							<p className="mt-4 max-w-5xl wrap-anywhere text-base text-neutral-100 sm:text-lg lg:text-xl print:text-inherit">
								{post.meta_description}
							</p>
						)}
						<div className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-sm text-neutral-200 print:text-inherit">
							<span className="wrap-anywhere font-semibold text-white max-[24rem]:w-full print:text-inherit">
								{post.author_name || "Omniflow.id Team"}
							</span>
							{published && (
								<time dateTime={published}>
									{new Date(published).toLocaleDateString(currentLang, {
										dateStyle: "long",
										timeZone: "UTC",
									})}
								</time>
							)}
							<span>
								<span className="sr-only">{t("blog.readingTimeLabel")} </span>
								{t("blog.minutes", { count: readingMinutes })}
							</span>
						</div>
					</div>
				</header>

				<div className="container-enterprise py-8 sm:py-12">
					<div className="mx-auto max-w-5xl">
						<div className="article-body prose prose-slate max-w-none wrap-anywhere sm:prose-lg prose-headings:font-semibold prose-headings:text-ink prose-h2:text-2xl sm:prose-h2:text-3xl prose-h3:text-xl sm:prose-h3:text-2xl prose-a:text-blue-700 hover:prose-a:text-blue-900 prose-pre:whitespace-pre-wrap prose-img:rounded-lg">
							<ReactMarkdown
								remarkPlugins={[remarkGfm]}
								rehypePlugins={banner ? [[articleThumbnail, banner]] : []}
								components={{
									pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
									table: ({ children }) => (
										<div
											ref={focusScrollableTable}
											className="my-6 overflow-x-auto print:overflow-visible"
										>
											<table>{children}</table>
										</div>
									),
								}}
							>
								{content}
							</ReactMarkdown>
						</div>

						<footer className="mt-10 flex flex-wrap items-start justify-between gap-6 border-t border-slate-200 pt-6 text-sm print:hidden">
							{keywords.length > 0 && (
								<div className="max-w-prose wrap-anywhere">
									<p className="font-semibold text-ink">
										{t("blog.relatedTopics")}
									</p>
									<p className="mt-2 text-slate-600">{keywords.join(", ")}</p>
								</div>
							)}
							<div>
								<p className="font-semibold text-ink">
									{t("blog.shareArticle")}
								</p>
								<div className="mt-1 flex gap-2">
									{shareOptions.map(({ id, label, Icon }) => (
										<button
											key={id}
											type="button"
											onClick={() => handleShare(id)}
											className="inline-flex size-11 items-center justify-center rounded-lg border border-slate-300 text-ink hover:bg-mist focus-visible:outline-blue-700"
											aria-label={`${t("blog.shareArticle")} Â· ${label}`}
										>
											<Icon className="size-5" aria-hidden="true" />
										</button>
									))}
								</div>
							</div>
						</footer>
					</div>
				</div>
			</article>

			<section className="bg-mist py-12 print:hidden">
				<div className="container-enterprise flex flex-wrap items-center justify-between gap-6">
					<div className="max-w-[65ch]">
						<h2 className="text-ink">{t("blog.cta.title")}</h2>
						<p className="mt-3 text-slate-600">{t("blog.cta.subtitle")}</p>
					</div>
					<div className="flex flex-wrap items-center gap-x-6 gap-y-2">
						<Link
							to={`${langPrefix}/contact`}
							onClick={handleConsultationClick}
							className="btn-primary"
						>
							{t("blog.cta.consultation")}
						</Link>
						<Link to={`${langPrefix}/blog`} className="directory-link">
							{t("blog.cta.readMore")}
						</Link>
					</div>
				</div>
			</section>
		</>
	);
}
