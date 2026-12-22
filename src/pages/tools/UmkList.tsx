import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import rawDataset from "../../data/upah-minimum/2027.json";
import {
	getDirectoryEntries,
	searchDirectory,
	UMK_LIST_PATH,
	type UmkDataset,
	type UmkDirectoryEntry,
} from "../../lib/tools/umk";
import { ToolPage, ToolSection } from "./ToolLayout";
import { UmkLegalNote, UmkNominalCard } from "./UmkShared";

const dataset = rawDataset as unknown as UmkDataset;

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
				{entry.row.jenis === "UMK" && (
					<span className="text-xs text-slate-500">{entry.row.provinsi}</span>
				)}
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

export default function UmkListPage() {
	const [query, setQuery] = useState("");
	const entries = useMemo(() => getDirectoryEntries(dataset), []);
	const filtered = useMemo(
		() => searchDirectory(entries, query),
		[entries, query]
	);
	const umkEntries = filtered.filter((entry) => entry.row.jenis === "UMK");
	const umpEntries = filtered.filter((entry) => entry.row.jenis === "UMP");

	return (
		<>
			<SEOHead
				title="UMK & UMP 2027 per Kota dan Provinsi"
				description="Daftar UMK 2027 wilayah prioritas dan UMP 2027 38 provinsi beserta nomor SK, sumber, status verifikasi, dan tanggal data. Cari kota, alias seperti Cikarang, atau UMR Jakarta dan UMR Bali."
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
					description:
						"Daftar UMP 2027 semua provinsi dan UMK 2027 wilayah prioritas beserta nomor SK, sumber, dan tanggal data.",
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
				}).replace(/</g, "\\u003c")}
			/>

			<ToolPage
				data-umk-page="list"
				path={UMK_LIST_PATH}
				title="UMK & UMP 2027 per Kota dan Provinsi"
				basis="Data 20 Desember 2026"
				intro="Daftar UMK 2027 untuk wilayah prioritas dan UMP 2027 seluruh provinsi, dengan nomor SK, tautan sumber, status verifikasi, dan tanggal data. Istilah UMR sering dipakai masyarakat untuk mencari angka yang sama."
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
							Menampilkan {filtered.length} dari {entries.length} wilayah.
						</p>
					</div>
				</div>

				{filtered.length === 0 && (
					<output className="tool-note block text-sm">
						Tidak ada wilayah yang cocok. Coba nama kota, kabupaten, atau
						provinsi lain.
					</output>
				)}

				{umkEntries.length > 0 && (
					<ToolSection
						id="umk-priority-title"
						title={<>UMK 2027 wilayah prioritas ({umkEntries.length})</>}
						lead="15 wilayah dengan angka UMK sendiri dan 5 kabupaten Bali yang ikut UMP Bali."
					>
						<DirectoryGrid entries={umkEntries} />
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
