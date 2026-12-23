import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { Link } from "../../../components/Link";
import SEOHead from "../../../components/SEOHead";
import StructuredData from "../../../components/StructuredData";
import ModuleDetails from "../ModuleDetails";
import Features from "./components/Features";
import HeroSection from "./components/HeroSection";

export default function HRISPage() {
	const { t } = useTranslation();
	const { pathname } = useLocation();
	const isIndonesian = pathname.startsWith("/id");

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
					<nav
						aria-label="Alat HR gratis"
						className="border-b border-slate-200 bg-white"
					>
						<div className="container-enterprise flex flex-col gap-x-10 gap-y-1 py-5 lg:flex-row lg:items-center lg:justify-between">
							<Link to="/id/tools" className="directory-link text-base">
								Semua alat HR gratis{" "}
								<ArrowRight aria-hidden="true" className="size-4" />
							</Link>
							<div className="grid grid-cols-2 gap-x-4 sm:flex sm:flex-wrap sm:gap-x-8">
								<Link to="/id/tools/kalkulator-thr" className="nav-link">
									Kalkulator THR
								</Link>
								<Link to="/id/tools/kalkulator-pph-21" className="nav-link">
									Kalkulator PPh 21
								</Link>
								<Link
									to="/id/tools/surat-keterangan-kerja"
									className="nav-link"
								>
									Surat keterangan kerja
								</Link>
								<Link to="/id/tools/slip-gaji-online" className="nav-link">
									Slip gaji online
								</Link>
							</div>
						</div>
					</nav>
				)}
				<Features />
				<ModuleDetails
					moduleKey="hris"
					benefits={["hiring", "timeOff", "attendance", "documents"]}
					examples={["dashboard", "analytics", "leave"]}
				/>
			</div>
		</>
	);
}
