import { lazy, type ReactNode, Suspense, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
	Navigate,
	Route,
	BrowserRouter as Router,
	Routes,
} from "react-router-dom";
import Footer from "./components/Footer";
import Header from "./components/Header";
import LanguageRedirect from "./components/LanguageRedirect.tsx";
import translations from "./i18n";
import HomePage from "./pages/Home";

function lazyPage<Props extends object>(
	load: () => Promise<{ default: React.ComponentType<Props> }>
) {
	return lazy(async () => {
		const [page] = await Promise.all([
			load(),
			translations.loadNamespaces("pages"),
		]);
		return page;
	});
}

const BlogPage = lazyPage(() => import("./pages/blog"));
const BlogDetailPage = lazyPage(() => import("./pages/blog/[slug]"));
const FooterPage = lazyPage(() => import("./pages/FooterPage"));
const ContactPage = lazyPage(() => import("./pages/Contact"));
const ConsultationPage = lazyPage(() => import("./pages/Consultation"));
const AffiliatePage = lazyPage(() => import("./pages/Affiliate"));
const IndustriesPage = lazyPage(() => import("./pages/industries"));
const IntegrationsPage = lazyPage(() => import("./pages/integrations"));
const ModulesPage = lazyPage(() => import("./pages/modules"));
const AccountingPage = lazyPage(
	() => import("./pages/modules/Accounting/index.tsx")
);
const BizzcardPage = lazyPage(
	() => import("./pages/modules/Bizzcard/index.tsx")
);
const CommercePage = lazyPage(
	() => import("./pages/modules/Commerce/index.tsx")
);
const HRISPage = lazyPage(() => import("./pages/modules/HRIS"));
const LMSPage = lazyPage(() => import("./pages/modules/LMS/index.tsx"));
const PaymentGatewayPage = lazyPage(
	() => import("./pages/modules/PaymentGateway/index.tsx")
);
const PoSPage = lazyPage(() => import("./pages/modules/PoS/index.tsx"));
const TelemarketingPage = lazyPage(
	() => import("./pages/modules/Telemarketing/index.tsx")
);
const URLsPage = lazyPage(() => import("./pages/modules/URLs/index.tsx"));
const XRMPage = lazyPage(() => import("./pages/modules/XRM/index.tsx"));
const AnalyticsPage = lazyPage(
	() => import("./pages/modules/Analytics/index.tsx")
);
const SalesPage = lazyPage(() => import("./pages/modules/Sales/index.tsx"));
const PurchasingPage = lazyPage(
	() => import("./pages/modules/Purchasing/index.tsx")
);
const AssetManagementPage = lazyPage(
	() => import("./pages/modules/AssetManagement/index.tsx")
);
const InventoryPage = lazyPage(
	() => import("./pages/modules/Inventory/index.tsx")
);
const AIPage = lazyPage(() => import("./pages/modules/AI/index.tsx"));
const BookingEnginePage = lazyPage(
	() => import("./pages/modules/BookingEngine/index.tsx")
);
const CustomersPage = lazyPage(
	() => import("./pages/modules/Customers/index.tsx")
);
const ECFPage = lazyPage(() => import("./pages/modules/ECF/index.tsx"));
const EventTicketingPage = lazyPage(
	() => import("./pages/modules/EventTicketing/index.tsx")
);
const HabitatPage = lazyPage(() => import("./pages/modules/Habitat/index.tsx"));
const HelpdeskPage = lazyPage(
	() => import("./pages/modules/Helpdesk/index.tsx")
);
const ProfilexPage = lazyPage(
	() => import("./pages/modules/Profilex/index.tsx")
);
const PropertyManagementPage = lazyPage(
	() => import("./pages/modules/PropertyManagement/index.tsx")
);
const SIMKlinikPage = lazyPage(
	() => import("./pages/modules/SIMKlinik/index.tsx")
);
const ModuleOverviewPage = lazyPage(
	() => import("./pages/modules/ModuleOverviewPage")
);
const ToolsHubPage = lazyPage(() => import("./pages/tools"));
const ThrCalculatorPage = lazyPage(() => import("./pages/tools/ThrCalculator"));
const PayslipGeneratorPage = lazyPage(
	() => import("./pages/tools/PayslipGenerator")
);
const Pph21CalculatorPage = lazyPage(
	() => import("./pages/tools/Pph21Calculator")
);
const SuratKeteranganKerjaPage = lazyPage(
	() => import("./pages/tools/SuratKeteranganKerja")
);
const SuratPengunduranDiriPage = lazyPage(
	() => import("./pages/tools/SuratPengunduranDiri")
);
const KalkulatorLemburPage = lazyPage(
	() => import("./pages/tools/KalkulatorLembur")
);
const KalkulatorCutiPage = lazyPage(
	() => import("./pages/tools/KalkulatorCuti")
);
const KalkulatorPesangonPage = lazyPage(
	() => import("./pages/tools/KalkulatorPesangon")
);
const SuratPerpanjanganKontrakPage = lazyPage(
	() => import("./pages/tools/SuratPerpanjanganKontrak")
);
const KalkulatorKompensasiPkwtPage = lazyPage(
	() => import("./pages/tools/KalkulatorKompensasiPkwt")
);
const UmkListPage = lazyPage(() => import("./pages/tools/UmkList"));
const UmkRegionPage = lazyPage(() => import("./pages/tools/UmkRegion"));
const NotFoundPage = lazyPage(() => import("./pages/NotFound"));

