import { getApiBaseUrl } from "../website";
import {
	type DiscAnalysis,
	DiscApiError,
	type DiscSession,
	type SaveBatch,
} from "./disc";

const TIMEOUT_MS = 35_000;
const REPORT_TIMEOUT_MS = 70_000;

interface CallOptions {
	method?: string;
	token?: string;
	body?: unknown;
	idempotencyKey?: string;
	timeout?: number;
}

async function send(path: string, options: CallOptions = {}) {
	const headers = new Headers({ Accept: "application/json" });
	if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
	if (options.body !== undefined)
		headers.set("Content-Type", "application/json");
	if (options.idempotencyKey)
		headers.set("Idempotency-Key", options.idempotencyKey);
	try {
		return await fetch(`${getApiBaseUrl()}/api/tools/disc${path}`, {
			method: options.method ?? "GET",
			headers,
			body:
				options.body === undefined ? undefined : JSON.stringify(options.body),
			signal: AbortSignal.timeout(options.timeout ?? TIMEOUT_MS),
		});
	} catch {
		throw new DiscApiError(0, "network", null);
	}
}

async function call<T>(path: string, options?: CallOptions): Promise<T> {
	const response = await send(path, options);
	const payload = (await response.json().catch(() => null)) as {
		data?: T;
		error?: string;
	} | null;
	if (response.ok && payload?.data) return payload.data;
	throw failure(response, payload?.error);
}

function failure(response: Response, code?: string) {
	const seconds = Number(response.headers.get("Retry-After"));
	return new DiscApiError(
		response.ok ? 502 : response.status,
		code ?? "unknown",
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

export const analyzeDisc = (token: string) =>
	call<DiscAnalysis>("/session/analysis", {
		method: "POST",
		token,
		timeout: REPORT_TIMEOUT_MS,
	});

export async function readDiscPdf(token: string) {
	const response = await send("/session/report", {
		token,
		timeout: REPORT_TIMEOUT_MS,
	});
	if (!response.ok) throw failure(response);
	try {
		return await response.blob();
	} catch {
		throw new DiscApiError(0, "network", null);
	}
}
