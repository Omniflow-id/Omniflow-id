import "./index.css";
import type { ReactNode } from "react";
import { preload } from "react-dom";
import {
	Links,
	Outlet,
	Scripts,
	ScrollRestoration,
	useLocation,
} from "react-router";
import Footer from "./components/Footer";
import Header from "./components/Header";
import JsonLd from "./components/JsonLd";
import PageError from "./components/PageError";
import { DefaultHead, organizationJsonLd } from "./components/SEOHead";
import translationFiles from "./i18n/assets";
import { needsPageTranslations } from "./i18n/pages";
import { useRememberNavigation } from "./lib/resumeNavigation";
import { getCurrentLocaleFromPath } from "./lib/website";

// Runs before React: sends addresses without a language to the visitor's own.
const LANGUAGE_SCRIPT = `(() => {
	const locales = ["en", "id", "zh"];
	const path = window.location.pathname;
	const current = path.match(/^\\/(en|id|zh)(?=\\/|$)/);
	if (current) {
		document.documentElement.lang = current[1];
		return;
	}
	let saved = null;
	try { saved = localStorage.getItem("i18nextLng"); } catch {}
	const browser = navigator.language.split("-")[0];
	const target = locales.includes(saved) ? saved : locales.includes(browser) ? browser : "en";
	document.documentElement.lang = target;
	window.history.replaceState(null, "", "/" + target + (path === "/" ? "" : path) + window.location.search + window.location.hash);
})();`;

const CRITICAL_CSS = `body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Roboto','Oxygen','Ubuntu','Cantarell',sans-serif;margin:0;padding:0;background-color:#fff;color:#1f2937}`;

/** Lets the browser fetch the translations together with the scripts. */
function preloadTranslations(pathname: string) {
	// The shell in dist/index.html does not know the language yet.
	const language = pathname.match(/^\/(en|id|zh)(?:\/|$)/)?.[1];
	if (!language) return;
	const namespaces = needsPageTranslations(pathname)
		? ["translation", "pages"]
		: ["translation"];
	for (const namespace of namespaces) {
		preload(translationFiles[`${language}-${namespace}`], {
			as: "fetch",
			crossOrigin: "anonymous",
			fetchPriority: "low",
		});
	}
}

export function Layout({ children }: { children: ReactNode }) {
	const { pathname } = useLocation();
	if (import.meta.env.SSR) preloadTranslations(pathname);

	return (
		<html
			lang={getCurrentLocaleFromPath(pathname)}
			dir="ltr"
			suppressHydrationWarning
		>
			<head>
				<meta charSet="UTF-8" />
				<link rel="icon" type="image/svg+xml" href="/logomark-blue.svg" />
				<meta name="viewport" content="width=device-width, initial-scale=1.0" />
				<link rel="preconnect" href="https://images.unsplash.com" />
				<link rel="dns-prefetch" href="//images.unsplash.com" />
				<JsonLd json={organizationJsonLd} />
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: constant script without user input
					dangerouslySetInnerHTML={{ __html: LANGUAGE_SCRIPT }}
				/>
				<link
					rel="preload"
					href="/logo-blue.svg"
					as="image"
					type="image/svg+xml"
				/>
				<style
					// biome-ignore lint/security/noDangerouslySetInnerHtml: constant styles without user input
					dangerouslySetInnerHTML={{ __html: CRITICAL_CSS }}
				/>
				<Links />
			</head>
			<body>
				{children}
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	);
}

export default function App() {
	const { pathname } = useLocation();
	useRememberNavigation();

	return (
		<div className="min-h-screen bg-white">
			<Header key={pathname} />
			<main id="main-content" tabIndex={-1} className="focus:outline-none">
				<Outlet />
			</main>
			<Footer />
		</div>
	);
}

// Content of dist/index.html, the shell for addresses without their own file.
export function HydrateFallback() {
	return (
		<>
			<DefaultHead />
			<div
				className="flex min-h-screen items-center justify-center"
				aria-busy="true"
			>
				<div className="h-8 w-8 animate-spin rounded-full border-[3px] border-gray-200 border-t-blue-500" />
			</div>
			<noscript>
				<div style={{ textAlign: "center", padding: 50 }}>
					<strong>Omniflow.id</strong>
					<p>
						Pilih bahasa / Choose language:{" "}
						<a href="/id">Bahasa Indonesia</a> · <a href="/en">English</a> ·{" "}
						<a href="/zh">中文</a>
					</p>
					<p>
						<a href="mailto:contact@omniflow.id">Contact us directly</a> if you
						need assistance.
					</p>
				</div>
			</noscript>
		</>
	);
}

export function ErrorBoundary() {
	return (
		<main>
			<PageError />
		</main>
	);
}
