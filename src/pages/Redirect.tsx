import { Navigate, useLocation } from "react-router";

export default function RedirectPage() {
	const { pathname } = useLocation();
	const target = pathname
		.replace(/\/konsultasi\/?$/, "/consultation")
		.replace(/\/modules\/commerce\/?$/, "/modules/ecommerce");
	return <Navigate to={target} replace />;
}
