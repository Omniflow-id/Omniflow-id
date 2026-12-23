import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
import { articleThumbnail } from "../src/pages/blog/articleThumbnail.ts";

const banner = "/foto/sampul.jpg";

function render(content) {
	return renderToStaticMarkup(
		createElement(
			Markdown,
			{ rehypePlugins: [[articleThumbnail, banner]] },
			content
		)
	);
}

test("Tautan sumber foto tetap mendapat thumbnail dan gambar lain tetap utuh", () => {
	const html = render(
		"[Sumber](/foto/sampul.jpg)\n\n![Grafik](/foto/grafik.jpg)"
	);
	assert.match(html, /href="\/foto\/sampul.jpg"/);
	assert.match(html, /src="\/foto\/grafik.jpg"/);
	assert.equal(html.match(/<img [^>]*src="\/foto\/sampul.jpg"/g)?.length, 1);
});

test("Foto yang ditulis di Markdown tetap di tempatnya tanpa thumbnail ganda", () => {
	for (const body of [
		"![Keterangan](/foto/sampul.jpg)",
		"[![Keterangan][foto]](/sumber)\n\n[foto]: /foto/sampul.jpg",
	]) {
		const html = render(`Pembuka\n\n${body}`);
		assert.equal(html.match(/<img /g)?.length, 1);
		assert.match(html, /Pembuka[\s\S]*<img [^>]*alt="Keterangan"/);
	}
});
