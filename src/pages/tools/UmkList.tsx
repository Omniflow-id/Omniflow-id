import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import {
	getDirectoryEntries,
	groupByProvince,
	searchDirectory,
	UMK_DATASET,
	UMK_LIST_PATH,
	type UmkDirectoryEntry,
	type UmkProvinceGroup,
} from "../../lib/tools/umk";
import { ToolPage, ToolSection } from "./ToolLayout";
import { UmkLegalNote, UmkNominalCard, UmkSourceInfo } from "./UmkShared";

const ENTRIES = getDirectoryEntries(UMK_DATASET);
const UMK_TOTAL = ENTRIES.filter((entry) => entry.row.jenis === "UMK").length;
const PROVINCE_TOTAL = new Set(
	ENTRIES.filter((entry) => entry.row.jenis === "UMK").map(
		(entry) => entry.row.provinsi
	)
).size;

function DirectoryCard({ entry }: { entry: UmkDirectoryEntry }) {
	return (
		<article
			data-umk-entry
			data-jenis={entry.row.jenis}
			data-wilayah={entry.row.wilayah}
			data-provinsi={entry.row.provinsi}
			data-tahun={entry.row.tahun}
			className="tool-cell"
		>
			<div className="flex flex-wrap items-baseline justify-between gap-x-3">
				<h3>
					{entry.page ? (
						<Link
							to={`${UMK_LIST_PATH}/${entry.page.slug}`}
							data-umk-region-link
							className="tool-link"
						>
							{entry.label}
						</Link>
					) : (
						<span>{entry.label}</span>
					)}
				</h3>
			</div>
			<UmkNominalCard row={entry.row} display={entry.display} />
		</article>
	);
}

function DirectoryGrid({ entries }: { entries: UmkDirectoryEntry[] }) {
	return (
		<div className="tool-cells tool-pairs md:grid-cols-2">
			{entries.map((entry) => (
				<DirectoryCard
					key={`${entry.row.jenis}|${entry.row.wilayah}|${entry.row.provinsi}`}
					entry={entry}
				/>
			))}
		</div>
	);
}

function ProvinceGroup({ group }: { group: UmkProvinceGroup }) {
	return (
		<section
			data-umk-province={group.provinsi}
			aria-labelledby={group.id}
			className="mt-6"
		>
			<h3 id={group.id} className="scroll-mt-6">
				{group.provinsi} ({group.entries.length})
			</h3>
			{group.sources.map(({ row, wilayah }) => (
				<UmkSourceInfo
					key={`${row.url_sumber}|${row.tanggal_akses}`}
					row={row}
					caption={
						group.sources.length > 1 && wilayah.length === 1
							? `Khusus ${wilayah[0]}`
							: undefined
					}
				/>
			))}
			{group.ump && (
				<UmkSourceInfo
					row={group.ump}
					caption={`UMP ${group.provinsi} 2027, untuk wilayah yang tidak menetapkan UMK`}
				/>
			)}
			<ul className="tool-cells tool-pairs md:grid-cols-2">
				{group.entries.map((entry) => (
					<li
						key={entry.row.wilayah}
						data-umk-entry
						data-jenis={entry.row.jenis}
						data-wilayah={entry.row.wilayah}
						data-provinsi={entry.row.provinsi}
						data-tahun={entry.row.tahun}
						className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 bg-white px-4 py-2"
					>
						{entry.page ? (
							<Link
								to={`${UMK_LIST_PATH}/${entry.page.slug}`}
								data-umk-region-link
								className="tool-link"
							>
								{entry.label}
							</Link>
						) : (
							<span className="font-semibold text-slate-900">
								{entry.label}
							</span>
						)}
						<span
							className={
								entry.display.kind === "nominal"
									? "font-medium text-slate-900 tabular-nums"
									: "text-xs text-slate-600"
							}
						>
							{entry.display.label}
						</span>
					</li>
				))}
			</ul>
		</section>
	);
}

