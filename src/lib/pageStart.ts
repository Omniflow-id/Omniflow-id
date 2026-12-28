import type { TagWindow } from "./pageEvents";

const HOST = /^(?:www\.)?omniflow\.id$/;
const CONTAINER = "GTM-N8FBW3LD";
// EEA, United Kingdom and Switzerland.
const REGION =
	"AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH";
const ADS_OFF = {
	ad_storage: "denied",
	ad_user_data: "denied",
	ad_personalization: "denied",
};

export function startPage() {
	if (!HOST.test(window.location.hostname)) return;
	const page = window as TagWindow;
	if (
		document.querySelector(
			`script[src="https://www.googletagmanager.com/gtm.js?id=${CONTAINER}"]`
		)
	)
		return;
	page.dataLayer ??= [];
	const layer = page.dataLayer;

	function consent(..._command: [string, string, Record<string, unknown>]) {
		// biome-ignore lint/complexity/noArguments: Google ignores consent commands sent as a plain array.
		layer.push(arguments);
	}
	consent("consent", "default", { ...ADS_OFF, analytics_storage: "granted" });
	consent("consent", "default", {
		...ADS_OFF,
		analytics_storage: "denied",
		region: REGION.split(" "),
	});

	layer.push({ "gtm.start": Date.now(), event: "gtm.js" });
	const script = document.createElement("script");
	script.async = true;
	script.src = `https://www.googletagmanager.com/gtm.js?id=${CONTAINER}`;
	document.head.append(script);
}
