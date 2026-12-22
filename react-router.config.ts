import type { Config } from "@react-router/dev/config";
import { finishBuild } from "./scripts/finish-build.ts";
import { readBlogSnapshots } from "./scripts/read-blog.ts";
import routes from "./scripts/routes.cjs";
import { EMPTY_BLOG_PATH, NOT_FOUND_PATH } from "./scripts/site-files.ts";
import { getBlogSnapshots, setBlogSnapshots } from "./src/lib/blogSnapshot.ts";

// A static site: every page becomes an HTML file during the build.
export default {
	appDirectory: "src",
	ssr: false,
	async prerender() {
		const blog = getBlogSnapshots() ?? (await readBlogSnapshots());
		setBlogSnapshots(blog);

		const articles = Object.entries(blog).flatMap(([lang, { posts }]) =>
			[...posts.keys()].map((slug) => `/${lang}/blog/${slug}`)
		);

		return [
			...routes.getPrerenderPaths(),
			...(articles.length ? articles : [EMPTY_BLOG_PATH]),
			NOT_FOUND_PATH,
		];
	},
	async buildEnd() {
		const blog = getBlogSnapshots();
		if (!blog) throw new Error("Blog articles were not read");
		await finishBuild(blog);
	},
} satisfies Config;
