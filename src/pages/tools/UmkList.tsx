import { ArrowLeft, Landmark, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../../components/SEOHead";
import rawDataset from "../../data/upah-minimum/2027.json";
import {
	getDirectoryEntries,
	searchDirectory,
	UMK_LIST_PATH,
	type UmkDataset,
	type UmkDirectoryEntry,
} from "../../lib/tools/umk";
import { UmkCta, UmkLegalNote, UmkNominalCard } from "./UmkShared";

const dataset = rawDataset as unknown as UmkDataset;

function DirectoryCard({ entry }: { entry: UmkDirectoryEntry }) {
	return (
		<article
			data-umk-entry
			data-jenis={entry.row.jenis}
			data-wilayah={entry.row.wilayah}
			data-provinsi={entry.row.provinsi}
			data-tahun={entry.row.tahun}
			className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
		>
			<div className="flex flex-wrap items-baseline justify-between gap-2">
				<h3 className="text-lg font-bold text-slate-900">
					{entry.page ? (
						<Link
							to={`${UMK_LIST_PATH}/${entry.page.slug}`}
							data-umk-region-link
							className="text-blue-700 hover:underline"
						>
							{entry.label}
						</Link>
					) : (
						<span>{entry.label}</span>
					)}
				</h3>
				<span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
					{entry.row.jenis} 2027 · {entry.row.provinsi}
				</span>
			</div>
			<UmkNominalCard row={entry.row} display={entry.display} />
		</article>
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

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	return (
		<>
			<SEOHead
				title="UMK & UMP 2027 per Kota dan Provinsi"
				description="Daftar UMK 2027 wilayah prioritas dan UMP 2027 38 provinsi beserta nomor SK, sumber, status verifikasi, dan tanggal data. Cari kota, alias seperti Cikarang, atau UMR Jakarta dan UMR Bali."
				keywords="umk 2027, umr 2027, umr jakarta, umr bali, umr cikarang, upah minimum 2027, ump 2027"
				type="website"
			/>
			<script type="application/ld+json">
				{JSON.stringify({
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
			</script>

			<div
				data-umk-page="list"
				className="min-h-screen bg-slate-50 pt-28 pb-20 lg:pt-36"
			>
				<div className="container-enterprise">
					<Link
						to="/id/tools"
						className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
					>
						<ArrowLeft className="h-4 w-4" />
						Kembali ke Tools Gratis
					</Link>

					<div className="mt-6 max-w-3xl">
						<span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3.5 py-1 text-xs font-semibold text-blue-700">
							<Landmark className="h-3.5 w-3.5" />
							Data 20 Desember 2026
						</span>
						<h1 className="mt-4 text-slate-900">
							UMK &amp; UMP 2027 per Kota dan Provinsi
						</h1>
						<p className="mt-4 text-lg text-slate-600">
							Daftar UMK 2027 untuk wilayah prioritas dan UMP 2027 seluruh
							provinsi, dengan nomor SK, tautan sumber, status verifikasi, dan
							tanggal data. Istilah UMR sering dipakai masyarakat untuk mencari
							angka yang sama.
						</p>
					</div>

					<div className="mt-8 max-w-xl">
						<label
							htmlFor="umk-search"
							className="block text-sm font-semibold text-slate-700"
						>
							Cari wilayah atau provinsi
						</label>
						<div className="relative mt-2">
							<Search
								className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
								aria-hidden="true"
							/>
							<input
								id="umk-search"
								type="search"
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								placeholder="Contoh: umr cikarang 2027, umr jakarta, umr bali"
								className="form-input !py-2.5 !pl-10 !pr-4 text-sm"
							/>
						</div>
						<p data-umk-count className="mt-2 text-sm text-slate-500">
							Menampilkan {filtered.length} dari {entries.length} wilayah.
						</p>
					</div>

					{filtered.length === 0 && (
						<output className="mt-8 block rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
							Tidak ada wilayah yang cocok dengan pencarian itu.
						</output>
					)}

					<div className="mt-10 space-y-12">
						<section aria-labelledby="umk-priority-title">
							<h2
								id="umk-priority-title"
								className="text-2xl font-bold text-slate-900"
							>
								UMK 2027 wilayah prioritas ({umkEntries.length})
							</h2>
							<p className="mt-2 text-sm leading-7 text-slate-600">
								15 wilayah dengan angka UMK sendiri dan 5 kabupaten Bali yang
								ikut UMP Bali. Hanya wilayah tahap 1 yang tertaut ke halaman
								wilayah.
							</p>
							<div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
								{umkEntries.map((entry) => (
									<DirectoryCard
										key={`${entry.row.jenis}|${entry.row.wilayah}|${entry.row.provinsi}`}
										entry={entry}
									/>
								))}
							</div>
						</section>

						<section aria-labelledby="ump-provinces-title">
							<h2
								id="ump-provinces-title"
								className="text-2xl font-bold text-slate-900"
							>
								UMP 2027 semua provinsi ({umpEntries.length})
							</h2>
							<p className="mt-2 text-sm leading-7 text-slate-600">
								Daftar UMP 2027 untuk 38 provinsi. Provinsi dengan angka
								diragukan ditandai tanpa nominal final.
							</p>
							<div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
								{umpEntries.map((entry) => (
									<DirectoryCard
										key={`${entry.row.jenis}|${entry.row.wilayah}|${entry.row.provinsi}`}
										entry={entry}
									/>
								))}
							</div>
						</section>
					</div>

					<div className="mt-12 space-y-6">
						<UmkLegalNote />
						<UmkCta />
					</div>
				</div>
			</div>
		</>
	);
}
