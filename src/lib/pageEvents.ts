// Ad blockers drop files named "tracking" or "whatsapp", which would stop the whole page from loading.
type Params = Record<string, string>;
export type TagWindow = Window & {
	dataLayer?: unknown[];
	gtag?: (...args: unknown[]) => void;
};

const WHATSAPP = /^(?:wa\.me|api\.whatsapp\.com)$/;
const CONTACT = /^\/(?:en|id|zh)\/(?:contact|consultation)\/?$/;
const MODULE = /^\/(?:en|id|zh)\/modules\/[^/]+\/?$/;

export function track(event: string, params: Params) {
	const page = window as TagWindow;
	const data = { page_path: window.location.pathname, ...params };
	page.dataLayer ??= [];
	page.dataLayer.push({ event, ...data });
	page.gtag?.("event", event, data);
}

function place(link: Element) {
	const area = link.closest<HTMLElement>(
		"[data-track-location], header, nav, footer, aside, section"
	);
	return (
		area?.dataset.trackLocation ||
		area?.id ||
		area?.getAttribute("aria-labelledby") ||
		area?.tagName.toLowerCase() ||
		"page"
	);
}

export function clickEvent(link: HTMLAnchorElement): [string, Params] | null {
	const cta_location = place(link);
	if (WHATSAPP.test(link.hostname)) {
		const label =
			link.dataset.trackLabel ||
			link.getAttribute("aria-label") ||
			link.textContent ||
			"";
		return [
			"wa_click",
			{
				cta_location,
				cta_label: label.replace(/\s+/g, " ").trim().slice(0, 80),
			},
		];
	}
	const own = link.hostname === window.location.hostname;
	const inMenu = Boolean(link.closest("nav, footer"));
	if (
		own &&
		!link.hreflang &&
		(CONTACT.test(link.pathname) || (!inMenu && MODULE.test(link.pathname)))
	) {
		return ["cta_click", { cta_location, destination: link.pathname }];
	}
	return null;
}

export function startTracking() {
	// Capture runs before the router changes the address.
	document.addEventListener(
		"click",
		(event) => {
			const link =
				event.target instanceof Element
					? event.target.closest<HTMLAnchorElement>("a[href]")
					: null;
			const found = link && clickEvent(link);
			if (found) track(...found);
		},
		{ capture: true }
	);
}