export default function UmkListPage() {
	const [query, setQuery] = useState("");
	const filtered = useMemo(() => searchDirectory(ENTRIES, query), [query]);
	const provinces = groupByProvince(
		filtered.filter((entry) => entry.row.jenis === "UMK")
	);
	const umpEntries = filtered.filter((entry) => entry.row.jenis === "UMP");

	return (
		<>
			<SEOHead
				title="UMK & UMP 2027 per Kota dan Provinsi"
				description={`UMK 2027 di ${UMK_TOTAL} kota dan kabupaten serta UMP 2027 di 38 provinsi, lengkap dengan nomor SK dan sumbernya. Cari UMR kota Anda.`}
				keywords="umk 2027, umr 2027, umr jakarta, umr bali, umr cikarang, upah minimum 2027, ump 2027"
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Daftar UMK & UMP 2027 Omniflow",
					url: `https://omniflow.id${UMK_LIST_PATH}`,
					inLanguage: "id",
					description: `Daftar UMP 2027 semua provinsi dan UMK 2027 di ${UMK_TOTAL} kota dan kabupaten beserta nomor SK, sumber, dan tanggal data.`,
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
				}).replace(/</g, "\\u003c")}
			/>

			<ToolPage
				data-umk-page="list"
				path={UMK_LIST_PATH}
				title="UMK & UMP 2027 per Kota dan Provinsi"
				basis="Data 22 Desember 2026"
				intro={`Daftar UMK 2027 di ${UMK_TOTAL} kota dan kabupaten serta UMP 2027 seluruh provinsi, dengan nomor SK, tautan sumber, dan tanggal data. Istilah UMR sering dipakai masyarakat untuk mencari angka yang sama.`}
				promo={{
					title: "Hitung komponen gaji dan administrasi karyawan",
					text: "Pakai angka upah minimum ini untuk PPh 21, THR, dan slip gaji, atau kelola payroll di Omniflow HRIS.",
				}}
			>
				<div className="tool-panel p-4 sm:px-5">
					<label htmlFor="umk-search" className="tool-label">
						Cari wilayah atau provinsi
					</label>
					<div className="flex flex-col gap-x-4 gap-y-2 sm:flex-row sm:items-center">
						<div className="relative flex-1">
							<Search
								className="pointer-events-none absolute top-1/2 left-3 mt-0.5 h-4 w-4 -translate-y-1/2 text-slate-400"
								aria-hidden="true"
							/>
							<input
								id="umk-search"
								type="search"
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								placeholder="Contoh: umr cikarang 2027, umr jakarta, umr bali"
								className="tool-input !pl-9"
							/>
						</div>
						<p data-umk-count aria-live="polite">
							Menampilkan {filtered.length} dari {ENTRIES.length} wilayah.
						</p>
					</div>
				</div>

				{filtered.length === 0 && (
					<output className="tool-note block text-sm">
						Tidak ada wilayah yang cocok. Coba nama kota, kabupaten, atau
						provinsi lain.
					</output>
				)}

				{provinces.length > 0 && (
					<ToolSection
						id="umk-daftar-title"
						title="UMK 2027 per provinsi"
						lead={`${UMK_TOTAL} kota dan kabupaten di ${PROVINCE_TOTAL} provinsi, urut dari UMK tertinggi. Wilayah yang angkanya belum bisa dicek ke sumber tidak dimuat.`}
					>
						{provinces.length === PROVINCE_TOTAL && (
							<nav aria-label="Pilih provinsi">
								<ul className="tool-cells grid-cols-2 sm:grid-cols-3 max-sm:[&>:last-child:nth-child(odd)]:col-span-2">
									{provinces.map((group) => (
										<li key={group.id}>
											<a href={`#${group.id}`} className="tool-cell-link">
												{group.provinsi} ({group.entries.length})
											</a>
										</li>
									))}
								</ul>
							</nav>
						)}
						{provinces.map((group) => (
							<ProvinceGroup key={group.id} group={group} />
						))}
					</ToolSection>
				)}

				{umpEntries.length > 0 && (
					<ToolSection
						id="ump-provinces-title"
						title={<>UMP 2027 semua provinsi ({umpEntries.length})</>}
						lead="Provinsi dengan angka diragukan ditandai tanpa nominal final."
					>
						<DirectoryGrid entries={umpEntries} />
					</ToolSection>
				)}

				<UmkLegalNote />
			</ToolPage>
		</>
	);
}
