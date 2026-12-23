import type { Root, RootContent } from "hast";

// Check rendered images so a source link alone never suppresses the thumbnail.
export function articleThumbnail(src: string) {
	function isThumbnail(node: RootContent): boolean {
		if (node.type !== "element") return false;
		return node.tagName === "img"
			? node.properties.src === src
			: node.children.some(isThumbnail);
	}

	return (tree: Root) => {
		if (tree.children.some(isThumbnail)) return;
		tree.children.unshift({
			type: "element",
			tagName: "figure",
			properties: {
				className: [
					"not-prose",
					"md:float-right",
					"md:mb-4",
					"md:ml-8",
					"md:w-2/5",
				],
			},
			children: [
				{
					type: "element",
					tagName: "img",
					properties: {
						src,
						alt: "",
						width: 800,
						height: 450,
						className: ["aspect-video", "w-full", "rounded-lg", "object-cover"],
					},
					children: [],
				},
			],
		});
	};
}
