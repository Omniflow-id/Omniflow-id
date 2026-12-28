import { Printer } from "lucide-react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { LetterErrors, ToolPeek } from "./ToolLayout";

export interface SheetLetter {
	perusahaan: string;
	alamatPerusahaan: string | null;
	nomorSurat: string | null;
	tempatTanggalSurat: string;
	perihal: string;
	penerimaBaris: string[];
	kopSurat: boolean;
	salamPembuka: string | null;
	isi: string[];
	salamPenutup: string;
	organisasiPenutup: string | null;
	penandatangan: { nama: string; jabatan: string };
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
	id: string;
	label: string;
	optional?: boolean;
}

export function TextField({ id, label, optional, ...props }: TextFieldProps) {
	return (
		<div>
			<label htmlFor={id} className="tool-label">
				{label}
				{optional ? " (opsional)" : ""}
			</label>
			<input id={id} type="text" className="tool-input" {...props} />
		</div>
	);
}

export function DateField({
	id,
	label,
	value,
	optional,
	onChange,
}: {
	id: string;
	label: string;
	value: string;
	optional?: boolean;
	onChange: (value: string) => void;
}) {
	return (
		<div>
			<label htmlFor={id} className="tool-label">
				{label}
				{optional ? " (opsional)" : ""}
			</label>
			<input
				id={id}
				type="date"
				value={value}
				onChange={(event) => onChange(event.target.value)}
				className="tool-input"
			/>
		</div>
	);
}

export function LetterDocument({
	letter,
	testId,
	compact = false,
	children,
}: {
	letter: SheetLetter;
	testId: string;
	compact?: boolean;
	/** Tabel atau rincian yang tampil setelah paragraf pertama. */
	children?: ReactNode;
}) {
	return (
		<article
			data-testid={testId}
			className={`tool-sheet ${compact ? "tool-sheet-sm" : ""}`}
		>
			{letter.kopSurat && (
				<header className="mb-6 border-b-2 border-slate-900 pb-4">
					<p className="break-words text-lg font-bold uppercase tracking-wide [overflow-wrap:anywhere]">
						{letter.perusahaan}
					</p>
					{letter.alamatPerusahaan && (
						<p className="mt-1 break-words text-sm text-slate-600 [overflow-wrap:anywhere]">
							{letter.alamatPerusahaan}
						</p>
					)}
				</header>
			)}

			<p className="text-sm text-slate-700 sm:text-right">
				{letter.tempatTanggalSurat}
			</p>
			<div className="mt-6 text-sm leading-6 print:leading-7 text-slate-800">
				{letter.nomorSurat && <p>Nomor: {letter.nomorSurat}</p>}
				<p className="font-semibold">Perihal: {letter.perihal}</p>
			</div>

			<div className="mt-5 break-words text-sm leading-6 print:leading-7 text-slate-800 [overflow-wrap:anywhere]">
				<p>Kepada Yth.</p>
				{letter.penerimaBaris.map((baris, index) => (
					<p key={baris} className={index === 0 ? "font-semibold" : undefined}>
						{baris}
					</p>
				))}
			</div>

			{letter.salamPembuka && (
				<p className="mt-5 text-sm leading-6 print:leading-7 text-slate-800">
					{letter.salamPembuka}
				</p>
			)}

			{letter.isi.map((paragraph, index) => (
				<div key={paragraph}>
					<p
						className={`text-sm leading-6 print:leading-7 text-slate-800 [overflow-wrap:anywhere] ${index === 0 ? "mt-5" : "mt-3"}`}
					>
						{paragraph}
					</p>
					{index === 0 && children}
				</div>
			))}

			<div className="mt-10 w-full break-words text-sm text-slate-800 sm:ml-auto sm:w-64 [overflow-wrap:anywhere]">
				<p>{letter.salamPenutup}</p>
				{letter.organisasiPenutup && <p>{letter.organisasiPenutup}</p>}
				<div className="mt-16 border-t border-slate-300 pt-1">
					<p className="font-semibold">{letter.penandatangan.nama}</p>
					<p>{letter.penandatangan.jabatan}</p>
				</div>
			</div>
		</article>
	);
}

export function LetterResult({
	label,
	documentName = "surat",
	errors,
	children,
}: {
	label: string;
	documentName?: string;
	errors: string[];
	/** Pratinjau surat; kosong selama isian belum lengkap. */
	children: ReactNode;
}) {
	return (
		<div className="tool-result" id="hasil">
			<ToolPeek
				label={label}
				value={children ? "Siap dicetak" : "Belum lengkap"}
				action={`Lihat ${documentName}`}
			/>
			{errors.length > 0 && <LetterErrors errors={errors} />}
			<div className="mb-3 flex flex-wrap items-center justify-between gap-3 print:hidden">
				<p className="font-semibold text-slate-900">Pratinjau {documentName}</p>
				<button
					type="button"
					disabled={!children}
					onClick={() => window.print()}
					className="tool-btn-primary"
				>
					<Printer className="h-4 w-4" />
					Cetak / Simpan PDF
				</button>
			</div>
			{children || (
				<div className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-center print:hidden">
					Pratinjau {documentName} muncul di sini setelah isian lengkap.
				</div>
			)}
		</div>
	);
}
