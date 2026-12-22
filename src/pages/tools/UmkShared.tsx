import {
	sourceText,
	type UmkNominalDisplay,
	type UmkRow,
} from "../../lib/tools/umk";

export function UmkSourceInfo({
	row,
	caption,
}: {
	row: UmkRow;
	caption?: string;
}) {
	return (
		<div
			data-umk-source
			data-jenis={row.jenis}
			data-wilayah={row.wilayah}
			data-provinsi={row.provinsi}
			data-tahun={row.tahun}
			className="mt-1 text-xs text-slate-500"
		>
			{caption && <p className="font-medium text-slate-700">{caption}</p>}
			<p>
				<span>Dasar hukum / nomor SK: </span>
				<span data-umk-dasar-hukum>{sourceText(row)}</span>
			</p>
			<p>
				{row.url_sumber ? (
					<a
						href={row.url_sumber}
						target="_blank"
						rel="noopener noreferrer"
						className="tool-link"
					>
						Buka sumber
					</a>
				) : (
					<span>Sumber belum tersedia</span>
				)}
				<span>, data diambil </span>
				<time dateTime={row.tanggal_akses}>{row.tanggal_akses}</time>
			</p>
		</div>
	);
}

export function UmkNominalCard({
	row,
	display,
}: {
	row: UmkRow;
	display: UmkNominalDisplay;
}) {
	const isNominal = display.kind === "nominal";
	return (
		<div
			data-umk-nominal-card
			data-kind={display.kind}
			data-jenis={row.jenis}
			data-wilayah={row.wilayah}
			data-provinsi={row.provinsi}
			data-tahun={row.tahun}
		>
			<p
				data-umk-nominal-label
				className={isNominal ? "umk-figure" : "mt-1 font-medium text-slate-800"}
			>
				{display.label}
			</p>
			{display.referencedRow && (
				<UmkSourceInfo
					row={display.referencedRow}
					caption={`Baris UMP ${display.referencedRow.provinsi} ${display.referencedRow.tahun}`}
				/>
			)}
			<UmkSourceInfo
				row={row}
				caption={
					display.referencedRow
						? `Baris UMK ${row.wilayah} ${row.tahun}`
						: undefined
				}
			/>
		</div>
	);
}

export function UmkLegalNote() {
	return (
		<section aria-labelledby="umk-legal-title" className="tool-section">
			<h2 id="umk-legal-title">Istilah UMR, UMP, dan UMK</h2>
			<div className="tool-cells md:grid-cols-2">
				<p className="tool-cell">
					Regulasi saat ini memakai istilah resmi UMP (upah minimum provinsi)
					dan UMK (upah minimum kabupaten/kota).
				</p>
				<p className="tool-cell">
					UMR adalah sebutan populer yang dipakai masyarakat untuk menyebut upah
					minimum.
				</p>
				<p className="tool-cell">
					Dasar hukum dari bahan riset: UU 27/2026 tentang Pelindungan
					Ketenagakerjaan, diundangkan 28 Oktober 2026, LN 2026/179, mencabut UU
					13/2003, Pasal 137 sampai 139, dengan pelaksana PP 36/2021 jo. PP
					49/2025 dan pedoman surat Menaker No. B-M/209/HI.01.00/XI/2026 tanggal
					16 November 2026.
				</p>
				<p className="tool-cell">
					Batas penetapan 2027: UMP 21 November, UMSP 26 November, UMK 25
					November, UMSK 30 November 2026. Semua berlaku 1 Januari 2027.
					Kepmenakertrans KEP-226/MEN/2000 menjadi dasar pergantian UMR ke UMP
					dan UMK.
				</p>
			</div>
		</section>
	);
}
