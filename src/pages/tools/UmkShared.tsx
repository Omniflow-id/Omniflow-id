import { formatTanggalIndonesia } from "../../lib/tools/employment-letter";
import {
	sourceText,
	type UmkNominalDisplay,
	type UmkRow,
} from "../../lib/tools/umk";
import { ToolDisclosure } from "./ToolLayout";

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
			className="tool-detail"
		>
			{caption && <p className="font-medium text-slate-700">{caption}</p>}
			<p data-umk-dasar-hukum>{sourceText(row)}</p>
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
				<span>, diambil </span>
				<time dateTime={row.tanggal_akses}>
					{formatTanggalIndonesia(row.tanggal_akses)}
				</time>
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
					caption={`UMP ${display.referencedRow.provinsi} ${display.referencedRow.tahun}`}
				/>
			)}
			<UmkSourceInfo
				row={row}
				caption={
					display.referencedRow ? `UMK ${row.wilayah} ${row.tahun}` : undefined
				}
			/>
		</div>
	);
}

export function UmkLegalNote() {
	return (
		<section aria-labelledby="umk-legal-title" className="tool-section">
			<h2 id="umk-legal-title">Apa beda UMR, UMP, dan UMK?</h2>
			<dl className="tool-cells md:grid-cols-3">
				<div className="tool-cell">
					<dt className="font-semibold text-slate-900">UMP</dt>
					<dd>Upah minimum provinsi, istilah resmi dalam regulasi.</dd>
				</div>
				<div className="tool-cell">
					<dt className="font-semibold text-slate-900">UMK</dt>
					<dd>Upah minimum kabupaten/kota, juga istilah resmi.</dd>
				</div>
				<div className="tool-cell">
					<dt className="font-semibold text-slate-900">UMR</dt>
					<dd>Upah minimum regional, sebutan populer untuk upah minimum.</dd>
				</div>
			</dl>
			<div className="tool-disclosures">
				<ToolDisclosure as="h3" title="Dasar hukum dan batas penetapan 2027">
					<ul className="tool-list">
						<li>
							UU 27/2026 tentang Pelindungan Ketenagakerjaan Pasal 137 sampai
							139. Diundangkan 28 Oktober 2026 (LN 2026/179) dan mencabut UU
							13/2003.
						</li>
						<li>Aturan pelaksana: PP 36/2021 jo. PP 49/2025.</li>
						<li>
							Pedoman: surat Menaker No. B-M/209/HI.01.00/XI/2026 tanggal 16
							November 2026.
						</li>
						<li>
							Pergantian istilah UMR menjadi UMP dan UMK: Kepmenakertrans
							KEP-226/MEN/2000.
						</li>
						<li>
							Batas penetapan di tahun 2026: UMP 21 November, UMK 25 November,
							upah sektoral provinsi (UMSP) 26 November, upah sektoral
							kabupaten/kota (UMSK) 30 November. Semua berlaku 1 Januari 2027.
						</li>
					</ul>
				</ToolDisclosure>
			</div>
		</section>
	);
}
