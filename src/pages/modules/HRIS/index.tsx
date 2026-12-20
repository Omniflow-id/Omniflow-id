import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import SEOHead from "../../../components/SEOHead";
import StructuredData from "../../../components/StructuredData";
import Benefits from "./components/Benefits";
import CTASection from "./components/CTASection";
import Features from "./components/Features";
import HeroSection from "./components/HeroSection";
import Screenshots from "./components/Screenshots";
import Testimonials from "./components/Testimonials";

export default function HRISPage() {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const isIndonesian = pathname.startsWith("/id");

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	return (
		<>
			<SEOHead
				title={t("hris.title")}
				description={t("hris.subtitle")}
				keywords="HRIS Software, Human Resources Management, Employee Management, HR Automation, Payroll System, Leave Management, Performance Management, Indonesia HRIS, sistem HR payroll, software HR Indonesia, aplikasi penggajian, sistem absensi karyawan, manajemen sumber daya manusia, software payroll perusahaan, HRIS terbaik, aplikasi HR mobile"
				type="website"
			/>
			<StructuredData
				type="SoftwareApplication"
				data={{
					name: "Omniflow HRIS",
					description: t("hris.subtitle"),
					applicationCategory: "BusinessApplication",
					operatingSystem: "Web Browser",
					offers: {
						"@type": "Offer",
						price: "0",
						priceCurrency: "USD",
						description: t("hris.cta.features.trial"),
					},
					featureList: [
						t("hris.features.recruitment.title"),
						t("hris.features.records.title"),
						t("hris.features.leave.title"),
						t("hris.features.performance.title"),
						t("hris.features.attendance.title"),
						t("hris.features.compliance.title"),
					],
				}}
			/>
			<StructuredData
				type="Service"
				data={{
					name: "HRIS Implementation Services",
					description: t("hris.subtitle"),
					serviceType: "Human Resources Information System",
				}}
			/>

			<div className="min-h-screen bg-white">
				<HeroSection />
				{isIndonesian && (
					<section className="bg-blue-50 py-10">
						<div className="container-enterprise flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
							<div>
								<h2 className="text-xl font-bold text-slate-900">
									Coba alat HR gratis dari Omniflow
								</h2>
								<p className="mt-1 text-sm text-slate-600">
									Hitung THR proporsional dan PPh 21, buat slip gaji, atau susun
									surat keterangan kerja PDF langsung di browser, gratis tanpa
									login.
								</p>
							</div>
							<div className="flex flex-wrap gap-3">
								<Link
									to="/id/tools/kalkulator-thr"
									className="btn-secondary !px-5 !py-2.5 text-sm"
								>
									Kalkulator THR
								</Link>
								<Link
									to="/id/tools/kalkulator-pph-21"
									className="btn-secondary !px-5 !py-2.5 text-sm"
								>
									Kalkulator PPh 21
								</Link>
								<Link
									to="/id/tools/surat-keterangan-kerja"
									className="btn-secondary !px-5 !py-2.5 text-sm"
								>
									Surat Keterangan Kerja
								</Link>
								<Link
									to="/id/tools/slip-gaji-online"
									className="btn-primary !px-5 !py-2.5 text-sm"
								>
									Slip Gaji Online
								</Link>
							</div>
						</div>
					</section>
				)}
				<Features />
				<Screenshots />
				<Benefits />
				<Testimonials />
				<CTASection />
			</div>
		</>
	);
}
