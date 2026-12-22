import {
	type FormEvent,
	type ReactNode,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { Link } from "../../components/Link";
import {
	createAnswerSync,
	createCountdown,
	DISC_TRAITS,
	type DiscAnswer,
	type DiscAnswers,
	DiscApiError,
	type DiscExam,
	type DiscPicks,
	type DiscResult,
	type DiscSession,
	isComplete,
	pickOption,
	type SaveState,
} from "../../lib/tools/disc";
import {
	readDisc,
	registerDisc,
	saveDisc,
	startDisc,
	submitDisc,
} from "../../lib/tools/disc-api";
import { mountTurnstile, TURNSTILE_SITE_KEY } from "../../lib/turnstile";
import { ToolForm, ToolResult, ToolWorkspace } from "./ToolLayout";

const STORAGE_KEY = "omniflow-tes-disc";

interface Stored {
	token: string;
	unsaved: DiscAnswers;
}

function readStored(): Stored | null {
	try {
		const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
		return typeof value?.token === "string"
			? { token: value.token, unsaved: value.unsaved ?? {} }
			: null;
	} catch {
		return null;
	}
}

function writeStored(value: Stored | null) {
	try {
		if (value) localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
		else localStorage.removeItem(STORAGE_KEY);
	} catch {
		// Penyimpanan browser diblokir: tes tetap jalan selama tab terbuka.
	}
}

function waitText(ms: number | null) {
	if (!ms) return "beberapa menit lagi";
	const minutes = Math.ceil(ms / 60_000);
	return minutes < 60
		? `${minutes} menit lagi`
		: `${Math.ceil(minutes / 60)} jam lagi`;
}

function errorText(error: unknown) {
	if (!(error instanceof DiscApiError) || error.status === 0)
		return "Server tidak terjangkau. Periksa koneksi internet, lalu coba lagi.";
	if (error.code === "test_limit")
		return `Batas jumlah tes sudah tercapai. Coba ${waitText(error.retryAfterMs)}.`;
	if (error.code === "verification_failed")
		return "Verifikasi keamanan gagal. Ulangi verifikasi, lalu kirim lagi.";
	if (error.code === "invalid_form")
		return "Periksa nama, email, dan persetujuan Anda.";
	return `Tes sedang tidak bisa dibuka. Coba ${waitText(error.retryAfterMs)}.`;
}

export default function DiscTest() {
	const [token, setToken] = useState<string | null>(null);
	const [session, setSession] = useState<DiscSession | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);
	const polls = useRef(0);

	const reset = useCallback((message: string | null = null) => {
		writeStored(null);
		setToken(null);
		setSession(null);
		setError(null);
		setNotice(message);
	}, []);

	const refresh = useCallback(
		async (current: string) => {
			setError(null);
			try {
				setSession(await readDisc(current));
			} catch (cause) {
				if (cause instanceof DiscApiError && cause.status === 404)
					reset("Sesi tes sebelumnya sudah berakhir. Anda bisa mulai lagi.");
				else setError(errorText(cause));
			}
		},
		[reset]
	);

	useEffect(() => {
		const stored = readStored();
		if (!stored) return;
		setToken(stored.token);
		void refresh(stored.token);
	}, [refresh]);

	useEffect(() => {
		if (!token || session?.status !== "scoring") {
			polls.current = 0;
			return;
		}
		polls.current += 1;
		const delay = polls.current < 4 ? 4000 : polls.current < 15 ? 8000 : 20_000;
		const timer = setTimeout(async () => {
			try {
				setSession(await readDisc(token));
			} catch {
				setSession({ status: "scoring" });
			}
		}, delay);
		return () => clearTimeout(timer);
	}, [token, session]);

	const finish = useCallback(async () => {
		if (!token) return;
		// Setelah tenggat, submit menutup percobaan memakai jawaban yang tersimpan.
		await submitDisc(token, 0).catch(() => null);
		setSession({ status: "scoring" });
	}, [token]);

	if (!token)
		return (
			<DiscForm
				notice={notice}
				onRegistered={(next) => {
					writeStored({ token: next, unsaved: {} });
					setNotice(null);
					setToken(next);
					setSession({ status: "ready" });
				}}
			/>
		);

	if (error)
		return (
			<Panel title="Tes belum bisa dimuat">
				<p role="alert">{error}</p>
				<button
					type="button"
					className="tool-btn-primary mt-4"
					onClick={() => void refresh(token)}
				>
					Muat lagi
				</button>
			</Panel>
		);

	if (!session)
		return (
			<Panel title="Memuat tes Anda">
				<output className="block">
					Mengambil jawaban yang sudah tersimpan.
				</output>
			</Panel>
		);

	switch (session.status) {
		case "ready":
			return <DiscReady token={token} onStarted={setSession} />;
		case "in_progress":
			return (
				<DiscExamView
					token={token}
					exam={session}
					onSession={setSession}
					onClosed={finish}
				/>
			);
		case "scoring":
			return (
				<Panel title="Jawaban terkirim">
					<output className="block">
						Profilex sedang menghitung hasil Anda. Biasanya kurang dari satu
						menit, dan hasilnya muncul di halaman ini.
					</output>
				</Panel>
			);
		case "completed":
			return <DiscResultView result={session.result} onReset={reset} />;
		case "expired":
			return (
				<Panel title="Sesi tes sudah berakhir">
					<p>Undangan tes ini tidak berlaku lagi.</p>
					<ResetButton onReset={reset}>Mulai tes baru</ResetButton>
				</Panel>
			);
		default:
			return (
				<Panel title="Hasil gagal dihitung">
					<p>
						Jawaban Anda sudah masuk, tetapi hasilnya belum bisa dihitung.{" "}
						<Link to="/id/contact" className="tool-link">
							Hubungi kami
						</Link>{" "}
						dengan email yang Anda pakai untuk tes ini.
					</p>
					<ResetButton onReset={reset}>Mulai tes baru</ResetButton>
				</Panel>
			);
	}
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
	const heading = useRef<HTMLHeadingElement>(null);
	useEffect(() => heading.current?.focus(), []);
	return (
		<section className="tool-panel p-4 sm:p-6">
			<h2 ref={heading} tabIndex={-1} className="outline-none">
				{title}
			</h2>
			<div className="mt-2 max-w-2xl">{children}</div>
		</section>
	);
}

