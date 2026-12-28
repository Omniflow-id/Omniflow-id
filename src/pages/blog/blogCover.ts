import type { BlogSummary } from "../../types/blog";
import { bannerSize } from "./bannerSize";

const topics = new Map([
	["choosing-hris-software-indonesia", "memilih-aplikasi-hris-indonesia"],
	[
		"database-optimization-application-performance",
		"optimasi-database-untuk-performa-aplikasi",
	],
	[
		"digital-transformation-hris-companies",
		"transformasi-digital-hris-perusahaan",
	],
	["general-journal-example", "jurnal-umum"],
	[
		"guide-choosing-erp-manufacturing-companies",
		"panduan-memilih-erp-untuk-perusahaan-manufaktur",
	],
	["how-to-calculate-thr-indonesia", "cara-menghitung-thr"],
	["income-statement-example-indonesia", "laporan-laba-rugi"],
	["indonesia-fixed-term-contract-law-27-2026", "aturan-pkwt-uu-27-2026"],
	[
		"indonesia-labour-protection-law-27-2026",
		"uu-pelindungan-ketenagakerjaan-27-2026",
	],
	["indonesia-payslip", "slip-gaji"],
	["pkwt-vs-pkwtt-indonesia", "pkwt-dan-pkwtt"],
	["sales-management-platform", "platform-manajemen-penjualan"],
	["stock-card-fifo-weighted-average", "kartu-stok-barang"],
	["stock-opname-inventory-count", "stock-opname"],
	["telemarketing-software", "software-telemarketing"],
	["what-is-crm", "crm-adalah"],
]);

const illustrations = import.meta.glob<string>("../../assets/blog-og/*.webp", {
	eager: true,
	import: "default",
	query: "?url",
});

export function blogCover(post: Pick<BlogSummary, "slug" | "banner_url">) {
	const topic = topics.get(post.slug.replace(/-zh$/, "")) ?? post.slug;
	const asset = illustrations[`../../assets/blog-og/blog-${topic}.webp`];
	if (asset) {
		return { src: asset, width: 1200, height: 630 };
	}
	const src = post.banner_url?.trim();
	const [width, height] = bannerSize(src);
	return { src, width, height };
}
