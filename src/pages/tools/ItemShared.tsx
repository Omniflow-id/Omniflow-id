import { Plus, Trash2 } from "lucide-react";
import { useRef } from "react";
import { formatIdr, parseIdrInput } from "../../lib/tools/thr";
import type { calculateItems } from "../../lib/tools/quotation";
import { TextField } from "./LetterShared";
import { RupiahInput } from "./ToolLayout";
export interface Baris {
	id: string;
	nama: string;
	jumlah: string;
	satuan: string;
	harga: string;
}

export const angka = (value: string) =>
	value.trim() === "" ? Number.NaN : Number(value.replace(",", "."));

export const parseItems = (barang: Baris[]) =>
	barang.map((item) => ({
		...item,
		jumlah: angka(item.jumlah),
		harga: item.harga === "" ? Number.NaN : parseIdrInput(item.harga),
	}));
export function ItemFields({
	barang,
	onChange,
}: {
	barang: Baris[];
	onChange: (value: Baris[]) => void;
}) {
	const nextId = useRef(3);
	const updateItem = (id: string, change: Partial<Baris>) =>
		onChange(
			barang.map((item) => (item.id === id ? { ...item, ...change } : item))
		);

	return (
		<section>
			<h2>Barang atau jasa</h2>
			<div className="mt-2 space-y-4">
				{barang.map((item, index) => (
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
							<label htmlFor={`${item.id}-price`} className="tool-label">
								Harga Satuan (Rp)
							</label>
							<RupiahInput
								id={`${item.id}-price`}
								value={item.harga}
								onChange={(harga) => updateItem(item.id, { harga })}
							/>
						</div>
						{barang.length > 1 && (
							<button
								type="button"
								className="tool-btn col-span-full justify-self-start"
								onClick={() =>
									onChange(barang.filter(({ id }) => id !== item.id))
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
						onChange([
							...barang,
							{ id, nama: "", jumlah: "1", satuan: "", harga: "" },
						]);
					}}
				>
					<Plus className="size-4" aria-hidden="true" />
					Tambah barang
				</button>
			</div>
		</section>
	);
}
export function ItemTable({
	totals,
}: {
	totals: NonNullable<ReturnType<typeof calculateItems>["totals"]>;
}) {
	return (
		<table className="mt-4 w-full [overflow-wrap:anywhere] border-collapse text-left text-sm text-slate-800">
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
				{totals.baris.map((item) => (
					<tr key={item.id} className="border-b border-slate-200 align-top">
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
				{(totals.pajakPersen !== null || totals.diskon > 0) && (
					<>
						<tr>
							<th scope="row" colSpan={2} className="pt-2 font-normal">
								Subtotal
							</th>
							<td className="pt-2 text-right tabular-nums">
								{formatIdr(totals.subtotal)}
							</td>
						</tr>
						{totals.diskon > 0 && (
							<tr>
								<th className="font-normal" scope="row" colSpan={2}>
									Diskon
								</th>
								<td className="text-right tabular-nums">
									&minus;{formatIdr(totals.diskon)}
								</td>
							</tr>
						)}
						{totals.pajakPersen !== null && (
							<tr>
								<th scope="row" colSpan={2} className="font-normal">
									Pajak {totals.pajakPersen.toLocaleString("id-ID")}%
								</th>
								<td className="text-right tabular-nums">
									{formatIdr(totals.pajak)}
								</td>
							</tr>
						)}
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
						{formatIdr(totals.total)}
					</td>
				</tr>
			</tfoot>
		</table>
	);
}
