import { useEffect } from "react";
import { useNavigation } from "react-router";

const KEY = "pending-navigation";

/**
 * React Router reloads the current page when a page file is missing, which
 * happens to visitors who still have the site open after a new deployment.
 * Remember where they were going, so the reload can take them there.
 */
export function useRememberNavigation() {
	const { location } = useNavigation();
	const target = location
		? location.pathname + location.search + location.hash
		: null;

	useEffect(() => {
		try {
			if (target) sessionStorage.setItem(KEY, target);
			else sessionStorage.removeItem(KEY);
		} catch {
			// Without storage the visitor only has to click again.
		}
	}, [target]);
}

/** True when the browser is leaving for the remembered page. */
export function resumeNavigation() {
	try {
		const target = sessionStorage.getItem(KEY);
		// Removed first, so a page that keeps failing cannot cause a loop.
		sessionStorage.removeItem(KEY);
		const [entry] = performance.getEntriesByType(
			"navigation"
		) as PerformanceNavigationTiming[];
		if (!target || entry?.type !== "reload") return false;
		window.location.replace(target);
		return true;
	} catch {
		return false;
	}
}
