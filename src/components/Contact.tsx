import {
	AlertCircle,
	CheckCircle,
	Mail,
	MapPin,
	Phone,
	Send,
} from "lucide-react";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { WHATSAPP_NUMBER, whatsappUrl } from "../lib/contactNumber";
import { track } from "../lib/pageEvents";
import { getCurrentLocaleFromPath, submitContactLead } from "../lib/website";
import { Link } from "./Link";

const subjectKeys = [
	"general",
	"demo",
	"support",
	"sales",
	"partnership",
	"enterprise",
	"other",
];

export default function Contact({
	standalone = false,
}: {
	standalone?: boolean;
}) {
	const { t } = useTranslation();
	const { pathname, state } = useLocation();
	const statusRef = useRef<HTMLDivElement>(null);

	const emptyForm = {
		name: "",
		email: "",
		company: "",
		phone: "",
		jobTitle: "",
		companySize: "",
		subject: "",
		message: "",
	};
	const [formData, setFormData] = useState(() => ({
		...emptyForm,
		subject:
			standalone && (state?.subject === "demo" || state?.subject === "sales")
				? String(state.subject)
				: "",
	}));
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submitStatus, setSubmitStatus] = useState<
		"idle" | "success" | "error"
	>("idle");

	const handleInputChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>
	) => {
		const { name, value } = e.target;
		if (submitStatus === "success") setSubmitStatus("idle");
		setFormData((prev) => ({
			...prev,
			[name]: value,
		}));
	};

	useEffect(() => {
		if (submitStatus !== "idle") {
			statusRef.current?.focus({ preventScroll: true });
			statusRef.current?.scrollIntoView({ block: "center" });
		}
	}, [submitStatus]);

	const subjectLabel = formData.subject
		? t(`contact.form.subjects.${formData.subject}`)
		: "";

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (isSubmitting) return;
		const website = String(new FormData(e.currentTarget).get("website") ?? "");
		const { subject, ...fields } = formData;
		setIsSubmitting(true);
		setSubmitStatus("idle");
		try {
			const result = await submitContactLead({
				...fields,
				website,
				subjectKey: subject,
				subjectLabel,
				locale: getCurrentLocaleFromPath(pathname),
				sourcePage: pathname,
				sourceType: "contact_form",
			});
			if (result?.success !== true) {
				setSubmitStatus("error");
				return;
			}
			setFormData(emptyForm);
			setSubmitStatus("success");
			track("form_submit", { form_name: "contact" });
		} catch {
			setSubmitStatus("error");
		} finally {
			setIsSubmitting(false);
		}
	};

	const sendViaWhatsApp = () => {
		const details = { ...formData, subject: subjectLabel };
		const message = Object.entries(details)
			.filter(([, value]) => value.trim())
			.map(([field, value]) => `*${t(`contact.form.${field}`)}:* ${value}`)
			.join("\n");
		track("wa_click", {
			cta_location: "contact_form",
			cta_label: t("contact.form.whatsapp"),
		});
		window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
	};
	const companySizes = [
		t("contact.form.companySizes.small"),
		t("contact.form.companySizes.medium"),
		t("contact.form.companySizes.large"),
		t("contact.form.companySizes.enterprise"),
		t("contact.form.companySizes.mega"),
	];

	const Title = standalone ? "h1" : "h2";
	return (
		<section
			id="contact"
			className={
				standalone
					? "bg-mist pt-28 pb-16 lg:pt-36"
					: "section-enterprise bg-mist"
			}
		>
			<div className="container-enterprise grid items-start gap-x-16 gap-y-7 lg:grid-cols-[1fr_1.55fr]">
				<div>
					<Title className="directory-title">{t("contact.title")}</Title>
					<p className="mt-4 max-w-[48ch] text-slate-600">
						{t("contact.subtitle")}
					</p>
					<address className="mt-5 flex flex-wrap gap-x-6 not-italic lg:flex-col lg:items-start">
						<a
							className="directory-link wrap-anywhere"
							href={`mailto:${t("contact.info.email.details")}`}
						>
							<Mail className="size-[1.125rem] shrink-0" aria-hidden="true" />
							{t("contact.info.email.details")}
						</a>
						<a
							className="directory-link"
							href={`https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}`}
							target="_blank"
							rel="noopener noreferrer"
						>
							<Phone className="size-[1.125rem] shrink-0" aria-hidden="true" />
							{t("contact.info.phone.details")}
						</a>
					</address>
					{standalone && (
						<p className="mt-5 max-w-[48ch] border-t border-slate-300 pt-5 text-slate-700">
							{t("modulesPage.price.summary")}
						</p>
					)}
				</div>
				<div className="min-w-0 lg:col-start-2 lg:row-span-2">
					{submitStatus === "success" && (
						<div
							ref={statusRef}
							tabIndex={-1}
							aria-live="polite"
							className="mb-5 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center"
						>
							<CheckCircle className="h-6 w-6 shrink-0 text-green-600 mr-4" />
							<div>
								<p className="font-semibold text-green-800">
									{t("contact.form.success.title")}
								</p>
								<p className="text-green-700">
									{t("contact.form.success.message")}
								</p>
							</div>
						</div>
					)}

					{submitStatus === "error" && (
						<div
							ref={statusRef}
							tabIndex={-1}
							role="alert"
							className="mb-5 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center"
						>
							<AlertCircle className="h-6 w-6 shrink-0 text-red-600 mr-4" />
							<div>
								<p className="font-semibold text-red-800">
									{t("contact.form.error.title")}
								</p>
								<p className="text-red-700">
									{t("contact.form.error.message")}
								</p>
								<button
									type="button"
									onClick={sendViaWhatsApp}
									className="mt-3 rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
								>
									{t("contact.form.whatsapp")}
								</button>
							</div>
						</div>
					)}

					<form
						id="contact-form"
						onSubmit={handleSubmit}
						aria-busy={isSubmitting}
					>
						<input
							name="website"
							type="text"
							hidden
							tabIndex={-1}
							autoComplete="off"
						/>
						<fieldset disabled={isSubmitting} className="min-w-0 space-y-4">
							<div className="grid gap-4 sm:grid-cols-2">
								<div>
									<label
										htmlFor="contact-name"
										className="block text-sm font-semibold text-ink mb-1.5"
									>
										{t("contact.form.name")} {t("contact.form.required")}
									</label>
									<input
										type="text"
										id="contact-name"
										name="name"
										autoComplete="name"
										maxLength={100}
										value={formData.name}
										onChange={handleInputChange}
										required
										className="form-input"
										placeholder={t("contact.form.namePlaceholder")}
									/>
								</div>
								<div>
									<label
										htmlFor="contact-email"
										className="block text-sm font-semibold text-ink mb-1.5"
									>
										{t("contact.form.email")} {t("contact.form.required")}
									</label>
									<input
										type="email"
										id="contact-email"
										name="email"
										autoComplete="email"
										maxLength={254}
										value={formData.email}
										onChange={handleInputChange}
										required
										className="form-input"
										placeholder={t("contact.form.emailPlaceholder")}
									/>
								</div>
							</div>

							<div className="grid gap-4 sm:grid-cols-2">
								<div>
									<label
										htmlFor="contact-company"
										className="block text-sm font-semibold text-ink mb-1.5"
									>
										{t("contact.form.company")}
									</label>
									<input
										type="text"
										id="contact-company"
										name="company"
										autoComplete="organization"
										maxLength={150}
										value={formData.company}
										onChange={handleInputChange}
										className="form-input"
										placeholder={t("contact.form.companyPlaceholder")}
									/>
								</div>
								<div>
									<label
										htmlFor="contact-phone"
										className="block text-sm font-semibold text-ink mb-1.5"
									>
										{t("contact.form.phone")}
									</label>
									<input
										type="tel"
										id="contact-phone"
										name="phone"
										autoComplete="tel"
										maxLength={40}
										value={formData.phone}
										onChange={handleInputChange}
										className="form-input"
										placeholder={t("contact.form.phonePlaceholder")}
									/>
								</div>
							</div>

							<div className="grid gap-4 sm:grid-cols-2">
								<div>
									<label
										htmlFor="contact-jobTitle"
										className="block text-sm font-semibold text-ink mb-1.5"
									>
										{t("contact.form.jobTitle")}
									</label>
									<input
										type="text"
										id="contact-jobTitle"
										name="jobTitle"
										autoComplete="organization-title"
										maxLength={100}
										value={formData.jobTitle}
										onChange={handleInputChange}
										className="form-input"
										placeholder={t("contact.form.jobTitlePlaceholder")}
									/>
								</div>
								<div>
									<label
										htmlFor="contact-companySize"
										className="block text-sm font-semibold text-ink mb-1.5"
									>
										{t("contact.form.companySize")}
									</label>
									<select
										id="contact-companySize"
										name="companySize"
										value={formData.companySize}
										onChange={handleInputChange}
										className="form-select"
									>
										<option value="">
											{t("contact.form.selectCompanySize")}
										</option>
										{companySizes.map((size) => (
											<option key={size} value={size}>
												{size}
											</option>
										))}
									</select>
								</div>
							</div>

							<div>
								<label
									htmlFor="contact-subject"
									className="block text-sm font-semibold text-ink mb-1.5"
								>
									{t("contact.form.subject")} {t("contact.form.required")}
								</label>
								<select
									id="contact-subject"
									name="subject"
									value={formData.subject}
									onChange={handleInputChange}
									required
									className="form-select"
								>
									<option value="">{t("contact.form.selectSubject")}</option>
									{subjectKeys.map((subject) => (
										<option key={subject} value={subject}>
											{t(`contact.form.subjects.${subject}`)}
										</option>
									))}
								</select>
							</div>

							<div>
								<label
									htmlFor="contact-message"
									className="block text-sm font-semibold text-ink mb-1.5"
								>
									{t("contact.form.message")} {t("contact.form.required")}
								</label>
								<textarea
									id="contact-message"
									name="message"
									maxLength={1500}
									value={formData.message}
									onChange={handleInputChange}
									required
									rows={4}
									className="form-textarea"
									placeholder={t("contact.form.messagePlaceholder")}
								></textarea>
							</div>

							<button
								type="submit"
								disabled={isSubmitting}
								className="btn-primary w-full sm:w-auto"
							>
								{isSubmitting ? (
									<>
										<div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
										{t("contact.form.sending")}
									</>
								) : (
									<>
										{t("contact.form.sendMessage")}
										<Send className="ml-3 size-4" />
									</>
								)}
							</button>
							<p className="text-sm text-slate-600">
								<Trans
									i18nKey="contact.form.privacyNote"
									components={[
										<Link
											key="privacy"
											to={`/${getCurrentLocaleFromPath(pathname)}/privacy`}
											className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-800"
										/>,
									]}
								/>
							</p>
						</fieldset>
					</form>
				</div>
				<div className="border-t border-slate-300 pt-5 lg:col-start-1">
					<div className="flex items-start gap-2.5">
						<MapPin
							className="mt-1 size-5 shrink-0 text-blue-700"
							aria-hidden="true"
						/>
						<div>
							<p className="font-semibold text-ink">
								{t("contact.office.name")}
							</p>
							<p className="mt-1 whitespace-pre-line text-sm text-slate-600">
								{t("contact.office.addressDetails")}
							</p>
							<p className="mt-2 text-sm text-slate-600">
								{t("contact.office.hoursDetails")}
							</p>
						</div>
					</div>
					<div className="mt-5 h-44 overflow-hidden rounded-xl bg-blue-100">
						<iframe
							src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1983.329!2d106.789298!3d-6.176359!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f65f73d4c9cb%3A0x144ec1e5914e9cc3!2sAPL%20Tower%2C%20RT.3%2FRW.5%2C%20Tj.%20Duren%20Sel.%2C%20Kec.%20Grogol%20petamburan%2C%20Kota%20Jakarta%20Barat%2C%20Daerah%20Khusus%20Ibukota%20Jakarta%2011470!5e0!3m2!1sid!2sid!4v1640794746998!5m2!1sid!2sid"
							referrerPolicy="no-referrer-when-downgrade"
							style={{ border: "0", width: "100%", height: "100%" }}
							allowFullScreen
							loading="lazy"
							title={t("contact.office.title")}
						/>
					</div>
				</div>
			</div>
		</section>
	);
}
