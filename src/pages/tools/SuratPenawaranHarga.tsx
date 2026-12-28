import { Plus, Trash2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import { buildQuotation, type QuotationInput } from "../../lib/tools/quotation";
import { formatIdr, parseIdrInput } from "../../lib/tools/thr";
import {
	DateField,
	LetterDocument,
	LetterResult,
	TextField,
} from "./LetterShared";
import {
	RupiahInput,
	ToolDisclosure,
	ToolForm,
	ToolPage,
	ToolWorkspace,
} from "./ToolLayout";

const ROUTE = "/id/tools/surat-penawaran-harga";

interface Baris {
	id: string;
	nama: string;
	jumlah: string;
	satuan: string;
	harga: string;
}

type Form = Omit<QuotationInput, "barang" | "pajakPersen" | "berlakuHari"> & {
	barang: Baris[];
	pajak: string;
	berlakuHari: string;
};

const EXAMPLE: Form = {
	namaPerusahaan: "PT Contoh Maju Bersama",
	alamatPerusahaan: "Jl. Contoh Raya No. 10, Jakarta Barat",
	nomorSurat: "008/SPH/I/2027",
	tempatSurat: "Jakarta",
	tanggalSurat: "2027-01-11",
	namaPenerima: "Bapak Andi Wijaya",
	perusahaanPenerima: "CV Contoh Sejahtera",
	barang: [
		{
			id: "b-1",
			nama: "Meja kerja 120 cm",
			jumlah: "10",
			satuan: "unit",
			harga: "1.250.000",
		},
		{
			id: "b-2",
			nama: "Kursi kantor",
			jumlah: "10",
			satuan: "unit",
			harga: "850.000",
		},
	],
	pajak: "",
	berlakuHari: "14",
	pembayaran: "uang muka 50%, sisanya saat barang diterima",
	pengiriman: "7 hari kerja setelah uang muka diterima",
	namaPenandatangan: "Dewi Lestari",
	jabatanPenandatangan: "Manajer Penjualan",
};

const EMPTY: Form = {
	namaPerusahaan: "",
	tempatSurat: "",
	tanggalSurat: "",
	namaPenerima: "",
	barang: [{ id: "b-1", nama: "", jumlah: "1", satuan: "", harga: "" }],
	pajak: "",
	berlakuHari: "14",
	namaPenandatangan: "",
	jabatanPenandatangan: "",
};

const angka = (value: string) =>
	value.trim() === "" ? Number.NaN : Number(value.replace(",", "."));

export default function SuratPenawaranHargaPage() {
	const [form, setForm] = useState<Form>(EXAMPLE);
	const nextId = useRef(3);
	const result = useMemo(
		() =>
			buildQuotation({
				...form,
				barang: form.barang.map((item) => ({
					...item,
					jumlah: angka(item.jumlah),
					harga: item.harga === "" ? Number.NaN : parseIdrInput(item.harga),
				})),
				pajakPersen: form.pajak.trim() === "" ? null : angka(form.pajak),
				berlakuHari: angka(form.berlakuHari),
			}),
		[form]
	);
	const { letter } = result;

	function update<K extends keyof Form>(key: K, value: Form[K]) {
		setForm((current) => ({ ...current, [key]: value }));
	}
	const updateItem = (id: string, change: Partial<Baris>) =>
		update(
			"barang",
			form.barang.map((item) =>
				item.id === id ? { ...item, ...change } : item
			)
		);

	return (
		<>
			<SEOHead
				title="Contoh Surat Penawaran Harga, Isi dan Cetak PDF"
				description="Contoh surat penawaran harga barang atau jasa yang bisa langsung diisi. Total dan pajaknya dihitung otomatis, lalu cetak atau simpan sebagai PDF."
				keywords="contoh surat penawaran harga, surat penawaran harga, contoh surat penawaran harga barang, template penawaran harga"
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Generator Surat Penawaran Harga Omniflow",
					url: `https://omniflow.id${ROUTE}`,
					inLanguage: "id",
					description:
						"Pembuat surat penawaran harga barang dan jasa di browser dengan total otomatis.",
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
				}).replace(/</g, "\\u003c")}
			/>

			<ToolPage
				path={ROUTE}
				title="Contoh Surat Penawaran Harga"
				printable
				intro="Isi barang atau jasa, jumlah, dan harganya. Total dihitung otomatis, lalu surat bisa dicetak atau disimpan sebagai PDF."
				promo={{
					title: "Lacak penawaran sampai menjadi pesanan",
					text: "Omniflow Sales menyimpan penawaran dan pesanan pelanggan, lalu tagihannya diteruskan ke bagian keuangan.",
					primary: {
						to: "/id/modules/sales",
						label: "Pelajari Omniflow Sales",
					},
				}}
				whatsapp={{
					label: "Tanya Omniflow Sales via WhatsApp",
					message:
						"Halo Omniflow, saya baru membuat surat penawaran harga di omniflow.id dan ingin bertanya tentang Omniflow Sales.",
				}}
			>
				<ToolWorkspace>
					<ToolForm printable onClear={() => setForm(EMPTY)}>
						<section>
							<h2>Barang atau jasa</h2>
							<div className="mt-2 space-y-4">
								{form.barang.map((item, index) => (
									<fieldset
										key={item.id}
										className="grid grid-cols-2 gap-3 border-b border-slate-200 pb-4 sm:grid-cols-4"
									>
										<legend className="sr-only">Barang {index + 1}</legend>
										<div className="col-span-full">
											<TextField
												id={`${item.id}-name`}
												label={`Nama Barang ${index + 1}`}
												value={item.nama}
												onChange={(event) =>
													updateItem(item.id, { nama: event.target.value })
												}
											/>
										</div>
										<TextField
											id={`${item.id}-qty`}
											label="Jumlah"
											inputMode="decimal"
											value={item.jumlah}
											onChange={(event) =>
												updateItem(item.id, { jumlah: event.target.value })
											}
										/>
										<TextField
											id={`${item.id}-unit`}
											label="Satuan"
											value={item.satuan}
											onChange={(event) =>
												updateItem(item.id, { satuan: event.target.value })
											}
										/>
										<div className="col-span-2">
											<label
												htmlFor={`${item.id}-price`}
												className="tool-label"
											>
												Harga Satuan (Rp)
											</label>
											<RupiahInput
												id={`${item.id}-price`}
												value={item.harga}
												onChange={(harga) => updateItem(item.id, { harga })}
											/>
										</div>
										{form.barang.length > 1 && (
											<button
												type="button"
												className="tool-btn col-span-full justify-self-start"
												onClick={() =>
													update(
														"barang",
														form.barang.filter(({ id }) => id !== item.id)
													)
												}
											>
												<Trash2 className="size-4" aria-hidden="true" />
												Hapus barang {index + 1}
											</button>
										)}
									</fieldset>
								))}
								<button
									type="button"
									className="tool-btn"
									onClick={() => {
										const id = `b-${nextId.current}`;
										nextId.current += 1;
										update("barang", [
											...form.barang,
											{ id, nama: "", jumlah: "1", satuan: "", harga: "" },
										]);
									}}
								>
									<Plus className="size-4" aria-hidden="true" />
									Tambah barang
								</button>
							</div>
						</section>
						<section>
							<h2>Syarat</h2>
							<div className="tool-fields">
								<TextField
									id="tax"
									label="Pajak yang Ditambahkan (%)"
									inputMode="decimal"
									placeholder="Kosongkan bila belum termasuk pajak"
									value={form.pajak}
									onChange={(event) => update("pajak", event.target.value)}
								/>
								<TextField
									id="valid-days"
									label="Penawaran Berlaku (hari)"
									inputMode="numeric"
									value={form.berlakuHari}
									onChange={(event) =>
										update("berlakuHari", event.target.value)
									}
								/>
								<TextField
									id="payment"
									label="Pembayaran"
									optional
									value={form.pembayaran ?? ""}
									onChange={(event) => update("pembayaran", event.target.value)}
								/>
								<TextField
									id="delivery"
									label="Pengiriman"
									optional
									value={form.pengiriman ?? ""}
									onChange={(event) => update("pengiriman", event.target.value)}
								/>
							</div>
						</section>
						<section>
							<h2>Penerima</h2>
							<div className="tool-fields">
								<TextField
									id="recipient"
									label="Nama Penerima"
									value={form.namaPenerima}
									onChange={(event) =>
										update("namaPenerima", event.target.value)
									}
								/>
								<TextField
									id="recipient-company"
									label="Perusahaan Penerima"
									optional
									value={form.perusahaanPenerima ?? ""}
									onChange={(event) =>
										update("perusahaanPenerima", event.target.value)
									}
								/>
							</div>
						</section>
						<section>
							<h2>Perusahaan dan surat</h2>
							<div className="tool-fields">
								<TextField
									id="company-name"
									label="Nama Perusahaan"
									value={form.namaPerusahaan}
									onChange={(event) =>
										update("namaPerusahaan", event.target.value)
									}
								/>
								<TextField
									id="company-address"
									label="Alamat Perusahaan"
									optional
									value={form.alamatPerusahaan ?? ""}
									onChange={(event) =>
										update("alamatPerusahaan", event.target.value)
									}
								/>
								<TextField
									id="letter-number"
									label="Nomor Surat"
									optional
									value={form.nomorSurat ?? ""}
									onChange={(event) => update("nomorSurat", event.target.value)}
								/>
								<TextField
									id="letter-place"
									label="Tempat Surat"
									value={form.tempatSurat}
									onChange={(event) =>
										update("tempatSurat", event.target.value)
									}
								/>
								<DateField
									id="letter-date"
									label="Tanggal Surat"
									value={form.tanggalSurat}
									onChange={(value) => update("tanggalSurat", value)}
								/>
							</div>
						</section>
						<section>
							<h2>Penanda tangan</h2>
							<div className="tool-fields">
								<TextField
									id="signer-name"
									label="Nama"
									value={form.namaPenandatangan}
									onChange={(event) =>
										update("namaPenandatangan", event.target.value)
									}
								/>
								<TextField
									id="signer-title"
									label="Jabatan"
									value={form.jabatanPenandatangan}
									onChange={(event) =>
										update("jabatanPenandatangan", event.target.value)
									}
								/>
							</div>
						</section>
					</ToolForm>

					<LetterResult label="Surat penawaran harga" errors={result.errors}>
						{letter && (
							<LetterDocument letter={letter} testId="quotation-preview">
								<table className="mt-4 w-full border-collapse text-left text-sm text-slate-800">
									<thead>
										<tr className="border-y border-slate-400 align-bottom">
											<th scope="col" className="py-2 pr-2">
												Barang atau jasa
											</th>
											<th scope="col" className="py-2 pr-2 text-right">
												Harga
											</th>
											<th scope="col" className="py-2 text-right">
												Total
											</th>
										</tr>
									</thead>
									<tbody>
										{letter.baris.map((item) => (
											<tr
												key={item.id}
												className="border-b border-slate-200 align-top"
											>
												<td className="py-2 pr-2 [overflow-wrap:anywhere]">
													{item.nama}
													<span className="block text-slate-600">
														{item.jumlah.toLocaleString("id-ID")} {item.satuan}
													</span>
												</td>
												<td className="py-2 pr-2 text-right tabular-nums">
													{formatIdr(item.harga)}
												</td>
												<td className="py-2 text-right tabular-nums">
													{formatIdr(item.total)}
												</td>
											</tr>
										))}
									</tbody>
									<tfoot>
										{letter.pajakPersen !== null && (
											<>
												<tr>
													<th
														scope="row"
														colSpan={2}
														className="pt-2 font-normal"
													>
														Subtotal
													</th>
													<td className="pt-2 text-right tabular-nums">
														{formatIdr(letter.subtotal)}
													</td>
												</tr>
												<tr>
													<th scope="row" colSpan={2} className="font-normal">
														Pajak {letter.pajakPersen.toLocaleString("id-ID")}%
													</th>
													<td className="text-right tabular-nums">
														{formatIdr(letter.pajak)}
													</td>
												</tr>
											</>
										)}
										<tr className="font-bold">
											<th scope="row" colSpan={2} className="py-2">
												Total
											</th>
											<td
												className="py-2 text-right tabular-nums"
												data-testid="quotation-total"
											>
												{formatIdr(letter.total)}
											</td>
										</tr>
									</tfoot>
								</table>
							</LetterDocument>
						)}
					</LetterResult>
				</ToolWorkspace>

				<div className="tool-section tool-disclosures print:hidden">
					<ToolDisclosure title="Isi surat penawaran harga">
						<ul className="tool-list">
							<li>
								Nomor dan tanggal surat, supaya mudah dirujuk saat negosiasi.
							</li>
							<li>Nama barang atau jasa, jumlah, satuan, dan harga satuan.</li>
							<li>Total harga dan keterangan pajak.</li>
							<li>Batas waktu penawaran.</li>
							<li>Cara pembayaran dan waktu pengiriman.</li>
							<li>Nama dan jabatan yang bertanggung jawab.</li>
						</ul>
					</ToolDisclosure>
					<ToolDisclosure title="Beda penawaran harga dan invoice">
						<p>
							Penawaran harga dikirim sebelum pembeli setuju, jadi angkanya
							masih bisa berubah. Invoice adalah tagihan setelah pesanan
							disepakati atau barang dikirim. Tagihan dan pembayarannya bisa
							dicatat di{" "}
							<Link to="/id/modules/accounting" className="tool-link">
								Omniflow Accounting
							</Link>
							.
						</p>
					</ToolDisclosure>
				</div>
			</ToolPage>
		</>
	);
}
