// Public origin used in canonical, hreflang, og:url and JSON-LD.
// Never derive this from window.location: the prerender step runs on
// http://127.0.0.1, and that origin would be baked into the static HTML.
export const SITE_ORIGIN = (
	import.meta.env.VITE_SITE_URL?.trim() || "https://omniflow.id"
).replace(/\/$/, "");

export const OFFICE_ADDRESS = {
	"@type": "PostalAddress",
	streetAddress: "Jl. Letjen S. Parman No. 28",
	addressLocality: "Grogol Petamburan, Jakarta Barat",
	postalCode: "11470",
	addressCountry: "ID",
};
