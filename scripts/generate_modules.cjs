const fs = require("node:fs");
const path = require("node:path");
const modules = [
	{
		dir: "AI",
		key: "ai",
		exportName: "AIPage",
		illustration: "ai",
		featureKeys: [
			"predictive",
			"automation",
			"nlp",
			"vision",
			"recommendation",
			"reports",
		],
		exampleKeys: ["dashboard", "insights", "automation"],
		benefitKeys: ["efficiency", "accuracy", "cost", "speed"],
		keywords:
			"AI platform, artificial intelligence, business automation, predictive analytics, ML platform, Indonesia AI software, machine learning, AI bisnis, otomatisasi AI",
	},
	{
		dir: "BookingEngine",
		key: "bookingEngine",
		exportName: "BookingEnginePage",
		illustration: "booking-engine",
		featureKeys: [
			"online",
			"calendar",
			"resources",
			"payments",
			"notifications",
			"analytics",
		],
		exampleKeys: ["dashboard", "calendar", "customer"],
		benefitKeys: ["efficiency", "revenue", "satisfaction", "noshow"],
		keywords:
			"Booking Engine, Reservation System, Online Booking, Hotel Booking Software, Appointment Scheduling, Indonesia booking, sistem reservasi, aplikasi booking online",
	},
	{
		dir: "Customers",
		key: "customers",
		exportName: "CustomersPage",
		illustration: "customers",
		featureKeys: [
			"profiles",
			"segmentation",
			"history",
			"loyalty",
			"communication",
			"analytics",
		],
		exampleKeys: ["dashboard", "profile", "analytics"],
		benefitKeys: ["retention", "revenue", "satisfaction", "efficiency"],
		keywords:
			"Customer Management, CRM, Customer Data Platform, Customer Profiles, Loyalty Program, Indonesia CRM, manajemen pelanggan, aplikasi CRM",
	},
	{
		dir: "ECF",
		key: "ecf",
		exportName: "ECFPage",
		illustration: "ecf",
		featureKeys: [
			"projects",
			"investors",
			"distribution",
			"kyc",
			"documents",
			"transactions",
		],
		exampleKeys: ["dashboard", "investor", "reports"],
		benefitKeys: ["transparency", "compliance", "speed", "reach"],
		keywords:
			"Equity Crowdfunding, ECF Platform, Investment Platform, Project Funding, Profit Sharing, Indonesia ECF, crowdfunding, pendanaan proyek",
	},
	{
		dir: "EventTicketing",
		key: "eventTicketing",
		exportName: "EventTicketingPage",
		illustration: "event-ticketing",
		featureKeys: [
			"events",
			"checkin",
			"attendees",
			"payments",
			"communications",
			"analytics",
		],
		exampleKeys: ["dashboard", "checkin", "reports"],
		benefitKeys: ["speed", "revenue", "satisfaction", "efficiency"],
		keywords:
			"Event Ticketing, QR Code Check-in, Event Management, Ticket Sales, Event Registration, Indonesia event, tiket acara, sistem tiket",
	},
	{
		dir: "Habitat",
		key: "habitat",
		exportName: "HabitatPage",
		illustration: "habitat",
		featureKeys: [
			"members",
			"facilities",
			"announcements",
			"billing",
			"visitors",
			"reports",
		],
		exampleKeys: ["dashboard", "resident", "reports"],
		benefitKeys: ["collection", "satisfaction", "efficiency", "security"],
		keywords:
			"Community Management, Apartment Management, Residential Management, Housing Estate, Indonesia community, manajemen komunitas, manajemen perumahan",
	},
	{
		dir: "Helpdesk",
		key: "helpdesk",
		exportName: "HelpdeskPage",
		illustration: "helpdesk",
		featureKeys: [
			"tickets",
			"multichannel",
			"sla",
			"knowledge",
			"collaboration",
			"reports",
		],
		exampleKeys: ["dashboard", "inbox", "analytics"],
		benefitKeys: ["speed", "satisfaction", "deflection", "efficiency"],
		keywords:
			"Helpdesk Software, Customer Support, Ticket Management, SLA Management, Knowledge Base, Indonesia helpdesk, aplikasi helpdesk, sistem support",
	},
	{
		dir: "Profilex",
		customIndex: true,
		key: "profilex",
		exportName: "ProfilexPage",
		illustration: "profilex",
		featureKeys: ["mbti", "disc", "custom", "grading", "analytics", "reports"],
		exampleKeys: ["dashboard", "assessment", "reports"],
		benefitKeys: ["speed", "accuracy", "insights", "cost"],
		keywords:
			"Psychological Assessment, MBTI, DISC, HR Assessment, Personality Test, Indonesia HR, asesmen psikologi, tes kepribadian",
	},
	{
		dir: "PropertyManagement",
		key: "propertyManagement",
		exportName: "PropertyManagementPage",
		illustration: "property-management",
		featureKeys: [
			"listings",
			"tenants",
			"leases",
			"maintenance",
			"payments",
			"reports",
		],
		exampleKeys: ["dashboard", "tenant", "reports"],
		benefitKeys: ["collection", "efficiency", "occupancy", "satisfaction"],
		keywords:
			"Property Management System, PMS, Real Estate Software, Landlord Software, Tenant Management, Indonesia property, manajemen properti, software properti",
	},
	{
		dir: "SIMKlinik",
		key: "simklinik",
		exportName: "SIMKlinikPage",
		illustration: "simklinik",
		featureKeys: [
			"patients",
			"appointments",
			"records",
			"pharmacy",
			"billing",
			"doctors",
		],
		exampleKeys: ["dashboard", "emr", "reports"],
		benefitKeys: ["efficiency", "accuracy", "satisfaction", "revenue"],
		keywords:
			"Clinic Management System, Hospital Management, EMR, SIMKlinik, Healthcare Software, Indonesia clinic, sistem klinik, SIMRS",
	},
];

