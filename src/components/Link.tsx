import { type LinkProps, Link as RouterLink } from "react-router";

/** Starts loading the target page on hover or focus. */
export function Link(props: LinkProps) {
	return <RouterLink prefetch="intent" {...props} />;
}
