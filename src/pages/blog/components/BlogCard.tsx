import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { Link } from "../../../components/Link";
import { blogDate, getCurrentLocaleFromPath } from "../../../lib/website";
import type { BlogSummary } from "../../../types/blog";
import { blogCover } from "../blogCover";

export default function BlogCard({
	post,
	featured = false,
}: {
	post: BlogSummary;
	featured?: boolean;
}) {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const locale = getCurrentLocaleFromPath(pathname);
	const published = blogDate(post.published_at) || blogDate(post.created_at);
	const cover = blogCover(post);
	const tag = post.meta_keywords?.split(",")[0]?.trim();

	return (
		<Link
			data-blog-post
			to={`/${locale}/blog/${post.slug}`}
			className="group block min-w-0"
		>
			<article
				className={`grid gap-5 ${featured ? "items-center md:grid-cols-2 md:gap-10" : ""}`}
			>
				{cover.src && (
					<img
						src={cover.src}
						alt=""
						loading={featured ? "eager" : "lazy"}
						width={cover.width}
						height={cover.height}
						className="aspect-video h-auto w-full rounded-xl bg-mist object-cover"
					/>
				)}
				<div className={featured && !cover.src ? "md:col-span-full" : ""}>
					<div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-slate-600">
						{published && (
							<time dateTime={published}>
								{new Date(published).toLocaleDateString(locale, {
									dateStyle: "medium",
									timeZone: "UTC",
								})}
							</time>
						)}
						{post.reading_minutes > 0 && (
							<span>{t("blog.minutes", { count: post.reading_minutes })}</span>
						)}
						{tag && (
							<span className="wrap-anywhere font-semibold text-blue-700">
								{tag}
							</span>
						)}
					</div>
					<h2
						className={`mt-3 font-semibold text-ink transition-colors group-hover:text-blue-700 ${featured ? "text-2xl md:text-4xl" : "text-xl"}`}
					>
						{post.title}
					</h2>
					<p className="mt-3 max-w-[65ch] wrap-anywhere text-slate-600">
						{post.meta_description || post.excerpt}
					</p>
					<span className="mt-4 inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-blue-700 group-hover:underline">
						{t("common.readMore")}{" "}
						<ArrowRight className="size-4" aria-hidden="true" />
					</span>
				</div>
			</article>
		</Link>
	);
}