function PageContent({ children }: { children: ReactNode }) {
	return (
		<main>
			<Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
				{children}
			</Suspense>
		</main>
	);
}

function App() {
	const { i18n } = useTranslation();

	useEffect(() => {
		// Set HTML lang attribute based on current language
		document.documentElement.lang = i18n.language;
	}, [i18n.language]);

	return (
		<Router>
			<div className="min-h-screen bg-white">
				<Header />
				<PageContent>
					<Routes>
						{/* Root redirect */}
						<Route path="/" element={<LanguageRedirect />} />

						{/* English routes */}
						<Route path="/en" element={<HomePage />} />
						<Route path="/en/modules" element={<ModulesPage />} />
						<Route path="/en/integrations" element={<IntegrationsPage />} />
						<Route path="/en/industries" element={<IndustriesPage />} />
						<Route path="/en/modules/hris" element={<HRISPage />} />
						<Route path="/en/modules/ecommerce" element={<CommercePage />} />
						<Route
							path="/en/modules/commerce"
							element={<Navigate to="/en/modules/ecommerce" replace />}
						/>
						<Route path="/en/modules/xrm" element={<XRMPage />} />
						<Route path="/en/modules/accounting" element={<AccountingPage />} />
						<Route path="/en/modules/analytics" element={<AnalyticsPage />} />
						<Route path="/en/modules/urls" element={<URLsPage />} />
						<Route path="/en/modules/bizzcard" element={<BizzcardPage />} />
						<Route path="/en/modules/pos" element={<PoSPage />} />
						<Route path="/en/modules/lms" element={<LMSPage />} />
						<Route
							path="/en/modules/telemarketing"
							element={<TelemarketingPage />}
						/>
						<Route
							path="/en/modules/payment-gateway"
							element={<PaymentGatewayPage />}
						/>
						<Route path="/en/modules/sales" element={<SalesPage />} />
						<Route path="/en/modules/purchasing" element={<PurchasingPage />} />
						<Route
							path="/en/modules/asset-management"
							element={<AssetManagementPage />}
						/>
						<Route path="/en/modules/inventory" element={<InventoryPage />} />
						<Route path="/en/modules/ai" element={<AIPage />} />
						<Route
							path="/en/modules/booking-engine"
							element={<BookingEnginePage />}
						/>
						<Route path="/en/modules/customers" element={<CustomersPage />} />
						<Route path="/en/modules/ecf" element={<ECFPage />} />
						<Route
							path="/en/modules/event-ticketing"
							element={<EventTicketingPage />}
						/>
						<Route path="/en/modules/habitat" element={<HabitatPage />} />
						<Route path="/en/modules/helpdesk" element={<HelpdeskPage />} />
						<Route
							path="/en/modules/vecta"
							element={<ModuleOverviewPage moduleId="vecta" />}
						/>
						<Route path="/en/modules/profilex" element={<ProfilexPage />} />
						<Route
							path="/en/modules/property-management"
							element={<PropertyManagementPage />}
						/>
						<Route path="/en/modules/simklinik" element={<SIMKlinikPage />} />
						<Route path="/en/blog" element={<BlogPage />} />
						<Route path="/en/blog/:slug" element={<BlogDetailPage />} />
						<Route path="/en/contact" element={<ContactPage />} />
						<Route path="/en/about" element={<FooterPage page="about" />} />
						<Route path="/en/careers" element={<FooterPage page="careers" />} />
						<Route path="/en/support" element={<FooterPage page="support" />} />
						<Route path="/en/privacy" element={<FooterPage page="privacy" />} />
						<Route path="/en/terms" element={<FooterPage page="terms" />} />
						<Route path="/en/cookies" element={<FooterPage page="cookies" />} />
						<Route path="/en/affiliate" element={<AffiliatePage />} />
						<Route path="/en/consultation" element={<ConsultationPage />} />
						<Route
							path="/en/konsultasi"
							element={<Navigate to="/en/consultation" replace />}
						/>

						{/* Indonesian routes */}
						<Route path="/id" element={<HomePage />} />
						<Route path="/id/modules" element={<ModulesPage />} />
						<Route path="/id/integrations" element={<IntegrationsPage />} />
						<Route path="/id/industries" element={<IndustriesPage />} />
						<Route path="/id/modules/hris" element={<HRISPage />} />
						<Route path="/id/modules/ecommerce" element={<CommercePage />} />
						<Route
							path="/id/modules/commerce"
							element={<Navigate to="/id/modules/ecommerce" replace />}
						/>
						<Route path="/id/modules/xrm" element={<XRMPage />} />
						<Route path="/id/modules/accounting" element={<AccountingPage />} />
						<Route path="/id/modules/analytics" element={<AnalyticsPage />} />
						<Route path="/id/modules/urls" element={<URLsPage />} />
						<Route path="/id/modules/bizzcard" element={<BizzcardPage />} />
						<Route path="/id/modules/pos" element={<PoSPage />} />
						<Route path="/id/modules/lms" element={<LMSPage />} />
						<Route
							path="/id/modules/telemarketing"
							element={<TelemarketingPage />}
						/>
						<Route
							path="/id/modules/payment-gateway"
							element={<PaymentGatewayPage />}
						/>
						<Route path="/id/modules/sales" element={<SalesPage />} />
						<Route path="/id/modules/purchasing" element={<PurchasingPage />} />
						<Route
							path="/id/modules/asset-management"
							element={<AssetManagementPage />}
						/>
						<Route path="/id/modules/inventory" element={<InventoryPage />} />
						<Route path="/id/modules/ai" element={<AIPage />} />
						<Route
							path="/id/modules/booking-engine"
							element={<BookingEnginePage />}
						/>
						<Route path="/id/modules/customers" element={<CustomersPage />} />
						<Route path="/id/modules/ecf" element={<ECFPage />} />
						<Route
							path="/id/modules/event-ticketing"
							element={<EventTicketingPage />}
						/>
						<Route path="/id/modules/habitat" element={<HabitatPage />} />
						<Route path="/id/modules/helpdesk" element={<HelpdeskPage />} />
						<Route
							path="/id/modules/vecta"
							element={<ModuleOverviewPage moduleId="vecta" />}
						/>
						<Route path="/id/modules/profilex" element={<ProfilexPage />} />
						<Route
							path="/id/modules/property-management"
							element={<PropertyManagementPage />}
						/>
						<Route path="/id/modules/simklinik" element={<SIMKlinikPage />} />
						<Route path="/id/blog" element={<BlogPage />} />
						<Route path="/id/blog/:slug" element={<BlogDetailPage />} />
						<Route path="/id/contact" element={<ContactPage />} />
						<Route path="/id/about" element={<FooterPage page="about" />} />
						<Route path="/id/careers" element={<FooterPage page="careers" />} />
						<Route path="/id/support" element={<FooterPage page="support" />} />
						<Route path="/id/privacy" element={<FooterPage page="privacy" />} />
						<Route path="/id/terms" element={<FooterPage page="terms" />} />
						<Route path="/id/cookies" element={<FooterPage page="cookies" />} />
						<Route path="/id/affiliate" element={<AffiliatePage />} />
						<Route path="/id/consultation" element={<ConsultationPage />} />
						<Route
							path="/id/konsultasi"
							element={<Navigate to="/id/consultation" replace />}
						/>
						<Route path="/id/tools" element={<ToolsHubPage />} />
						<Route
							path="/id/tools/kalkulator-thr"
							element={<ThrCalculatorPage />}
						/>
						<Route
							path="/id/tools/slip-gaji-online"
							element={<PayslipGeneratorPage />}
						/>
						<Route
							path="/id/tools/kalkulator-pph-21"
							element={<Pph21CalculatorPage />}
						/>
						<Route
							path="/id/tools/surat-keterangan-kerja"
							element={<SuratKeteranganKerjaPage />}
						/>
						<Route
							path="/id/tools/surat-pengunduran-diri"
							element={<SuratPengunduranDiriPage />}
						/>
						<Route
							path="/id/tools/kalkulator-lembur"
							element={<KalkulatorLemburPage />}
						/>
						<Route
							path="/id/tools/kalkulator-cuti"
							element={<KalkulatorCutiPage />}
						/>
						<Route
							path="/id/tools/kalkulator-pesangon"
							element={<KalkulatorPesangonPage />}
						/>
						<Route
							path="/id/tools/surat-perpanjangan-kontrak"
							element={<SuratPerpanjanganKontrakPage />}
						/>
						<Route
							path="/id/tools/kalkulator-kompensasi-pkwt"
							element={<KalkulatorKompensasiPkwtPage />}
						/>
						<Route path="/id/tools/umk" element={<UmkListPage />} />
						<Route path="/id/tools/umk/:slug" element={<UmkRegionPage />} />

						{/* Chinese routes */}
						<Route path="/zh" element={<HomePage />} />
						<Route path="/zh/modules" element={<ModulesPage />} />
						<Route path="/zh/integrations" element={<IntegrationsPage />} />
						<Route path="/zh/industries" element={<IndustriesPage />} />
						<Route path="/zh/modules/hris" element={<HRISPage />} />
						<Route path="/zh/modules/ecommerce" element={<CommercePage />} />
						<Route
							path="/zh/modules/commerce"
							element={<Navigate to="/zh/modules/ecommerce" replace />}
						/>
						<Route path="/zh/modules/xrm" element={<XRMPage />} />
						<Route path="/zh/modules/accounting" element={<AccountingPage />} />
						<Route path="/zh/modules/analytics" element={<AnalyticsPage />} />
						<Route path="/zh/modules/urls" element={<URLsPage />} />
						<Route path="/zh/modules/bizzcard" element={<BizzcardPage />} />
						<Route path="/zh/modules/pos" element={<PoSPage />} />
						<Route path="/zh/modules/lms" element={<LMSPage />} />
						<Route
							path="/zh/modules/telemarketing"
							element={<TelemarketingPage />}
						/>
						<Route
							path="/zh/modules/payment-gateway"
							element={<PaymentGatewayPage />}
						/>
						<Route path="/zh/modules/sales" element={<SalesPage />} />
						<Route path="/zh/modules/purchasing" element={<PurchasingPage />} />
						<Route
							path="/zh/modules/asset-management"
							element={<AssetManagementPage />}
						/>
						<Route path="/zh/modules/inventory" element={<InventoryPage />} />
						<Route path="/zh/modules/ai" element={<AIPage />} />
						<Route
							path="/zh/modules/booking-engine"
							element={<BookingEnginePage />}
						/>
						<Route path="/zh/modules/customers" element={<CustomersPage />} />
						<Route path="/zh/modules/ecf" element={<ECFPage />} />
						<Route
							path="/zh/modules/event-ticketing"
							element={<EventTicketingPage />}
						/>
						<Route path="/zh/modules/habitat" element={<HabitatPage />} />
						<Route path="/zh/modules/helpdesk" element={<HelpdeskPage />} />
						<Route
							path="/zh/modules/vecta"
							element={<ModuleOverviewPage moduleId="vecta" />}
						/>
						<Route path="/zh/modules/profilex" element={<ProfilexPage />} />
						<Route
							path="/zh/modules/property-management"
							element={<PropertyManagementPage />}
						/>
						<Route path="/zh/modules/simklinik" element={<SIMKlinikPage />} />
						<Route path="/zh/blog" element={<BlogPage />} />
						<Route path="/zh/blog/:slug" element={<BlogDetailPage />} />
						<Route path="/zh/contact" element={<ContactPage />} />
						<Route path="/zh/about" element={<FooterPage page="about" />} />
						<Route path="/zh/careers" element={<FooterPage page="careers" />} />
						<Route path="/zh/support" element={<FooterPage page="support" />} />
						<Route path="/zh/privacy" element={<FooterPage page="privacy" />} />
						<Route path="/zh/terms" element={<FooterPage page="terms" />} />
						<Route path="/zh/cookies" element={<FooterPage page="cookies" />} />
						<Route path="/zh/affiliate" element={<AffiliatePage />} />
						<Route path="/zh/consultation" element={<ConsultationPage />} />
						<Route
							path="/zh/konsultasi"
							element={<Navigate to="/zh/consultation" replace />}
						/>

						{/* Legacy routes (redirect to language-specific) */}
						<Route path="/" element={<HomePage />} />
						<Route path="/modules" element={<ModulesPage />} />
						<Route path="/integrations" element={<IntegrationsPage />} />
						<Route path="/industries" element={<IndustriesPage />} />
						<Route path="/modules/hris" element={<HRISPage />} />
						<Route path="/modules/ecommerce" element={<CommercePage />} />
						<Route
							path="/modules/commerce"
							element={<Navigate to="/modules/ecommerce" replace />}
						/>
						<Route path="/modules/analytics" element={<AnalyticsPage />} />
						<Route path="/modules/sales" element={<SalesPage />} />
						<Route path="/modules/purchasing" element={<PurchasingPage />} />
						<Route
							path="/modules/asset-management"
							element={<AssetManagementPage />}
						/>
						<Route path="/modules/inventory" element={<InventoryPage />} />
						<Route path="/modules/ai" element={<AIPage />} />
						<Route
							path="/modules/booking-engine"
							element={<BookingEnginePage />}
						/>
						<Route path="/modules/customers" element={<CustomersPage />} />
						<Route path="/modules/ecf" element={<ECFPage />} />
						<Route
							path="/modules/event-ticketing"
							element={<EventTicketingPage />}
						/>
						<Route path="/modules/habitat" element={<HabitatPage />} />
						<Route path="/modules/helpdesk" element={<HelpdeskPage />} />
						<Route
							path="/modules/vecta"
							element={<ModuleOverviewPage moduleId="vecta" />}
						/>
						<Route path="/modules/profilex" element={<ProfilexPage />} />
						<Route
							path="/modules/property-management"
							element={<PropertyManagementPage />}
						/>
						<Route path="/modules/simklinik" element={<SIMKlinikPage />} />
						<Route path="/blog" element={<BlogPage />} />
						<Route path="/blog/:slug" element={<BlogDetailPage />} />
						<Route path="/contact" element={<ContactPage />} />
						<Route path="/affiliate" element={<AffiliatePage />} />
						<Route path="/consultation" element={<ConsultationPage />} />
						<Route
							path="/konsultasi"
							element={<Navigate to="/id/konsultasi" replace />}
						/>

						{/* Catch-all route for 404 */}
						<Route path="*" element={<NotFoundPage />} />
					</Routes>
				</PageContent>
				<Footer />
			</div>
		</Router>
	);
}

export default App;
