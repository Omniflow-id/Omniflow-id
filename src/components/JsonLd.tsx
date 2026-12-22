export default function JsonLd({
	json,
	name,
}: {
	json: string;
	name?: string;
}) {
	return (
		<script
			type="application/ld+json"
			data-seo={name}
			// biome-ignore lint/security/noDangerouslySetInnerHtml: React escapes quotes in script children, which breaks the JSON.
			dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
		/>
	);
}
