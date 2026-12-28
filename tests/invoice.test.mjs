import assert from "node:assert/strict";
import test from "node:test";
import { buildInvoice } from "../src/lib/tools/invoice.ts";
const base = {
	nomor: "1",
	tanggal: "2026-12-31",
	jatuhTempo: "2027-01-01",
	penjual: "Kedai",
	pembeli: "Toko",
	barang: [{ nama: "Kopi", jumlah: 2, harga: 1005 }],
	diskon: 105,
	pajakPersen: 10,
};
test("Pajak dibulatkan setelah diskon rupiah", () => {
	const { totals } = buildInvoice(base);
	assert.equal(totals.pajak, 191);
	assert.equal(totals.total, 2096);
	assert.equal(buildInvoice({ ...base, diskon: 2010 }).totals.total, 0);
});
test("Tanggal mundur, diskon berlebih, dan rincian kosong menghalangi cetak", () => {
	for (const change of [
		{ jatuhTempo: "2026-12-30" },
		{ tanggal: "2026-02-30" },
		{ diskon: 2011 },
		{ diskon: -1 },
		{ barang: [] },
		{ barang: [{ ...base.barang[0], nama: " " }] },
	]) {
		assert.equal(buildInvoice({ ...base, ...change }).totals, null);
	}
	assert.ok(buildInvoice({ ...base, jatuhTempo: base.tanggal }).totals);
});
