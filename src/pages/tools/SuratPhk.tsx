import { AlertTriangle } from "lucide-react";
import { useMemo, useState } from "react";
import JsonLd from "../../components/JsonLd";
import { Link } from "../../components/Link";
import SEOHead from "../../components/SEOHead";
import { ATURAN_ALASAN } from "../../lib/tools/pesangon";
import {
	ALASAN_SURAT,
	type AlasanSurat,
	buildTerminationLetter,
	type TerminationLetterInput,
} from "../../lib/tools/termination-letter";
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

const ROUTE = "/id/tools/surat-phk";

const EXAMPLE: TerminationLetterInput = {
	alasan: "tutup-permanen",
	keterangan: "",
	namaPerusahaan: "PT Contoh Maju Bersama",
	alamatPerusahaan: "Jl. Contoh Raya No. 10, Jakarta Barat",
	nomorSurat: "030/HRD/II/2027",
	tempatSurat: "Jakarta",
	tanggalSurat: "2027-02-01",
	namaKaryawan: "Budi Santoso",
	jabatan: "Staf Gudang",
	nomorIndukKaryawan: "EMP-001",
	tanggalBerakhir: "2027-02-28",
	tanggalBipartit: "2027-01-25",
	namaPenandatangan: "Siti Rahma",
	jabatanPenandatangan: "Manajer HRD",
};

const EMPTY: TerminationLetterInput = {
	alasan: "tutup-permanen",
	namaPerusahaan: "",
	tempatSurat: "",
	tanggalSurat: "",
	namaKaryawan: "",
	jabatan: "",
	tanggalBerakhir: "",
	namaPenandatangan: "",
	jabatanPenandatangan: "",
};

