// Matches no route, so the app renders NotFoundPage; its HTML becomes
// dist/404.html.
export const NOT_FOUND_PATH = "/en/__not-found__";

// React Router rejects a build in which the article route has no pages, which
// happens when the CMS is down. Built then, and never published.
export const EMPTY_BLOG_PATH = "/en/blog/__empty__";
