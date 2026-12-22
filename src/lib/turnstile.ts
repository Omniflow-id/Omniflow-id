const SCRIPT_URL =
	"https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

// Kunci uji publik Cloudflare, hanya untuk server pengembangan.
export const TURNSTILE_SITE_KEY: string =
	import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() ||
	(import.meta.env.DEV ? "1x00000000000000000000AA" : "");

interface Turnstile {
	render(element: HTMLElement, options: Record<string, unknown>): string;
	reset(id: string): void;
	remove(id: string): void;
}

const api = () => (window as { turnstile?: Turnstile }).turnstile;
let loading: Promise<void> | null = null;

function loadScript() {
	if (api()) return Promise.resolve();
	loading ??= new Promise<void>((resolve, reject) => {
		const script = document.createElement("script");
		script.src = SCRIPT_URL;
		script.async = true;
		script.onload = () => resolve();
		script.onerror = () => {
			loading = null;
			script.remove();
			reject(new Error("turnstile"));
		};
		document.head.append(script);
	});
	return loading;
}

export function mountTurnstile(
	element: HTMLElement,
	onToken: (token: string) => void,
	onError: () => void
) {
	let id: string | undefined;
	let removed = false;
	loadScript().then(() => {
		if (removed) return;
		id = api()?.render(element, {
			sitekey: TURNSTILE_SITE_KEY,
			language: "id",
			theme: "light",
			// Ukuran fleksibel butuh lebar minimal 300 px.
			size: element.clientWidth < 300 ? "compact" : "flexible",
			callback: onToken,
			"expired-callback": () => onToken(""),
			"error-callback": onError,
		});
	}, onError);
	return {
		reset() {
			if (id) api()?.reset(id);
		},
		remove() {
			removed = true;
			if (id) api()?.remove(id);
		},
	};
}
