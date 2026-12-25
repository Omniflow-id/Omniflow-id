import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
	createAnswerSync,
	createCountdown,
	DiscApiError,
	pickOption,
} from "../src/lib/tools/disc.ts";

const answer = (most, least) => ({
	most_option_id: most,
	least_option_id: least,
});
const exam = (revision = 0, answers = {}) => ({
	status: "in_progress",
	revision,
	answers,
	questions: ["q1", "q2", "q3"].map((question_id) => ({
		question_id,
		options: [],
	})),
});

function harness({ save, load, unsaved } = {}) {
	const seen = { batches: [], states: [], answers: {}, stored: {}, closed: 0 };
	const sync = createAnswerSync({
		exam: exam(),
		unsaved,
		save: async (batch) => {
			seen.batches.push(structuredClone(batch));
			return save(batch, seen.batches.length);
		},
		load: load ?? (async () => assert.fail("snapshot tidak perlu dimuat")),
		persist: (value) => {
			seen.stored = value;
		},
		onChange: (answers, state) => {
			seen.answers = answers;
			seen.states.push(state);
		},
		onClosed: () => {
			seen.closed += 1;
		},
	});
	return { sync, seen };
}

test("DISC-TOOL-007: sisa waktu mengikuti jam server walau jam browser salah", (t) => {
	const timing = {
		server_now: "2026-12-22T09:00:00.000Z",
		deadline_at: "2026-12-22T09:30:00.000Z",
	};
	for (const shift of [-600_000, 0, 600_000]) {
		t.mock.method(Date, "now", () => Date.parse(timing.server_now) + shift);
		let monotonic = 5000;
		const left = createCountdown(timing, () => monotonic);
		assert.equal(left(), 1800);
		monotonic += 60_000;
		assert.equal(left(), 1740);
		monotonic += 3_600_000;
		assert.equal(left(), 0);
		t.mock.restoreAll();
	}
});

test("Pernyataan yang sama tidak bisa dipilih paling dan kurang sesuai", () => {
	assert.deepEqual(pickOption(answer("a", "b"), "least_option_id", "a"), {
		least_option_id: "a",
	});
	assert.deepEqual(
		pickOption(answer("a", "b"), "most_option_id", "c"),
		answer("c", "b")
	);
});

test("DISC-TOOL-006: konflik revisi memuat snapshot dan mempertahankan jawaban lokal", async () => {
	const { sync, seen } = harness({
		save: async (_batch, attempt) => {
			if (attempt === 1) throw new DiscApiError(409, "revision_conflict", null);
			return { revision: 8 };
		},
		load: async () =>
			exam(7, { q1: answer("server", "x"), q2: answer("server", "y") }),
	});
	sync.edit("q1", answer("lokal", "x"));
	assert.equal(await sync.flush(), 8);
	sync.dispose();

	assert.equal(seen.batches[0].revision, 0);
	assert.equal(seen.batches[1].revision, 7);
	assert.notEqual(seen.batches[0].key, seen.batches[1].key);
	assert.deepEqual(seen.batches[1].answers, { q1: answer("lokal", "x") });
	assert.deepEqual(seen.answers, {
		q1: answer("lokal", "x"),
		q2: answer("server", "y"),
	});
	assert.deepEqual(seen.stored, {});
});

test("DISC-TOOL-013: setelah 429 batch yang sama dikirim ulang sesuai Retry-After", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const { sync, seen } = harness({
		save: async (batch, attempt) => {
			if (attempt === 1) throw new DiscApiError(429, "rate_limited", 42_000);
			return { revision: batch.revision + 1 };
		},
	});
	sync.edit("q1", answer("a", "b"));
	assert.equal(await sync.flush(), null);
	assert.equal(seen.states.at(-1), "retrying");
	assert.deepEqual(seen.stored, { q1: answer("a", "b") });

	sync.edit("q2", answer("c", "d"));
	t.mock.timers.tick(41_000);
	await Promise.resolve();
	assert.equal(seen.batches.length, 1);
	t.mock.timers.tick(1000);
	assert.equal(await sync.flush(), 2);
	sync.dispose();

	assert.deepEqual(seen.batches[1], seen.batches[0]);
	assert.deepEqual(seen.batches[2].answers, { q2: answer("c", "d") });
	assert.deepEqual(seen.stored, {});
	assert.equal(seen.states.at(-1), "saved");
});

test("Jawaban yang tertinggal di browser dikirim setelah halaman dimuat ulang", async () => {
	const { sync, seen } = harness({
		unsaved: { q3: answer("a", "b"), asing: answer("a", "b") },
		save: async () => ({ revision: 1 }),
	});
	assert.deepEqual(sync.initialAnswers, { q3: answer("a", "b") });
	assert.equal(await sync.flush(), 1);
	sync.dispose();
	assert.deepEqual(seen.batches[0].answers, { q3: answer("a", "b") });
});

test("Jawaban yang diubah saat penyimpanan berjalan tidak hilang", async () => {
	let release;
	const { sync, seen } = harness({
		save: (batch, attempt) =>
			attempt === 1
				? new Promise((resolve) => {
						release = () => resolve({ revision: 1 });
					})
				: Promise.resolve({ revision: batch.revision + 1 }),
	});
	sync.edit("q1", answer("a", "b"));
	const done = sync.flush();
	sync.edit("q1", answer("c", "b"));
	release();
	assert.equal(await done, 2);
	sync.dispose();
	assert.deepEqual(seen.batches[1].answers, { q1: answer("c", "b") });
	assert.deepEqual(seen.answers, { q1: answer("c", "b") });
});

test("Waktu habis saat menyimpan menutup tes sekali dan menghentikan pengiriman", async () => {
	const { sync, seen } = harness({
		save: async () => {
			throw new DiscApiError(409, "time_expired", null);
		},
	});
	sync.edit("q1", answer("a", "b"));
	assert.equal(await sync.flush(), null);
	sync.edit("q2", answer("a", "b"));
	assert.equal(await sync.flush(), null);
	assert.equal(seen.closed, 1);
	assert.equal(seen.batches.length, 1);
});

const read = (relative) =>
	fs.readFileSync(path.resolve(import.meta.dirname, "..", relative), "utf8");

test("DISC-TOOL-011: judul dan deskripsi halaman DISC muat di hasil pencarian", () => {
	const page = read("src/pages/tools/TesDiscOnline.tsx");
	assert.ok(page.match(/<SEOHead\s+title="([^"]+)"/)[1].length <= 60);
	assert.ok(page.match(/description="([^"]+)"/)[1].length <= 155);
	const html = read("dist/id/tools/tes-disc-online/index.html");
	assert.match(html, /<h1[^>]*>Tes DISC Gratis<\/h1>/);
	assert.doesNotMatch(html, /<link[^>]*hreflang/i);
});

test("DISC-TOOL-012: halaman dan kartu DISC tidak mengaku memproses data di browser saja", () => {
	const claim = /tidak dikirim ke server|100% di browser|tanpa daftar/;
	assert.doesNotMatch(read("dist/id/tools/tes-disc-online/index.html"), claim);
	const hub = read("dist/id/tools/index.html");
	const card = hub.match(
		/<a[^>]*href="\/id\/tools\/tes-disc-online"[\s\S]*?<\/a>/
	)[0];
	assert.match(card, /perlu nama dan email/);
	assert.doesNotMatch(card, claim);
	assert.match(read("dist/id/tools/kalkulator-thr/index.html"), claim);
});
