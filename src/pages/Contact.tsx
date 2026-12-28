import { useTranslation } from "react-i18next";
import Contact from "../components/Contact";
import SEOHead from "../components/SEOHead";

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
			<Contact standalone />
		</>
	);
}
