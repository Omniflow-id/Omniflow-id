import { Link } from "react-router-dom";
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
			className="mt-3 space-y-1 text-xs leading-6 text-slate-500"
		>
			{caption && <p className="font-semibold text-slate-600">{caption}</p>}
			<p>
				<span>Dasar hukum / nomor SK: </span>
				<span data-umk-dasar-hukum>{sourceText(row)}</span>
			</p>
			<p>
				<span>Sumber: </span>
				{row.url_sumber ? (
					<a
						href={row.url_sumber}
						target="_blank"
						rel="noopener noreferrer"
						className="break-all text-blue-700 hover:underline"
					>
						Buka sumber
					</a>
				) : (
					<span>belum tersedia</span>
				)}
			</p>
			<p>
				<span>Tanggal data diambil: </span>
				<time dateTime={row.tanggal_akses}>{row.tanggal_akses}</time>
			</p>
		</div>
	);
}

export function UmkNominalCard({
	row,
	display,
	heading,
}: {
	row: UmkRow;
	display: UmkNominalDisplay;
	heading?: string;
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
			{heading && (
				<h3 className="text-sm font-semibold text-slate-700">{heading}</h3>
			)}
			<p
				data-umk-nominal-label
				className={
					isNominal
						? "mt-2 text-2xl font-bold text-slate-900 sm:text-3xl"
						: "mt-2 text-base font-semibold text-slate-800"
				}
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
		<section
			aria-labelledby="umk-legal-title"
			className="rounded-2xl border border-slate-200 bg-white p-6"
		>
			<h2 id="umk-legal-title" className="text-xl font-bold text-slate-900">
				Istilah UMR, UMP, dan UMK
			</h2>
			<div className="mt-4 space-y-3 text-sm leading-7 text-slate-600">
				<p>
					Regulasi saat ini memakai istilah resmi UMP (upah minimum provinsi)
					dan UMK (upah minimum kabupaten/kota).
				</p>
				<p>
					UMR adalah sebutan populer yang dipakai masyarakat untuk menyebut
					upah minimum.
				</p>
				<p>
					Dasar hukum dari bahan riset: UU 27/2026 tentang Pelindungan
					Ketenagakerjaan, diundangkan 28 Oktober 2026, LN 2026/179, mencabut
					UU 13/2003, Pasal 137 sampai 139, dengan pelaksana PP 36/2021 jo. PP
					49/2025 dan pedoman surat Menaker No. B-M/209/HI.01.00/XI/2026
					tanggal 16 November 2026.
				</p>
				<p>
					Batas penetapan 2027: UMP 21 November, UMSP 26 November, UMK 25
					November, UMSK 30 November 2026. Semua berlaku 1 Januari 2027.
					Kepmenakertrans KEP-226/MEN/2000 menjadi dasar pergantian UMR ke UMP
					dan UMK.
				</p>
			</div>
		</section>
	);
}

const CTA_LINKS = [
	{ to: "/id/tools/kalkulator-pph-21", label: "Kalkulator PPh 21" },
	{ to: "/id/tools/kalkulator-thr", label: "Kalkulator THR" },
	{ to: "/id/tools/slip-gaji-online", label: "Slip Gaji Online" },
	{ to: "/id/modules/hris", label: "Modul HRIS Omniflow" },
];

export function UmkCta() {
	return (
		<section
			aria-labelledby="umk-cta-title"
			className="rounded-2xl border border-blue-100 bg-blue-50 p-6"
		>
			<h2 id="umk-cta-title" className="text-xl font-bold text-slate-900">
				Hitung komponen gaji dan administrasi karyawan
			</h2>
			<p className="mt-2 text-sm leading-7 text-slate-600">
				Lanjutkan ke alat gratis Omniflow untuk PPh 21, THR, slip gaji, atau
				modul HRIS.
			</p>
			<div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
				{CTA_LINKS.map((item) => (
					<Link
						key={item.to}
						to={item.to}
						className="rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-blue-700 hover:border-blue-300 hover:bg-blue-50"
					>
						{item.label}
					</Link>
				))}
			</div>
		</section>
	);
}
