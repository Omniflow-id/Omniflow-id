import { Quote, Star } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function Testimonials() {
	const { t } = useTranslation();
	const testimonials = t("propertyManagement.testimonials.items", {
		returnObjects: true,
	}) as Array<{
		quote: string;
		author: string;
		position: string;
		company: string;
		rating: number;
		image: string;
	}>;

	return (
		<section className="section-enterprise gradient-secondary">
			<div className="container-enterprise">
				<div className="text-center mb-16">
					<div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold mb-6">
						<Star className="h-4 w-4 mr-2" />
						{t("propertyManagement.testimonials.badge")}
					</div>
					<h2 className="text-enterprise-primary mb-6">
						{t("propertyManagement.testimonials.title")}
					</h2>
					<p className="text-xl text-enterprise-secondary max-w-3xl mx-auto">
						{t("propertyManagement.testimonials.subtitle")}
					</p>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
					{testimonials.map((testimonial) => (
						<div key={testimonial.author} className="card-enterprise p-8 relative">
							<div className="absolute top-6 right-6 text-blue-200">
								<Quote className="h-8 w-8" />
							</div>

							<div className="flex items-center mb-4">
								{Array.from({ length: testimonial.rating }, (_, i) => i + 1).map((star) => (
									<Star
										key={star}
										className="h-5 w-5 text-yellow-400 fill-current"
									/>
								))}
							</div>

							<blockquote className="text-enterprise-secondary mb-6 leading-relaxed italic">
								"{testimonial.quote}"
							</blockquote>

							<div className="flex items-center space-x-4">
								<img
									src={testimonial.image}
									alt={testimonial.author}
									className="w-12 h-12 rounded-full object-cover"
								/>
								<div>
									<p className="font-bold text-enterprise-primary">
										{testimonial.author}
									</p>
									<p className="text-sm text-enterprise-muted">
										{testimonial.position}
									</p>
									<p className="text-sm text-blue-600 font-medium">
										{testimonial.company}
									</p>
								</div>
							</div>
						</div>
					))}
				</div>

				<div className="mt-16 text-center">
					<div className="card-enterprise p-8 max-w-2xl mx-auto">
						<h3 className="text-2xl font-bold text-enterprise-primary mb-4">
							{t("propertyManagement.testimonials.joinSuccess.title")}
						</h3>
						<p className="text-enterprise-secondary mb-6">
							{t("propertyManagement.testimonials.joinSuccess.description")}
						</p>
						<button type="button" className="btn-primary">
							{t("propertyManagement.testimonials.joinSuccess.scheduleDemo")}
						</button>
					</div>
				</div>
			</div>
		</section>
	);
}
