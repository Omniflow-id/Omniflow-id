import { AlertTriangle } from "lucide-react";
import { useMemo, useState } from "react";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import { formatTanggalIndonesia } from "../../lib/tools/employment-letter";
import {
	buildWarningLetter,
	type TingkatSp,
	type WarningLetterInput,
} from "../../lib/tools/warning-letter";
import {
	DateField,
	LetterDocument,
	LetterResult,
	TextField,
} from "./LetterShared";
import {
	ToolDisclosure,
	ToolForm,
	ToolPage,
	ToolWorkspace,
} from "./ToolLayout";

const ROUTE = "/id/tools/surat-peringatan";

const EXAMPLE: WarningLetterInput = {
	tingkat: 1,
	namaPerusahaan: "PT Contoh Maju Bersama",
	alamatPerusahaan: "Jl. Contoh Raya No. 10, Jakarta Barat",
	nomorSurat: "021/HRD/I/2027",
	tempatSurat: "Jakarta",
	tanggalSurat: "2027-01-11",
	namaKaryawan: "Budi Santoso",
	jabatan: "Staf Gudang",
	nomorIndukKaryawan: "EMP-001",
	pelanggaran:
		"datang terlambat lebih dari 30 menit sebanyak empat kali dalam dua minggu tanpa pemberitahuan",
	tanggalPelanggaran: "2027-01-08",
	aturan: "Pasal 12 Peraturan Perusahaan tentang jam kerja",
	perbaikan:
		"hadir sesuai jam kerja dan memberi tahu atasan sebelum jam masuk jika berhalangan",
	masaBerlakuBulan: 6,
	tanggalSpSebelumnya: "",
	namaPenandatangan: "Siti Rahma",
	jabatanPenandatangan: "Manajer HRD",
};

const EMPTY: WarningLetterInput = {
	tingkat: 1,
	namaPerusahaan: "",
	tempatSurat: "",
	tanggalSurat: "",
	namaKaryawan: "",
	jabatan: "",
	pelanggaran: "",
	tanggalPelanggaran: "",
	masaBerlakuBulan: 6,
	namaPenandatangan: "",
	jabatanPenandatangan: "",
};

const LANJUTAN = [
	{
		judul: "Contoh surat peringatan 2 (SP 2)",
		letter: buildWarningLetter({
			...EXAMPLE,
			tingkat: 2,
			nomorSurat: "034/HRD/III/2027",
			tanggalSurat: "2027-03-08",
			tanggalPelanggaran: "2027-03-05",
			tanggalSpSebelumnya: "2027-01-11",
		}).letter,
	},
	{
		judul: "Contoh surat peringatan 3 (SP 3)",
		letter: buildWarningLetter({
			...EXAMPLE,
			tingkat: 3,
			nomorSurat: "052/HRD/V/2027",
			tanggalSurat: "2027-05-10",
			tanggalPelanggaran: "2027-05-07",
			tanggalSpSebelumnya: "2027-03-08",
		}).letter,
	},
];

