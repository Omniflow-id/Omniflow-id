import { Check, Download, LoaderCircle } from "lucide-react";
import {
	type CSSProperties,
	type ReactNode,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import {
	DISC_TRAITS,
	type DiscAnalysis,
	type DiscResult,
	type DiscTrait,
} from "../../lib/tools/disc";
import { analyzeDisc, readDiscPdf } from "../../lib/tools/disc-api";

const ORDER = ["D", "I", "S", "C"] as const;
const SCORE_LIMIT = 24;
const SLOW_SCORING_MS = 45_000;

type Scored = Extract<DiscResult, { outcome: "scored" }>;

function ScoreBars({
	scores,
	tag,
}: {
	scores?: Scored["scores"];
	tag?: (trait: DiscTrait) => string | null;
}) {
	return (
		<ul className="disc-scores">
			{ORDER.map((key, position) => {
				const trait = DISC_TRAITS[key];
				const score = scores?.[key];
				const label = tag?.(key);
				return (
					<li key={key}>
						<p className="flex items-baseline justify-between gap-3 text-slate-900">
							<span>
								<span className="font-semibold">{trait.name}</span>
								{label && (
									<span className="ml-2 text-xs font-medium text-blue-700">
										{label}
									</span>
								)}
							</span>
							{score !== undefined && (
								<span className="font-semibold tabular-nums">
									{score > 0 ? `+${score}` : score}
								</span>
							)}
						</p>
						<div className="disc-track" aria-hidden="true">
							{score !== undefined && (
								<div
									className="disc-fill"
									data-negative={score < 0}
									style={
										{
											width: `${Math.min(50, (Math.abs(score) / SCORE_LIMIT) * 50)}%`,
											"--step": position,
										} as CSSProperties
									}
								/>
							)}
						</div>
						<p className="text-xs text-slate-600">
							{score !== undefined && !label ? trait.description : trait.focus}
						</p>
					</li>
				);
			})}
		</ul>
	);
}

function Step({
	state,
	children,
}: {
	state: "done" | "active" | "next";
	children: ReactNode;
}) {
	return (
		<li data-state={state}>
			<span className="disc-step-mark" aria-hidden="true">
				{state === "done" && <Check size={14} strokeWidth={3} />}
				{state === "active" && <LoaderCircle size={18} className="disc-spin" />}
			</span>
			{children}
		</li>
	);
}

export function DiscScoring() {
	const [slow, setSlow] = useState(false);
	useEffect(() => {
		const timer = setTimeout(() => setSlow(true), SLOW_SCORING_MS);
		return () => clearTimeout(timer);
	}, []);
	return (
		<div className="disc-columns">
			<div>
				<ol className="disc-steps">
					<Step state="done">Jawaban diterima</Step>
					<Step state="active">Skor empat gaya sedang dihitung</Step>
					<Step state="next">Hasil muncul di halaman ini</Step>
				</ol>
				<output className="mt-4 block">
					{slow
						? "Lebih lama dari biasanya. Halaman ini boleh ditutup. Buka lagi di browser yang sama untuk melihat hasilnya."
						: "Biasanya kurang dari satu menit."}
				</output>
			</div>
			<ScoreBars />
		</div>
	);
}

const PDF_TEXT = {
	idle: "Unduh PDF",
	busy: "Menyiapkan PDF",
	done: "PDF terunduh",
};

function PdfButton({
	token,
	ready,
}: {
	token: string;
	ready: () => Promise<unknown>;
}) {
	const [state, setState] = useState<keyof typeof PDF_TEXT>("idle");
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		if (state !== "done") return;
		const timer = setTimeout(() => setState("idle"), 2500);
		return () => clearTimeout(timer);
	}, [state]);

	const download = async () => {
		if (state === "busy") return;
		setState("busy");
		setFailed(false);
		try {
			await ready();
			const url = URL.createObjectURL(await readDiscPdf(token));
			const link = document.createElement("a");
			link.href = url;
			link.download = "hasil-tes-disc.pdf";
			link.click();
			setTimeout(() => URL.revokeObjectURL(url), 60_000);
			setState("done");
		} catch {
			setFailed(true);
			setState("idle");
		}
	};

	return (
		<>
			<button
				type="button"
				className="tool-btn-primary min-w-44"
				aria-disabled={state === "busy"}
				onClick={download}
			>
				<span key={state} className="disc-swap" aria-hidden="true">
					{state === "idle" && <Download size={16} />}
					{state === "busy" && <LoaderCircle size={16} className="disc-spin" />}
					{state === "done" && <Check size={16} />}
				</span>
				<span aria-live="polite">{PDF_TEXT[state]}</span>
			</button>
			{failed && (
				<p role="alert" className="tool-note tool-note-error w-full">
					PDF belum bisa dibuat. Tunggu satu menit, lalu coba lagi.
				</p>
			)}
		</>
	);
}