function ResetButton({
	onReset,
	children,
}: {
	onReset: () => void;
	children: ReactNode;
}) {
	return (
		<button type="button" className="tool-btn mt-4" onClick={() => onReset()}>
			{children}
		</button>
	);
}

function Instructions() {
	return (
		<ul className="mt-2 list-disc space-y-2 pl-5">
			<li>Ada 24 soal. Setiap soal berisi empat pernyataan.</li>
			<li>
				Pilih satu yang paling sesuai dan satu yang kurang sesuai dengan diri
				Anda.
			</li>
			<li>Waktunya 30 menit dan terus berjalan sejak Anda menekan Mulai.</li>
			<li>
				Jawaban tersimpan otomatis. Bila halaman tertutup, buka lagi di browser
				yang sama.
			</li>
		</ul>
	);
}

function DiscForm({
	notice,
	onRegistered,
}: {
	notice: string | null;
	onRegistered: (token: string) => void;
}) {
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [consent, setConsent] = useState(false);
	const [contact, setContact] = useState(false);
	const [challenge, setChallenge] = useState("");
	const [sending, setSending] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const box = useRef<HTMLDivElement>(null);
	const widget = useRef<ReturnType<typeof mountTurnstile> | null>(null);

	useEffect(() => {
		if (!box.current || !TURNSTILE_SITE_KEY) return;
		const mounted = mountTurnstile(box.current, setChallenge, () =>
			setError(
				"Verifikasi keamanan tidak bisa dimuat. Matikan pemblokir skrip untuk halaman ini, lalu muat ulang."
			)
		);
		widget.current = mounted;
		return () => mounted.remove();
	}, []);

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		if (sending) return;
		if (!challenge) {
			setError("Tunggu verifikasi keamanan selesai, lalu kirim lagi.");
			return;
		}
		setSending(true);
		setError(null);
		try {
			const { token } = await registerDisc({
				name,
				email,
				consent,
				contact,
				turnstile: challenge,
			});
			onRegistered(token);
		} catch (cause) {
			setError(errorText(cause));
			setSending(false);
			setChallenge("");
			widget.current?.reset();
		}
	};

	return (
		<ToolWorkspace>
			<ToolForm
				privacy={
					<>
						Nama, email, dan jawaban dikirim ke server kami.{" "}
						<Link to="/id/privacy" className="tool-link">
							Kebijakan privasi
						</Link>
					</>
				}
			>
				<form onSubmit={submit} aria-labelledby="disc-daftar">
					<h2 id="disc-daftar">Isi data untuk memulai</h2>
					{notice && <output className="block tool-note">{notice}</output>}
					<div className="mt-3 space-y-3">
						<div>
							<label htmlFor="disc-nama" className="tool-label">
								Nama
							</label>
							<input
								id="disc-nama"
								className="tool-input"
								autoComplete="name"
								maxLength={100}
								required
								value={name}
								onChange={(event) => setName(event.target.value)}
							/>
						</div>
						<div>
							<label htmlFor="disc-email" className="tool-label">
								Email
							</label>
							<input
								id="disc-email"
								type="email"
								className="tool-input"
								autoComplete="email"
								maxLength={254}
								required
								value={email}
								onChange={(event) => setEmail(event.target.value)}
							/>
						</div>
					</div>
					<div className="mt-3 space-y-2">
						<label className="tool-check items-start! py-1">
							<input
								type="checkbox"
								className="mt-0.5"
								required
								checked={consent}
								onChange={(event) => setConsent(event.target.checked)}
							/>
							<span>
								Saya setuju nama, email, dan jawaban saya diproses untuk
								menjalankan tes ini.
							</span>
						</label>
						<label className="tool-check items-start! py-1">
							<input
								type="checkbox"
								className="mt-0.5"
								checked={contact}
								onChange={(event) => setContact(event.target.checked)}
							/>
							<span>
								Tim Omniflow boleh menghubungi saya lewat email (opsional).
							</span>
						</label>
					</div>
					{TURNSTILE_SITE_KEY ? (
						<div ref={box} className="mt-3 min-h-[65px] max-sm:-mx-3" />
					) : (
						<p className="tool-note tool-note-warning">
							Tes DISC belum dibuka. Silakan kembali lagi nanti.
						</p>
					)}
					{error && (
						<p role="alert" className="tool-note tool-note-error">
							{error}
						</p>
					)}
					<button
						type="submit"
						className="tool-btn-primary mt-4 w-full sm:w-auto"
						disabled={!consent || sending || !TURNSTILE_SITE_KEY}
					>
						{sending ? "Menyiapkan tes" : "Lanjut ke tes"}
					</button>
				</form>
			</ToolForm>
			<ToolResult title="Cara mengerjakan">
				<Instructions />
			</ToolResult>
		</ToolWorkspace>
	);
}

