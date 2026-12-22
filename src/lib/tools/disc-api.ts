import { getApiBaseUrl } from "../website";
import { DiscApiError, type DiscSession, type SaveBatch } from "./disc";

const TIMEOUT_MS = 35_000;

async function call<T>(
	path: string,
	options: {
		method?: string;
		token?: string;
		body?: unknown;
		idempotencyKey?: string;
	} = {}
): Promise<T> {
	const headers = new Headers({ Accept: "application/json" });
	if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
	if (options.body !== undefined)
		headers.set("Content-Type", "application/json");
	if (options.idempotencyKey)
		headers.set("Idempotency-Key", options.idempotencyKey);
	let response: Response;
	try {
		response = await fetch(`${getApiBaseUrl()}/api/tools/disc${path}`, {
			method: options.method ?? "GET",
			headers,
			body:
				options.body === undefined ? undefined : JSON.stringify(options.body),
			signal: AbortSignal.timeout(TIMEOUT_MS),
		});
	} catch {
		throw new DiscApiError(0, "network", null);
	}
	const payload = (await response.json().catch(() => null)) as {
		data?: T;
		error?: string;
	} | null;
	if (response.ok && payload?.data) return payload.data;
	const seconds = Number(response.headers.get("Retry-After"));
	throw new DiscApiError(
		response.ok ? 502 : response.status,
		payload?.error ?? "unknown",
		seconds > 0 ? seconds * 1000 : null
	);
}

export const registerDisc = (body: {
	name: string;
	email: string;
	consent: boolean;
	contact: boolean;
	turnstile: string;
}) => call<{ token: string }>("/sessions", { method: "POST", body });

export const readDisc = (token: string) =>
	call<DiscSession>("/session", { token });

export const startDisc = (token: string) =>
	call<DiscSession>("/session/start", { method: "POST", token });

export const saveDisc = (token: string, batch: SaveBatch) =>
	call<{ revision: number }>("/session/answers", {
		method: "PATCH",
		token,
		idempotencyKey: batch.key,
		body: { expected_revision: batch.revision, answers: batch.answers },
	});

export const submitDisc = (token: string, revision: number) =>
	call<{ status: string }>("/session/submit", {
		method: "POST",
		token,
		body: { expected_revision: revision },
	});
