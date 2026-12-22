import { PassThrough } from "node:stream";
import { createReadableStreamFromReadable } from "@react-router/node";
import { createInstance } from "i18next";
import { renderToPipeableStream } from "react-dom/server";
import { I18nextProvider } from "react-i18next";
import { type EntryContext, ServerRouter } from "react-router";
import en from "./i18n/locales/en.json";
import id from "./i18n/locales/id.json";
import zh from "./i18n/locales/zh.json";
import { i18nOptions } from "./i18n/options";
import { getCurrentLocaleFromPath } from "./lib/website";

// Runs at build time only (see react-router.config.ts); there is no server.
export default async function handleRequest(
	request: Request,
	status: number,
	headers: Headers,
	context: EntryContext
) {
	// Every page gets its own instance, so languages never mix.
	const i18n = createInstance();
	await i18n.init({
		...i18nOptions,
		lng: getCurrentLocaleFromPath(new URL(request.url).pathname),
		resources: {
			en: { translation: en, pages: {} },
			id: { translation: id, pages: {} },
			zh: { translation: zh, pages: {} },
		},
	});

	return new Promise<Response>((resolve, reject) => {
		const { pipe } = renderToPipeableStream(
			<I18nextProvider i18n={i18n}>
				<ServerRouter context={context} url={request.url} />
			</I18nextProvider>,
			{
				onAllReady() {
					const body = new PassThrough();
					headers.set("Content-Type", "text/html");
					resolve(
						new Response(createReadableStreamFromReadable(body), {
							headers,
							status,
						})
					);
					pipe(body);
				},
				onShellError: reject,
				onError: reject,
			}
		);
	});
}