function DiscReady({
	token,
	onStarted,
}: {
	token: string;
	onStarted: (session: DiscSession) => void;
}) {
	const [starting, setStarting] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const start = async () => {
		setStarting(true);
		setError(null);
		try {
			onStarted(await startDisc(token));
		} catch (cause) {
			setError(errorText(cause));
			setStarting(false);
		}
	};
	return (
		<Panel title="Siap mulai?">
			<Instructions />
			{error && (
				<p role="alert" className="tool-note tool-note-error">
					{error}
				</p>
			)}
			<button
				type="button"
				className="tool-btn-primary mt-4"
				disabled={starting}
				onClick={start}
			>
				{starting ? "Membuka soal" : "Mulai, jalankan waktu"}
			</button>
		</Panel>
	);
}

const SAVE_TEXT: Record<SaveState, string> = {
	saved: "Semua jawaban tersimpan",
	saving: "Menyimpan",
	retrying: "Belum tersimpan, mencoba lagi",
	failed: "Gagal menyimpan. Muat ulang halaman ini.",
	closed: "Tes sudah ditutup",
};

const clock = (seconds: number) =>
	`${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

function DiscExamView({
	token,
	exam,
	onSession,
	onClosed,
}: {
	token: string;
	exam: DiscExam;
	onSession: (session: DiscSession) => void;
	onClosed: () => void;
}) {
	const { questions } = exam;
	const [answers, setAnswers] = useState<DiscAnswers>(exam.answers);
	const [partial, setPartial] = useState<Record<string, DiscPicks>>({});
	const [saveState, setSaveState] = useState<SaveState>("saved");
	const [remaining, setRemaining] = useState<number | null>(null);
	const [index, setIndex] = useState(() =>
		Math.max(
			0,
			questions.findIndex(({ question_id }) => !exam.answers[question_id])
		)
	);
	const [submitting, setSubmitting] = useState(false);
	const [message, setMessage] = useState<string | null>(null);
	const sync = useRef<ReturnType<typeof createAnswerSync> | null>(null);

	useEffect(() => {
		const created = createAnswerSync({
			exam,
			unsaved: readStored()?.unsaved,
			save: (batch) => saveDisc(token, batch),
			load: () => readDisc(token),
			persist: (unsaved) => writeStored({ token, unsaved }),
			onChange: (next, state) => {
				setAnswers(next);
				setSaveState(state);
			},
			onClosed,
		});
		setAnswers(created.initialAnswers);
		sync.current = created;
		return () => created.dispose();
	}, [token, exam, onClosed]);

	useEffect(() => {
		const countdown = createCountdown(exam.timing);
		setRemaining(countdown());
		const timer = setInterval(() => {
			const left = countdown();
			setRemaining(left);
			if (left > 0) return;
			clearInterval(timer);
			onClosed();
		}, 1000);
		return () => clearInterval(timer);
	}, [exam, onClosed]);

	const picksFor = (id: string): DiscPicks => partial[id] ?? answers[id] ?? {};
	const question = questions[index];
	const picks = picksFor(question.question_id);
	const missing = questions.flatMap(({ question_id }, position) =>
		isComplete(picksFor(question_id)) ? [] : [position]
	);

	const pick = (side: keyof DiscAnswer, optionId: string) => {
		const id = question.question_id;
		const next = pickOption(picks, side, optionId);
		setMessage(null);
		if (isComplete(next)) {
			setPartial(({ [id]: _done, ...rest }) => rest);
			sync.current?.edit(id, next);
		} else setPartial((current) => ({ ...current, [id]: next }));
	};

	const submit = async () => {
		if (missing.length) {
			setIndex(missing[0]);
			setMessage(
				`Lengkapi soal ${missing.map((position) => position + 1).join(", ")} dulu.`
			);
			return;
		}
		setSubmitting(true);
		setMessage(null);
		const revision = (await sync.current?.flush()) ?? null;
		if (revision === null) {
			setSubmitting(false);
			setMessage(
				"Jawaban terakhir belum tersimpan. Periksa koneksi, lalu kirim lagi."
			);
			return;
		}
		try {
			await submitDisc(token, revision);
			onSession({ status: "scoring" });
		} catch (cause) {
			const code = cause instanceof DiscApiError ? cause.code : "";
			if (code === "time_expired" || code === "attempt_closed") {
				onClosed();
				return;
			}
			setSubmitting(false);
			if (code === "revision_conflict") {
				setMessage(
					"Jawaban berubah di tab lain. Periksa jawaban Anda, lalu kirim lagi."
				);
				await readDisc(token).then(onSession, () => null);
			} else if (code === "incomplete_answers")
				setMessage("Masih ada soal yang belum lengkap. Periksa daftar soal.");
			else setMessage(errorText(cause));
		}
	};

	return (
		<div className="tool-workspace" data-testid="disc-exam">
			<section className="tool-form" aria-labelledby="disc-soal">
				<div className="flex flex-wrap items-baseline justify-between gap-x-4">
					<h2 id="disc-soal" aria-live="polite">
						Soal {index + 1} dari {questions.length}
					</h2>
					<p className="font-semibold text-slate-900 tabular-nums">
						Sisa waktu{" "}
						<span role="timer">
							{remaining === null ? "" : clock(remaining)}
						</span>
					</p>
				</div>
				<output className="sr-only">
					{remaining !== null && remaining <= 300 && remaining > 0
						? "Waktu tersisa kurang dari lima menit."
						: ""}
				</output>
				<table className="disc-options">
					<caption className="sr-only">
						Pilih satu pernyataan yang paling sesuai dan satu yang kurang sesuai
					</caption>
					<thead>
						<tr>
							<th scope="col">Pernyataan</th>
							<th scope="col">Paling sesuai</th>
							<th scope="col">Kurang sesuai</th>
						</tr>
					</thead>
					<tbody>
						{question.options.map(({ option_id, label }) => (
							<tr key={option_id}>
								<th scope="row">{label}</th>
								{(["most_option_id", "least_option_id"] as const).map(
									(side) => (
										<td key={side}>
											<label>
												<input
													type="radio"
													name={`${question.question_id}-${side}`}
													aria-label={`${side === "most_option_id" ? "Paling" : "Kurang"} sesuai: ${label}`}
													checked={picks[side] === option_id}
													disabled={submitting}
													onChange={() => pick(side, option_id)}
												/>
											</label>
										</td>
									)
								)}
							</tr>
						))}
					</tbody>
				</table>
				<div className="mt-4 flex justify-between gap-3">
					<button
						type="button"
						className="tool-btn"
						disabled={index === 0}
						onClick={() => setIndex(index - 1)}
					>
						Sebelumnya
					</button>
					<button
						type="button"
						className={
							index === questions.length - 1 ? "tool-btn" : "tool-btn-primary"
						}
						disabled={index === questions.length - 1}
						onClick={() => setIndex(index + 1)}
					>
						Berikutnya
					</button>
				</div>
			</section>
			<section className="tool-result" aria-labelledby="disc-daftar-soal">
				<h2 id="disc-daftar-soal">
					{questions.length - missing.length} dari {questions.length} soal
					terjawab
				</h2>
				<output className="block mt-1 text-xs">{SAVE_TEXT[saveState]}</output>
				<ul className="disc-numbers">
					{questions.map(({ question_id }, position) => {
						const answered = !missing.includes(position);
						return (
							<li key={question_id}>
								<button
									type="button"
									data-answered={answered}
									aria-current={position === index ? "step" : undefined}
									aria-label={`Soal ${position + 1}, ${answered ? "sudah" : "belum"} dijawab`}
									onClick={() => setIndex(position)}
								>
									{position + 1}
								</button>
							</li>
						);
					})}
				</ul>
				{message && (
					<p role="alert" className="tool-note tool-note-error">
						{message}
					</p>
				)}
				<button
					type="button"
					className={`mt-4 ${missing.length ? "tool-btn" : "tool-btn-primary"}`}
					disabled={submitting}
					onClick={submit}
				>
					{submitting ? "Mengirim jawaban" : "Kirim jawaban"}
				</button>
			</section>
		</div>
	);
}

function DiscResultView({
	result,
	onReset,
}: {
	result: DiscResult;
	onReset: () => void;
}) {
	if (result.outcome === "timed_out")
		return (
			<Panel title="Waktu habis sebelum tes selesai">
				<p>
					Hasil hanya ditampilkan bila tes dikirim sebelum 30 menit berakhir.
					Anda bisa mengulang dari awal.
				</p>
				<ResetButton onReset={onReset}>Ulangi tes</ResetButton>
			</Panel>
		);
	const dominant = DISC_TRAITS[result.dominant];
	const secondary = DISC_TRAITS[result.secondary];
	return (
		<Panel title="Gaya dominan Anda">
			<p className="tool-figure" data-testid="disc-dominan">
				{dominant.name}
			</p>
			<p className="font-medium text-slate-900">{dominant.focus}</p>
			<p className="mt-1">{dominant.description}</p>
			<h3 className="mt-5">Gaya kedua: {secondary.name}</h3>
			<p className="mt-1">{secondary.description}</p>
			<p className="tool-note">
				DISC menggambarkan kecenderungan gaya kerja, bukan kemampuan. Jangan
				jadikan hasil ini satu-satunya dasar keputusan kerja.
			</p>
			<ResetButton onReset={onReset}>Hapus hasil dari browser ini</ResetButton>
		</Panel>
	);
}
