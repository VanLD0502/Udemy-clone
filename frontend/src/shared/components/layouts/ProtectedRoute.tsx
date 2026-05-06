import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/stores/useAuthStore";

const ProtectedRoute = () => {
	const { accessToken } = useAuthStore();
	console.log("ProtectedRoute accessToken:", accessToken);
	if (!accessToken) {
		return <Navigate to="/login" replace />;
	}
	return <Outlet />;
};
export default ProtectedRoute;
