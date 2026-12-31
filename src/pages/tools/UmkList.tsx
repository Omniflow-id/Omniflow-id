import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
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
	type UmkNominalKind,
	type UmkProvinceGroup,
} from "../../lib/tools/umk";
import { REGION_ART } from "../../lib/tools/umk-art";
import { ToolDisclosure, ToolPage, ToolSection } from "./ToolLayout";
import { UmkLegalNote, UmkSourceInfo } from "./UmkShared";

const ENTRIES = getDirectoryEntries(UMK_DATASET);
const UMK_TOTAL = ENTRIES.filter((entry) => entry.row.jenis === "UMK").length;
const UMK_ESTIMATES = ENTRIES.filter(
	(entry) => entry.display.kind === "estimasi"
).length;

function EntryName({ entry }: { entry: UmkDirectoryEntry }) {
	return entry.page ? (
		<Link
			to={`${UMK_LIST_PATH}/${entry.page.slug}`}
			data-umk-region-link
			className="tool-link inline-flex min-h-11 items-center"
		>
			{entry.label}
		</Link>
	) : (
		<span className="inline-flex min-h-11 items-center font-semibold text-slate-900">
			{entry.label}
		</span>
	);
}

const NOMINAL_NOTES: Partial<Record<UmkNominalKind, string>> = {
	estimasi: "Estimasi",
	"ikut-ump": "Ikut UMP",
};

function EntryNominal({ entry }: { entry: UmkDirectoryEntry }) {
	const { kind, label, formatted } = entry.display;
	const note = NOMINAL_NOTES[kind];
	if (!formatted) {
		return (
			<span className="shrink-0 text-right text-[0.8125rem] text-slate-600">
				{label}
			</span>
		);
	}
	return (
		<span className="flex shrink-0 flex-col-reverse text-right leading-snug">
			{note && (
				<span className="text-[0.8125rem] text-slate-600">{note} </span>
			)}
			<span
				className={`whitespace-nowrap tabular-nums ${
					note ? "text-slate-600" : "font-medium text-slate-900"
				}`}
			>
				{formatted}
			</span>
		</span>
	);
}

function UmpRow({ entry }: { entry: UmkDirectoryEntry }) {
	return (
		<article
			data-umk-entry
			data-jenis={entry.row.jenis}
			data-wilayah={entry.row.wilayah}
			data-provinsi={entry.row.provinsi}
			data-tahun={entry.row.tahun}
			className="bg-white px-4 pt-1 pb-3"
		>
			<div className="flex items-center justify-between gap-x-4">
				<EntryName entry={entry} />
				<EntryNominal entry={entry} />
			</div>
			<UmkSourceInfo row={entry.row} />
		</article>
	);
}

function ProvinceGroup({
	group,
	open,
}: {
	group: UmkProvinceGroup;
	open: boolean;
}) {
	return (
		<section data-umk-province={group.provinsi} aria-labelledby={group.id}>
			<ToolDisclosure
				as="h3"
				id={group.id}
				title={group.provinsi}
				aside={`${group.entries.length} wilayah`}
				open={open}
			>
				<ul className="tool-cells tool-pairs tool-cells-flush md:grid-cols-2">
					{group.entries.map((entry) => (
						<li
							key={entry.row.wilayah}
							data-umk-entry
							data-jenis={entry.row.jenis}
							data-wilayah={entry.row.wilayah}
							data-provinsi={entry.row.provinsi}
							data-tahun={entry.row.tahun}
							className="flex min-h-14 items-center justify-between gap-x-4 bg-white px-4 py-1.5"
						>
							<EntryName entry={entry} />
							<EntryNominal entry={entry} />
						</li>
					))}
				</ul>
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
			</ToolDisclosure>
		</section>
	);
}

export default function UmkListPage() {
	const [query, setQuery] = useState("");
	const [linkedProvince, setLinkedProvince] = useState("");
	const { hash } = useLocation();
	useEffect(() => setLinkedProvince(hash.slice(1)), [hash]);
	const searching = query.trim() !== "";
	const filtered = useMemo(() => searchDirectory(ENTRIES, query), [query]);
	const provinces = groupByProvince(
		filtered.filter((entry) => entry.row.jenis === "UMK")
	);
	const umpEntries = filtered.filter((entry) => entry.row.jenis === "UMP");

	return (
		<>
			<SEOHead
				title="UMK & UMP 2027 per Kota dan Provinsi"
				description={`UMK 2027 di ${UMK_TOTAL} kota dan kabupaten serta UMP di 38 provinsi, lengkap dengan dasar penetapan dan sumbernya. Cari UMR kota Anda.`}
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
					description: `Daftar UMP 2027 semua provinsi dan UMK 2027 di ${UMK_TOTAL} kota dan kabupaten beserta dasar penetapan, sumber, dan tanggal data.`,
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
				}).replace(/</g, "\\u003c")}
			/>

			<ToolPage
				data-umk-page="list"
				path={UMK_LIST_PATH}
				title="UMK & UMP 2027 per Kota dan Provinsi"
				art={{ name: "umk", alt: REGION_ART.umk }}
				basis="Data 30 Desember 2026"
				intro={`Cari UMK 2027 di ${UMK_TOTAL} kota dan kabupaten atau UMP 2027 di semua provinsi, lengkap dengan dasar penetapan dan sumbernya. UMR adalah sebutan populer untuk angka yang sama.`}
				promo={{
					title: "Hitung komponen gaji dan administrasi karyawan",
					text: "Pakai angka upah minimum ini untuk PPh 21, THR, dan slip gaji, atau kelola payroll di Omniflow HRIS.",
				}}
			>
				<div className="tool-panel p-4 sm:px-5">
					<label htmlFor="umk-search" className="tool-label">
						Cari kota, kabupaten, atau provinsi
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
								placeholder="Contoh: cikarang, jakarta, bali"
								className="tool-input !pl-9"
							/>
						</div>
						<p data-umk-count aria-live="polite">
							{searching
								? `${filtered.length} hasil`
								: `${ENTRIES.length} wilayah`}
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
						lead={
							searching
								? undefined
								: `Buka provinsi untuk melihat angkanya, urut dari yang tertinggi. ${UMK_ESTIMATES} wilayah masih berlabel estimasi karena SK gubernurnya belum ditemukan, jadi jangan dipakai sebagai acuan membayar upah. DKI Jakarta hanya memakai UMP.`
						}
					>
						<div className="tool-disclosures">
							{provinces.map((group) => (
								<ProvinceGroup
									key={group.id}
									group={group}
									open={searching || group.id === linkedProvince}
								/>
							))}
						</div>
					</ToolSection>
				)}

				{umpEntries.length > 0 && (
					<ToolSection id="ump-provinces-title" title="UMP 2027 semua provinsi">
						<div className="tool-disclosures">
							<ToolDisclosure
								as="h3"
								title="Daftar UMP per provinsi"
								aside={`${umpEntries.length} provinsi`}
								open={searching}
							>
								<div className="tool-cells tool-pairs tool-cells-flush md:grid-cols-2">
									{umpEntries.map((entry) => (
										<UmpRow key={entry.row.provinsi} entry={entry} />
									))}
								</div>
							</ToolDisclosure>
						</div>
					</ToolSection>
				)}

				<UmkLegalNote />
			</ToolPage>
		</>
	);
}
