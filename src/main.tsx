import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import i18n, { ready } from "./i18n";

// Keep the prerendered page visible until its locale is available.
ready.then(() => {
	const root = document.getElementById("root");
	if (
		!root ||
		!i18n.languages.some((lang) => i18n.hasResourceBundle(lang, "translation"))
	) {
		throw new Error("Unable to initialize the page locale");
	}
	createRoot(root).render(
		<StrictMode>
			<App />
		</StrictMode>
	);
});
