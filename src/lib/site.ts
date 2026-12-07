// Public origin used in canonical, hreflang, og:url and JSON-LD.
// Never derive this from window.location: the prerender step runs on
// http://127.0.0.1, and that origin would be baked into the static HTML.
export const SITE_ORIGIN = (
	import.meta.env.VITE_SITE_URL?.trim() || "https://omniflow.id"
).replace(/\/$/, "");
