import { useTranslation } from "react-i18next";
import Contact from "../components/Contact";
import SEOHead from "../components/SEOHead";
import StructuredData from "../components/StructuredData";

export default function ContactPage() {
	const { t } = useTranslation();
	return (
		<>
			<SEOHead
				title={t("contact.title")}
				description={t("contact.subtitle")}
				keywords="Contact Omniflow, ERP Support, Business Software Contact, Enterprise Solutions Indonesia, HRIS Support, Hubungi Omniflow"
				type="website"
			/>
			<StructuredData
				type="Organization"
				data={{
					contactPoint: [
						{
							"@type": "ContactPoint",
							telephone: "+62 821 2560 9413",
							contactType: "customer service",
							email: "contact@omniflow.id",
							availableLanguage: ["English", "Indonesian", "Chinese"],
							hoursAvailable: "Mo-Fr 08:00-18:00",
						},
					],
				}}
			/>
			<Contact standalone />
		</>
	);
}
