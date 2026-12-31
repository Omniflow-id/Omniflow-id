import JsonLd from "../../components/JsonLd";
import SEOHead from "../../components/SEOHead";
import { DISC_TRAITS } from "../../lib/tools/disc";
import DiscTest from "./DiscTest";
import { ToolFaq, ToolPage, ToolSection } from "./ToolLayout";

const ROUTE = "/id/tools/tes-disc-online";

export default function TesDiscOnlinePage() {
	return (
		<>
			<SEOHead
				title="Tes DISC Online Gratis: 24 Soal, Langsung Lihat Hasil"
				description="Kerjakan tes DISC online gratis 24 soal dalam 30 menit. Lihat gaya kerja dominan dan gaya kedua Anda di halaman yang sama setelah jawaban dikirim."
				keywords="tes disc online, tes disc gratis, tes disc, psikotes online, tes kepribadian disc, contoh soal tes disc"
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Tes DISC Gratis Omniflow",
					url: `https://omniflow.id${ROUTE}`,
					inLanguage: "id",
					description:
						"Tes DISC online 24 soal dengan waktu 30 menit. Hasil tampil di halaman yang sama.",
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
				})}
			/>

			<ToolPage
				path={ROUTE}
				title="Tes DISC Gratis"
				basis="24 soal, 30 menit"
				art={{
					name: "tes-disc-online",
					alt: "Empat rekan kerja dengan gaya kerja berbeda di satu meja",
					compact: true,
				}}
				intro="Pilih pernyataan yang paling dan kurang sesuai dengan diri Anda, lalu lihat gaya kerja yang paling menonjol."
				promo={{
					title: "Butuh tes DISC untuk pelamar atau karyawan?",
					text: "Profilex, modul asesmen Omniflow, mengirim undangan tes dan mengumpulkan hasil peserta di satu tempat.",
					primary: {
						to: "/id/modules/profilex",
						label: "Pakai tes ini untuk rekrutmen",
					},
				}}
			>
				<div className="disc-page">
					<DiscTest />
				</div>

				<ToolSection
					id="empat-gaya-disc"
					title="Empat gaya dalam tes DISC"
					lead="Setiap orang punya keempatnya dengan kadar berbeda. Hasil tes menampilkan skor keempatnya dan dua yang paling menonjol."
				>
					<dl className="tool-cells md:grid-cols-2">
						{Object.values(DISC_TRAITS).map((trait) => (
							<div key={trait.name} className="tool-cell">
								<dt className="font-semibold text-slate-900">
									{trait.name}: {trait.focus.toLowerCase()}
								</dt>
								<dd className="mt-1">{trait.description}</dd>
							</div>
						))}
					</dl>
				</ToolSection>

				<ToolFaq
					id="faq-disc"
					title="Pertanyaan tentang tes DISC"
					items={[
						{
							q: "Bagaimana cara mengerjakan tes DISC?",
							a: "Setiap soal berisi empat pernyataan. Pilih satu yang paling sesuai dan satu yang kurang sesuai dengan diri Anda. Tidak ada jawaban benar atau salah.",
						},
						{
							q: "Bagaimana kalau internet putus di tengah tes?",
							a: "Jawaban yang belum terkirim disimpan di browser dan dikirim ulang saat tersambung. Waktu tetap berjalan selama Anda terputus.",
						},
						{
							q: "Kapan hasilnya keluar?",
							a: "Biasanya kurang dari satu menit setelah jawaban dikirim. Hasil tampil di halaman ini, bisa diunduh sebagai PDF, dan tidak dikirim lewat email.",
						},
						{
							q: "Siapa yang bisa melihat hasil saya?",
							a: "Anda, lewat browser yang dipakai mengerjakan tes. Data peserta juga tersimpan di Profilex, sehingga tim Omniflow yang mengelolanya bisa melihatnya.",
						},
					]}
				/>
			</ToolPage>
		</>
	);
}
