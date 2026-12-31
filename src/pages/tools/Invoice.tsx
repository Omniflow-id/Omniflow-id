import { useState } from "react";
import SEOHead from "../../components/SEOHead";
import { formatTanggalIndonesia } from "../../lib/tools/employment-letter";
import { buildInvoice } from "../../lib/tools/invoice";
import { parseIdrInput } from "../../lib/tools/thr";
import { ItemFields, ItemTable, angka, parseItems } from "./ItemShared";
import { DateField, LetterResult, TextField } from "./LetterShared";
import { RupiahInput, ToolForm, ToolPage, ToolWorkspace } from "./ToolLayout";

const EMPTY = {
	nomor: "",
	tanggal: "",
	jatuhTempo: "",
	penjual: "",
	pembeli: "",
	barang: [{ id: "b-1", nama: "", jumlah: "1", satuan: "", harga: "" }],
	diskon: "",
	pajak: "",
	pembayaran: "",
	catatan: "",
};
const EXAMPLE = {
	...EMPTY,
	nomor: "INV-001",
	tanggal: "2027-01-11",
	jatuhTempo: "2027-01-25",
	penjual: "Kedai Kopi Contoh",
	pembeli: "Toko Sore",
	barang: [
		{
			id: "b-1",
			nama: "Kopi arabika 250 g",
			jumlah: "12",
			satuan: "bungkus",
			harga: "75.000",
		},
	],
	diskon: "50.000",
	pembayaran: "Transfer ke rekening penjual sesuai pesanan.",
};

export default function Invoice() {
	const [form, setForm] = useState(EXAMPLE);
	const update = (change: Partial<typeof EMPTY>) =>
		setForm((current) => ({ ...current, ...change }));
	const { errors, totals } = buildInvoice({
		...form,
		barang: parseItems(form.barang),
		diskon: parseIdrInput(form.diskon),
		pajakPersen: form.pajak.trim() ? angka(form.pajak) : null,
	});
	return (
		<>
			<SEOHead
				title="Contoh Invoice Sederhana, Isi dan Cetak PDF"
				description="Buat invoice sederhana dengan template gratis. Isi barang, diskon, pajak dan jatuh tempo, lalu cetak tagihan atau simpan sebagai PDF."
				type="website"
			/>
			<ToolPage
				path="/id/tools/invoice"
				title="Contoh Invoice Sederhana"
				printable
				art={{
					name: "invoice",
					alt: "Pemilik bengkel mebel menulis invoice untuk pelanggan",
					compact: true,
				}}
				intro="Ganti data contoh dengan rincian tagihan Anda. Template gratis ini menghasilkan invoice komersial, bukan faktur pajak."
				promo={{
					title: "Pantau tagihan yang belum dibayar",
					text: "Catat invoice dan pembayaran pelanggan di Omniflow Accounting.",
					primary: {
						to: "/id/modules/accounting",
						label: "Pelajari Omniflow Accounting",
					},
				}}
				whatsapp={{
					label: "Tanya Omniflow Accounting via WhatsApp",
					message:
						"Halo Omniflow, saya ingin tahu cara mencatat invoice dan pembayaran di Omniflow Accounting.",
				}}
			>
				<ToolWorkspace>
					<ToolForm printable onClear={() => setForm(EMPTY)}>
						<section>
							<h2>Detail tagihan</h2>
							<div className="tool-fields">
								<TextField
									id="nomor"
									label="Nomor invoice"
									value={form.nomor}
									onChange={(e) => update({ nomor: e.target.value })}
								/>
								<DateField
									id="tanggal"
									label="Tanggal invoice"
									value={form.tanggal}
									onChange={(tanggal) => update({ tanggal })}
								/>
								<DateField
									id="tempo"
									label="Jatuh tempo"
									value={form.jatuhTempo}
									onChange={(jatuhTempo) => update({ jatuhTempo })}
								/>
								<TextField
									id="penjual"
									label="Penjual"
									value={form.penjual}
									onChange={(e) => update({ penjual: e.target.value })}
								/>
								<TextField
									id="pembeli"
									label="Pembeli"
									value={form.pembeli}
									onChange={(e) => update({ pembeli: e.target.value })}
								/>
							</div>
						</section>
						<ItemFields
							barang={form.barang}
							onChange={(barang) => update({ barang })}
						/>
						<section>
							<h2>Pembayaran</h2>
							<div className="tool-fields">
								<div>
									<label className="tool-label" htmlFor="diskon">
										Diskon (Rp)
									</label>
									<RupiahInput
										id="diskon"
										value={form.diskon}
										onChange={(diskon) => update({ diskon })}
									/>
								</div>
								<TextField
									id="pajak"
									optional
									label="Pajak setelah diskon (%)"
									inputMode="decimal"
									value={form.pajak}
									onChange={(e) => update({ pajak: e.target.value })}
								/>
								<TextField
									id="pembayaran"
									optional
									label="Cara pembayaran"
									value={form.pembayaran}
									onChange={(e) => update({ pembayaran: e.target.value })}
								/>
								<TextField
									id="catatan"
									optional
									label="Catatan"
									value={form.catatan}
									onChange={(e) => update({ catatan: e.target.value })}
								/>
							</div>
						</section>
					</ToolForm>
					<LetterResult label="Invoice" documentName="invoice" errors={errors}>
						{totals && (
							<article className="tool-sheet space-y-4 [overflow-wrap:anywhere]">
								<h2 className="text-xl font-bold">Invoice {form.nomor}</h2>
								<div className="grid gap-4 sm:grid-cols-2 print:grid-cols-2">
									<div>
										<p className="text-sm text-slate-600">Dari</p>
										<strong>{form.penjual}</strong>
									</div>
									<div>
										<p className="text-sm text-slate-600">Ditagihkan kepada</p>
										<strong>{form.pembeli}</strong>
									</div>
									<div>
										Tanggal invoice
										<br />
										{formatTanggalIndonesia(form.tanggal)}
									</div>
									<div>
										Jatuh tempo
										<br />
										{formatTanggalIndonesia(form.jatuhTempo)}
									</div>
								</div>
								<ItemTable totals={totals} />
								{form.pembayaran && (
									<p>
										<strong>Cara pembayaran</strong>
										<br />
										{form.pembayaran}
									</p>
								)}
								{form.catatan && (
									<p>
										<strong>Catatan</strong>
										<br />
										{form.catatan}
									</p>
								)}
								<p className="text-sm text-slate-600">
									Invoice komersial. Dokumen ini bukan faktur pajak.
								</p>
							</article>
						)}
					</LetterResult>
				</ToolWorkspace>
			</ToolPage>
		</>
	);
}