const outputBase = path.join(__dirname, "..", "src", "pages", "modules");

function heroSection(m) {
	return `import { useTranslation } from "react-i18next";
import ModuleHero from "../../ModuleHero";

export default function HeroSection() {
  const { t } = useTranslation();
  return (
    <ModuleHero
      title={t("${m.key}.title")}
      subtitle={t("${m.key}.subtitle")}
      illustration="${m.illustration}"
    />
  );
}
`;
}

function featuresSection(m) {
	return `import { ModuleFeatures } from "../../ModuleFeatures";

const features = ${JSON.stringify(m.featureKeys)};

export default function Features(){
  return <ModuleFeatures moduleKey="${m.key}" features={features} />;
}
`;
}

function indexFile(m) {
	return `import { useTranslation } from "react-i18next";
import SEOHead from "../../../components/SEOHead";
import StructuredData from "../../../components/StructuredData";
import ModuleDetails from "../ModuleDetails";
import Features from "./components/Features";
import HeroSection from "./components/HeroSection";

export default function ${m.exportName}() {
\tconst { t } = useTranslation();

\treturn (
\t\t<>
\t\t\t<SEOHead
\t\t\t\ttitle={t("${m.key}.title")}
\t\t\t\tdescription={t("${m.key}.subtitle")}
\t\t\t\tkeywords="${m.keywords}"
\t\t\t\ttype="website"
\t\t\t/>
\t\t\t<StructuredData
\t\t\t\ttype="SoftwareApplication"
\t\t\t\tdata={{
\t\t\t\t\tname: "Omniflow ${m.exportName.replace("Page", "")}",
\t\t\t\t\tdescription: t("${m.key}.subtitle"),
\t\t\t\t\tapplicationCategory: "BusinessApplication",
\t\t\t\t\toperatingSystem: "Web Browser",
\t\t\t\t\toffers: {
\t\t\t\t\t\t"@type": "Offer",
\t\t\t\t\t\tprice: "0",
\t\t\t\t\t\tpriceCurrency: "USD",
\t\t\t\t\t\tdescription: t("${m.key}.cta.features.trial"),
\t\t\t\t\t},
\t\t\t\t\tfeatureList: [
${m.featureKeys.map((fk) => `\t\t\t\t\t\tt("${m.key}.features.${fk}.title"),`).join("\n")}
\t\t\t\t\t],
\t\t\t\t}}
\t\t\t/>

\t\t\t<div className="min-h-screen bg-white">
\t\t\t\t<HeroSection />
\t\t\t\t<Features />
\t\t\t\t<ModuleDetails moduleKey="${m.key}" benefits={${JSON.stringify(m.benefitKeys)}} examples={${JSON.stringify(m.exampleKeys)}} />
\t\t\t</div>
\t\t</>
\t);
}
`;
}

for (const m of modules) {
	const moduleDir = path.join(outputBase, m.dir);
	const componentsDir = path.join(moduleDir, "components");
	fs.mkdirSync(componentsDir, { recursive: true });
	// Profilex maintains its own localized SEO and JSON-LD.
	if (!m.customIndex) {
		fs.writeFileSync(path.join(moduleDir, "index.tsx"), indexFile(m));
	}
	fs.writeFileSync(path.join(componentsDir, "HeroSection.tsx"), heroSection(m));
	fs.writeFileSync(
		path.join(componentsDir, "Features.tsx"),
		featuresSection(m)
	);
	console.log("Created:", m.dir);
}