export default function SuratPeringatanPage() {
	const [form, setForm] = useState<WarningLetterInput>(EXAMPLE);
	const result = useMemo(() => buildWarningLetter(form), [form]);

	function update<K extends keyof WarningLetterInput>(
		key: K,
		value: WarningLetterInput[K]
	) {
		setForm((current) => ({ ...current, [key]: value }));
	}

	return (
		<>
			<SEOHead
				title="Contoh Surat Peringatan SP 1, SP 2, dan SP 3"
				description="Contoh surat peringatan kerja SP 1, SP 2, dan SP 3 yang bisa diisi dan dicetak. Masa berlakunya dihitung otomatis, lengkap dengan aturan UU 27/2026."
				keywords="contoh surat sp 1, contoh surat peringatan kerja, surat peringatan karyawan, sp 1 sp 2 sp 3"
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Generator Surat Peringatan Omniflow",
					url: `https://omniflow.id${ROUTE}`,
					inLanguage: "id",
					description:
						"Pembuat surat peringatan karyawan SP 1, SP 2, dan SP 3 di browser dengan hitungan masa berlaku.",
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
				}).replace(/</g, "\\u003c")}
			/>

			<ToolPage
				path={ROUTE}
				title="Contoh Surat Peringatan Kerja (SP 1, 2, 3)"
				basis="UU 27/2026 Pasal 231 dan PP 35/2021 Pasal 52"
				printable
				art={{
					name: "surat-peringatan",
					alt: "Staf HR dan karyawan berbicara di meja dengan surat di antara mereka",
					compact: true,
				}}
				intro="Pilih tingkat peringatan, isi pelanggarannya, lalu cetak atau simpan sebagai PDF. Tanggal akhir masa berlaku dihitung dari tanggal surat."
				promo={{
					title: "Simpan riwayat surat di profil karyawan",
					text: "Di Omniflow HRIS, dokumen dan riwayat kerja karyawan bisa dibuka dari satu profil.",
				}}
				whatsapp={{
					label: "Tanya Omniflow HRIS via WhatsApp",
					message:
						"Halo Omniflow, saya baru membuat surat peringatan di omniflow.id dan ingin tahu cara menyimpan dokumen karyawan di Omniflow HRIS.",
				}}
			>
				<ToolWorkspace>
					<ToolForm printable onClear={() => setForm(EMPTY)}>
						<section>
							<h2>Peringatan</h2>
							<div className="tool-fields">
								<div>
									<label htmlFor="sp-level" className="tool-label">
										Tingkat
									</label>
									<select
										id="sp-level"
										value={form.tingkat}
										onChange={(event) =>
											update("tingkat", Number(event.target.value) as TingkatSp)
										}
										className="tool-input"
									>
										<option value={1}>SP 1 (pertama)</option>
										<option value={2}>SP 2 (kedua)</option>
										<option value={3}>SP 3 (ketiga)</option>
									</select>
								</div>
								<div>
									<label htmlFor="sp-duration" className="tool-label">
										Masa Berlaku
									</label>
									<select
										id="sp-duration"
										value={form.masaBerlakuBulan}
										onChange={(event) =>
											update("masaBerlakuBulan", Number(event.target.value))
										}
										className="tool-input"
									>
										{[1, 2, 3, 4, 5, 6].map((bulan) => (
											<option key={bulan} value={bulan}>
												{bulan} bulan
											</option>
										))}
									</select>
								</div>
								<DateField
									id="incident-date"
									label="Tanggal Pelanggaran"
									value={form.tanggalPelanggaran}
									onChange={(value) => update("tanggalPelanggaran", value)}
								/>
								{form.tingkat > 1 && (
									<DateField
										id="previous-date"
										label={`Tanggal SP ${form.tingkat - 1}`}
										value={form.tanggalSpSebelumnya ?? ""}
										onChange={(value) => update("tanggalSpSebelumnya", value)}
									/>
								)}
								<div className="sm:col-span-2">
									<label htmlFor="incident" className="tool-label">
										Pelanggaran
									</label>
									<textarea
										id="incident"
										rows={3}
										placeholder="Tulis kejadian yang bisa dibuktikan"
										value={form.pelanggaran ?? ""}
										onChange={(event) =>
											update("pelanggaran", event.target.value)
										}
										className="tool-input"
									/>
								</div>
								<TextField
									id="rule"
									label="Aturan yang Dilanggar"
									optional
									value={form.aturan ?? ""}
									onChange={(event) => update("aturan", event.target.value)}
								/>
								<TextField
									id="improvement"
									label="Perbaikan yang Diminta"
									optional
									value={form.perbaikan ?? ""}
									onChange={(event) => update("perbaikan", event.target.value)}
								/>
							</div>
						</section>
						<section>
							<h2>Karyawan</h2>
							<div className="tool-fields">
								<TextField
									id="employee-name"
									label="Nama Karyawan"
									value={form.namaKaryawan}
									onChange={(event) =>
										update("namaKaryawan", event.target.value)
									}
								/>
								<TextField
									id="employee-title"
									label="Jabatan"
									value={form.jabatan}
									onChange={(event) => update("jabatan", event.target.value)}
								/>
								<TextField
									id="employee-id"
									label="Nomor Induk Karyawan"
									optional
									value={form.nomorIndukKaryawan ?? ""}
									onChange={(event) =>
										update("nomorIndukKaryawan", event.target.value)
									}
								/>
							</div>
						</section>
						<section>
							<h2>Perusahaan dan surat</h2>
							<div className="tool-fields">
								<TextField
									id="company-name"
									label="Nama Perusahaan"
									value={form.namaPerusahaan}
									onChange={(event) =>
										update("namaPerusahaan", event.target.value)
									}
								/>
								<TextField
									id="company-address"
									label="Alamat Perusahaan"
									optional
									value={form.alamatPerusahaan ?? ""}
									onChange={(event) =>
										update("alamatPerusahaan", event.target.value)
									}
								/>
								<TextField
									id="letter-number"
									label="Nomor Surat"
									optional
									value={form.nomorSurat ?? ""}
									onChange={(event) => update("nomorSurat", event.target.value)}
								/>
								<TextField
									id="letter-place"
									label="Tempat Surat"
									value={form.tempatSurat}
									onChange={(event) =>
										update("tempatSurat", event.target.value)
									}
								/>
								<DateField
									id="letter-date"
									label="Tanggal Surat"
									value={form.tanggalSurat}
									onChange={(value) => update("tanggalSurat", value)}
								/>
							</div>
						</section>
						<section>
							<h2>Penanda tangan</h2>
							<div className="tool-fields">
								<TextField
									id="signer-name"
									label="Nama"
									value={form.namaPenandatangan}
									onChange={(event) =>
										update("namaPenandatangan", event.target.value)
									}
								/>
								<TextField
									id="signer-title"
									label="Jabatan"
									value={form.jabatanPenandatangan}
									onChange={(event) =>
										update("jabatanPenandatangan", event.target.value)
									}
								/>
							</div>
						</section>
						{result.warnings.map((warning) => (
							<output
								key={warning}
								className="tool-note tool-note-warning flex gap-2"
							>
								<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
								<span>{warning}</span>
							</output>
						))}
						{result.berlakuSampai && (
							<output className="tool-note block">
								Berlaku sampai {formatTanggalIndonesia(result.berlakuSampai)}.
							</output>
						)}
						<p className="tool-note">
							Isi surat dan penggunaannya menjadi tanggung jawab perusahaan.
							Periksa lagi sebelum ditandatangani.
						</p>
					</ToolForm>

					<LetterResult
						label={`Surat peringatan ${form.tingkat}`}
						errors={result.errors}
					>
						{result.letter && (
							<LetterDocument
								letter={result.letter}
								testId="warning-letter-preview"
							/>
						)}
					</LetterResult>
				</ToolWorkspace>

				<div className="tool-section tool-disclosures print:hidden">
					{LANJUTAN.map(
						({ judul, letter }) =>
							letter && (
								<ToolDisclosure key={judul} title={judul}>
									<LetterDocument
										letter={letter}
										testId="warning-letter-example"
										compact
									/>
								</ToolDisclosure>
							)
					)}
					<ToolDisclosure title="Aturan SP 1, SP 2, dan SP 3">
						<ul className="tool-list">
							<li>
								Pelanggaran biasa baru bisa menjadi alasan PHK setelah SP 1, SP
								2, dan SP 3 diberikan berturut-turut (UU 27/2026 Pasal 231 huruf
								k).
							</li>
							<li>
								Tiap SP berlaku paling lama 6 bulan, kecuali perjanjian kerja,
								peraturan perusahaan, atau perjanjian kerja bersama menetapkan
								lain.
							</li>
							<li>
								Jika masa berlaku sudah lewat, pelanggaran berikutnya dihitung
								lagi dari peringatan pertama (penjelasan Pasal 52 PP 35/2021).
							</li>
							<li>
								Peraturan perusahaan dapat menyebut pelanggaran tertentu yang
								langsung mendapat peringatan pertama dan terakhir.
							</li>
						</ul>
						<p>
							Dasar:{" "}
							<a
								href="https://peraturan.bpk.go.id/Details/359755/uu-no-27-tahun-2026-pelindungan-ketenagakerjaan"
								className="tool-link"
							>
								UU 27/2026
							</a>{" "}
							dan{" "}
							<a
								href="https://peraturan.bpk.go.id/Details/161904/pp-no-35-tahun-2021"
								className="tool-link"
							>
								PP 35/2021
							</a>
							, yang tetap berlaku selama isinya tidak bertentangan dengan
							undang-undang itu (Pasal 310). Aturan pelaksana baru belum terbit
							saat halaman ini ditulis.
						</p>
						<p>
							Jika prosesnya berlanjut ke pemutusan hubungan kerja, siapkan{" "}
							<Link to="/id/tools/surat-phk" className="tool-link">
								surat PHK
							</Link>{" "}
							dan hitung{" "}
							<Link to="/id/tools/kalkulator-pesangon" className="tool-link">
								pesangonnya
							</Link>
							.
						</p>
					</ToolDisclosure>
				</div>
			</ToolPage>
		</>
	);
}