export default function SuratPhkPage() {
	const [form, setForm] = useState<TerminationLetterInput>(EXAMPLE);
	const result = useMemo(() => buildTerminationLetter(form), [form]);

	function update<K extends keyof TerminationLetterInput>(
		key: K,
		value: TerminationLetterInput[K]
	) {
		setForm((current) => ({ ...current, [key]: value }));
	}

	return (
		<>
			<SEOHead
				title="Contoh Surat PHK Karyawan Sesuai UU 27/2026"
				description="Contoh surat PHK karyawan yang bisa diisi dan dicetak. Pilih alasannya, cek jarak 14 hari kerja, dan lihat hak pesangon menurut UU 27/2026."
				keywords="contoh surat phk, surat phk karyawan, surat pemutusan hubungan kerja, surat pemberitahuan phk"
				type="website"
			/>
			<JsonLd
				json={JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebApplication",
					name: "Generator Surat PHK Omniflow",
					url: `https://omniflow.id${ROUTE}`,
					inLanguage: "id",
					description:
						"Pembuat surat pemberitahuan pemutusan hubungan kerja di browser dengan cek jarak hari kerja.",
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
				}).replace(/</g, "\\u003c")}
			/>

			<ToolPage
				path={ROUTE}
				title="Contoh Surat PHK Karyawan"
				basis="UU 27/2026 Pasal 228 sampai 247 dan PP 35/2021 Pasal 37"
				printable
				art={{
					name: "surat-peringatan",
					alt: "Staf HR dan karyawan berbicara di meja dengan surat di antara mereka",
					compact: true,
				}}
				intro="Surat pemberitahuan berakhirnya hubungan kerja untuk karyawan tetap. Pilih alasan, isi tanggalnya, lalu cetak atau simpan sebagai PDF."
				promo={{
					title: "Data masa kerja dan upah di satu tempat",
					text: "Omniflow HRIS menyimpan data karyawan yang dipakai untuk menghitung hak akhir hubungan kerja.",
				}}
				whatsapp={{
					label: "Tanya Omniflow HRIS via WhatsApp",
					message:
						"Halo Omniflow, saya baru membuka generator surat PHK di omniflow.id dan ingin bertanya tentang Omniflow HRIS.",
				}}
			>
				<ToolWorkspace>
					<ToolForm printable onClear={() => setForm(EMPTY)}>
						<section>
							<h2>Pemutusan hubungan kerja</h2>
							<div className="tool-fields">
								<div className="sm:col-span-2">
									<label htmlFor="reason" className="tool-label">
										Alasan
									</label>
									<select
										id="reason"
										value={form.alasan}
										onChange={(event) =>
											update("alasan", event.target.value as AlasanSurat)
										}
										className="tool-input"
									>
										{(Object.keys(ALASAN_SURAT) as AlasanSurat[]).map(
											(alasan) => (
												<option key={alasan} value={alasan}>
													{ATURAN_ALASAN[alasan].label}
												</option>
											)
										)}
									</select>
								</div>
								<DateField
									id="end-date"
									label="Hubungan Kerja Berakhir"
									value={form.tanggalBerakhir}
									onChange={(value) => update("tanggalBerakhir", value)}
								/>
								{form.alasan !== "pensiun" && (
									<DateField
										id="bipartite-date"
										label="Tanggal Perundingan Bipartit"
										optional
										value={form.tanggalBipartit ?? ""}
										onChange={(value) => update("tanggalBipartit", value)}
									/>
								)}
								<div className="sm:col-span-2">
									<label htmlFor="details" className="tool-label">
										Keterangan (opsional)
									</label>
									<textarea
										id="details"
										rows={3}
										placeholder="Satu atau dua kalimat, misalnya nomor SP atau tanggal penutupan"
										value={form.keterangan ?? ""}
										onChange={(event) =>
											update("keterangan", event.target.value)
										}
										className="tool-input"
									/>
								</div>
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
						{result.hariKerja !== null && (
							<output className="tool-note block">
								Jarak surat ke tanggal berakhir: {result.hariKerja} hari kerja,
								Senin sampai Jumat. Libur nasional belum dikurangi.
							</output>
						)}
						<p className="tool-note">
							Isi surat dan penggunaannya menjadi tanggung jawab perusahaan.
							Periksa lagi sebelum ditandatangani.
						</p>
					</ToolForm>

					<LetterResult label="Surat PHK" errors={result.errors}>
						{result.letter && (
							<LetterDocument
								letter={result.letter}
								testId="termination-letter-preview"
							/>
						)}
					</LetterResult>
				</ToolWorkspace>

				<div className="tool-section tool-disclosures print:hidden">
					<ToolDisclosure title="Langkah sebelum surat PHK dikirim">
						<ol className="tool-list">
							<li>
								Rundingkan dulu secara bipartit dengan karyawan atau serikat
								pekerjanya. Perundingan harus selesai paling lama 30 hari kerja
								(UU 27/2026 Pasal 228).
							</li>
							<li>
								Sampaikan surat paling lama 14 hari kerja sebelum hubungan kerja
								berakhir, atau 7 hari kerja bila karyawan masih dalam masa
								percobaan (PP 35/2021 Pasal 37).
							</li>
							<li>
								Tulis maksud dan alasan PHK, kompensasi, dan hak lain yang
								timbul (penjelasan Pasal 37 ayat 3).
							</li>
							<li>
								Jika karyawan tidak menolak, laporkan PHK ke dinas
								ketenagakerjaan (PP 35/2021 Pasal 38).
							</li>
						</ol>
						<p>
							Perundingan tidak diwajibkan untuk pengunduran diri, kontrak yang
							selesai, usia pensiun, dan karyawan yang meninggal (Pasal 229).
						</p>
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
					</ToolDisclosure>
					<ToolDisclosure title="Menghitung hak karyawan yang di-PHK">
						<p>
							Besarnya mengikuti masa kerja, upah, dan alasan PHK. Hitung di{" "}
							<Link to="/id/tools/kalkulator-pesangon" className="tool-link">
								kalkulator pesangon
							</Link>
							, lalu lampirkan rinciannya. Usaha mikro dan kecil memakai besaran
							hasil kesepakatan dengan karyawan (Pasal 250), jadi sesuaikan
							kalimatnya di surat.
						</p>
						<p>
							Untuk kontrak yang habis masanya, pakai{" "}
							<Link
								to="/id/tools/surat-perpanjangan-kontrak"
								className="tool-link"
							>
								surat kontrak tidak diperpanjang
							</Link>{" "}
							dan{" "}
							<Link
								to="/id/tools/kalkulator-kompensasi-pkwt"
								className="tool-link"
							>
								kalkulator kompensasi PKWT
							</Link>
							.
						</p>
					</ToolDisclosure>
					<ToolDisclosure title="Alasan yang dilarang untuk PHK">
						<p>
							Pasal 230 UU 27/2026 melarang PHK antara lain karena sakit yang
							belum melewati 12 bulan terus-menerus, menikah, hamil, melahirkan,
							menjalankan ibadah, atau menjadi anggota serikat pekerja. PHK
							dengan alasan itu batal demi hukum dan karyawan wajib dipekerjakan
							kembali.
						</p>
					</ToolDisclosure>
				</div>
			</ToolPage>
		</>
	);
}
