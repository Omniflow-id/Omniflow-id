export type DiscTrait = "D" | "I" | "S" | "C";

// Teks penjelasan sama dengan halaman hasil di Profilex.
export const DISC_TRAITS: Record<
	DiscTrait,
	{ name: string; focus: string; description: string }
> = {
	D: {
		name: "Dominance",
		focus: "Ketegasan dan hasil",
		description:
			"Berorientasi pada hasil cepat, berani mengambil risiko, langsung pada inti persoalan, dan menyukai tantangan.",
	},
	I: {
		name: "Influence",
		focus: "Komunikasi dan antusiasme",
		description:
			"Keahlian persuasi tinggi, antusias, komunikatif, mampu membangun jejaring kerja dan memotivasi tim.",
	},
	S: {
		name: "Steadiness",
		focus: "Konsistensi dan kerja sama",
		description:
			"Penuh kesabaran, pendengar yang baik, dapat diandalkan, loyal, serta menjaga stabilitas dan keharmonisan lingkungan kerja.",
	},
	C: {
		name: "Compliance",
		focus: "Presisi dan kualitas",
		description:
			"Mengutamakan akurasi, berpikir analitis, berpegang pada standar dan prosedur, serta cermat dalam mitigasi risiko.",
	},
};

export interface DiscAnswer {
	most_option_id: string;
	least_option_id: string;
}
export type DiscAnswers = Record<string, DiscAnswer>;
export type DiscPicks = Partial<DiscAnswer>;

export interface DiscTiming {
	deadline_at: string;
	server_now: string;
}
export interface DiscQuestion {
	question_id: string;
	options: { option_id: string; label: string }[];
}
export interface DiscExam {
	status: "in_progress";
	revision: number;
	timing: DiscTiming;
	questions: DiscQuestion[];
	answers: DiscAnswers;
}
export type DiscResult =
	| {
			outcome: "scored";
			dominant: DiscTrait;
			secondary: DiscTrait;
			scores: Record<DiscTrait, number>;
	  }
	| { outcome: "timed_out" };
export interface DiscAnalysis {
	summary: string;
	strengths: string;
	priorities: string[];
	career: string;
}
export type DiscSession =
	| DiscExam
	| { status: "ready" | "scoring" | "scoring_failed" | "expired" }
	| { status: "completed"; result: DiscResult };

export class DiscApiError extends Error {
	/** 0 berarti permintaan tidak sampai ke server. */
	status: number;
	code: string;
	retryAfterMs: number | null;

	constructor(status: number, code: string, retryAfterMs: number | null) {
		super(code);
		this.status = status;
		this.code = code;
		this.retryAfterMs = retryAfterMs;
	}
}

/** Sisa detik dari jam server dan jam monoton, jadi jam perangkat boleh salah. */
export function createCountdown(
	timing: DiscTiming,
	monotonicNow: () => number = () => performance.now()
) {
	const left = Date.parse(timing.deadline_at) - Date.parse(timing.server_now);
	const receivedAt = monotonicNow();
	return () =>
		Math.max(0, Math.ceil((left - (monotonicNow() - receivedAt)) / 1000));
}

/** Satu pernyataan tidak bisa sekaligus paling dan kurang sesuai. */
export function pickOption(
	picks: DiscPicks,
	side: keyof DiscAnswer,
	optionId: string
): DiscPicks {
	const other =
		side === "most_option_id" ? "least_option_id" : "most_option_id";
	const next: DiscPicks = { ...picks, [side]: optionId };
	if (next[other] === optionId) delete next[other];
	return next;
}

export const isComplete = (picks: DiscPicks | undefined): picks is DiscAnswer =>
	Boolean(picks?.most_option_id && picks.least_option_id);

const sameAnswer = (left?: DiscAnswer, right?: DiscAnswer) =>
	left?.most_option_id === right?.most_option_id &&
	left?.least_option_id === right?.least_option_id;

export type SaveState = "saved" | "saving" | "retrying" | "failed" | "closed";
export interface SaveBatch {
	key: string;
	revision: number;
	answers: DiscAnswers;
}

const SAVE_DELAY_MS = 500;
const RETRY_DELAY_MS = 5000;
const MAX_CONFLICTS = 3;

