// During development use the source JSON directly. The production plugin
// in vite.config.ts replaces this map with per-namespace asset URLs.
const files = import.meta.glob<string>("./locales/*.json", {
	query: "?url",
	import: "default",
	eager: true,
});
const urls: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) {
	const lang = path.split("/").pop()?.split(".")[0];
	urls[`${lang}-translation`] = url;
	urls[`${lang}-pages`] = url;
}
export default urls;