export function DiscReport({
	token,
	result,
	actions,
}: {
	token: string;
	result: Scored;
	actions: ReactNode;
}) {
	const [analysis, setAnalysis] = useState<DiscAnalysis | "failed" | null>(
		null
	);
	const request = useRef<Promise<void> | null>(null);

	const load = useCallback(() => {
		setAnalysis(null);
		request.current = analyzeDisc(token).then(setAnalysis, () =>
			setAnalysis("failed")
		);
	}, [token]);

	useEffect(() => {
		if (!request.current) load();
	}, [load]);

	const dominant = DISC_TRAITS[result.dominant];
	const secondary = DISC_TRAITS[result.secondary];
	return (
		<>
			<div className="disc-columns">
				<div className="disc-reveal">
					<p className="tool-figure" data-testid="disc-dominan">
						{dominant.name}
					</p>
					<p className="font-medium text-slate-900">{dominant.focus}</p>
					<p className="mt-1">{dominant.description}</p>
					<h3 className="mt-5">Gaya kedua: {secondary.name}</h3>
					<p className="mt-1">{secondary.description}</p>
					<div className="mt-5 flex flex-wrap gap-3">
						<PdfButton token={token} ready={async () => request.current} />
						{actions}
					</div>
				</div>
				<section aria-labelledby="disc-skor">
					<h3 id="disc-skor">Skor empat gaya</h3>
					<p className="mt-1 text-xs text-slate-600">
						Jumlah pilihan paling sesuai dikurangi kurang sesuai, dari -24
						sampai 24.
					</p>
					<ScoreBars
						scores={result.scores}
						tag={(trait) =>
							trait === result.dominant
								? "Dominan"
								: trait === result.secondary
									? "Kedua"
									: null
						}
					/>
				</section>
			</div>
			<section
				className="mt-6 border-t border-slate-200 pt-5"
				aria-labelledby="disc-analisis"
				aria-busy={analysis === null}
			>
				<h3 id="disc-analisis">Analisis</h3>
				{analysis === null && (
					<output className="mt-2 flex items-center gap-2">
						<LoaderCircle
							size={18}
							className="disc-spin shrink-0 text-blue-700"
							aria-hidden="true"
						/>
						AI sedang menulis analisis dari skor Anda. Bisa sampai satu menit.
					</output>
				)}
				{analysis === "failed" && (
					<div role="alert" className="mt-2">
						<p>
							Analisis belum bisa dibuat. Skor di atas sudah lengkap dan tetap
							bisa diunduh.
						</p>
						<button type="button" className="tool-btn mt-3" onClick={load}>
							Coba buat analisis lagi
						</button>
					</div>
				)}
				{analysis && analysis !== "failed" && (
					<div className="disc-reveal">
						<p className="mt-1 text-xs text-slate-600">
							Ditulis oleh AI dari skor di atas.
						</p>
						<p className="mt-2 max-w-prose">{analysis.summary}</p>
						<div className="disc-columns mt-5">
							<div>
								<h4>Kekuatan</h4>
								<p className="mt-1">{analysis.strengths}</p>
								<h4 className="mt-4">Saran karier</h4>
								<p className="mt-1">{analysis.career}</p>
							</div>
							<div>
								<h4>Prioritas pengembangan</h4>
								<ul className="mt-1 list-disc space-y-2 pl-5">
									{analysis.priorities.map((item) => (
										<li key={item}>{item}</li>
									))}
								</ul>
							</div>
						</div>
					</div>
				)}
			</section>
			<p className="tool-note">
				DISC menggambarkan kecenderungan gaya kerja, bukan kemampuan. Jangan
				jadikan hasil ini satu-satunya dasar keputusan kerja.
			</p>
		</>
	);
}