/** Autosave berurutan. Jawaban lokal yang belum tersimpan selalu menang atas snapshot. */
export function createAnswerSync({
	exam,
	unsaved = {},
	save,
	load,
	persist,
	onChange,
	onClosed,
}: {
	exam: Pick<DiscExam, "revision" | "answers" | "questions">;
	unsaved?: DiscAnswers;
	save: (batch: SaveBatch) => Promise<{ revision: number }>;
	load: () => Promise<DiscSession>;
	persist: (unsaved: DiscAnswers) => void;
	onChange: (answers: DiscAnswers, state: SaveState) => void;
	onClosed: () => void;
}) {
	let saved = exam.answers;
	let revision = exam.revision;
	let batch: SaveBatch | null = null;
	let timer: ReturnType<typeof setTimeout> | null = null;
	let active: Promise<number | null> | null = null;
	let state: SaveState = "saved";
	let disposed = false;

	const known = new Set(exam.questions.map(({ question_id }) => question_id));
	const stillUnsaved = (answers: DiscAnswers) =>
		Object.fromEntries(
			Object.entries(answers).filter(
				([id, answer]) => known.has(id) && !sameAnswer(answer, saved[id])
			)
		);
	let draft = stillUnsaved(unsaved);

	const emit = (next: SaveState) => {
		state = next;
		if (disposed) return;
		persist(draft);
		onChange({ ...saved, ...draft }, state);
	};
	const schedule = (delay: number) => {
		if (timer || disposed || state === "closed") return;
		timer = setTimeout(() => {
			timer = null;
			void flush();
		}, delay);
	};
	const close = () => {
		emit("closed");
		if (!disposed) onClosed();
		return null;
	};
	const waitAndRetry = (error: unknown) => {
		emit("retrying");
		schedule(
			(error instanceof DiscApiError && error.retryAfterMs) || RETRY_DELAY_MS
		);
		return null;
	};
	const retryable = (error: unknown) =>
		!(error instanceof DiscApiError) ||
		error.status === 0 ||
		error.status === 429 ||
		error.status >= 500;

	const run = async (): Promise<number | null> => {
		let conflicts = 0;
		while (batch || Object.keys(draft).length) {
			if (disposed) return null;
			batch ??= {
				key: crypto.randomUUID(),
				revision,
				answers: { ...draft },
			};
			emit("saving");
			try {
				const receipt = await save(batch);
				saved = { ...saved, ...batch.answers };
				revision = receipt.revision;
				batch = null;
				draft = stillUnsaved(draft);
			} catch (error) {
				const code = error instanceof DiscApiError ? error.code : "";
				if (code === "time_expired" || code === "attempt_closed")
					return close();
				if (
					(code === "revision_conflict" || code === "idempotency_conflict") &&
					conflicts < MAX_CONFLICTS
				) {
					conflicts += 1;
					batch = null;
					try {
						const latest = await load();
						if (latest.status !== "in_progress") return close();
						saved = latest.answers;
						revision = latest.revision;
						draft = stillUnsaved(draft);
						continue;
					} catch (loadError) {
						return waitAndRetry(loadError);
					}
				}
				// Batch yang sama dikirim ulang dengan kunci yang sama: simpannya mungkin sudah berhasil.
				if (retryable(error)) return waitAndRetry(error);
				batch = null;
				emit("failed");
				return null;
			}
		}
		emit("saved");
		return revision;
	};

	function flush(): Promise<number | null> {
		if (state === "closed" || disposed) return Promise.resolve(null);
		if (timer) clearTimeout(timer);
		timer = null;
		active ??= run().finally(() => {
			active = null;
		});
		return active;
	}

	if (Object.keys(draft).length) schedule(0);

	return {
		initialAnswers: { ...saved, ...draft } as DiscAnswers,
		edit(questionId: string, answer: DiscAnswer) {
			if (state === "closed") return;
			draft = stillUnsaved({ ...draft, [questionId]: answer });
			emit(state === "retrying" ? "retrying" : "saving");
			if (!active) schedule(SAVE_DELAY_MS);
		},
		/** Revisi terakhir bila semua jawaban sudah tersimpan, atau null. */
		flush,
		dispose() {
			disposed = true;
			if (timer) clearTimeout(timer);
			timer = null;
		},
	};
}
