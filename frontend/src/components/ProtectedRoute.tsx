import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/stores/useAuthStore";

const ProtectedRoute = () => {
	// const { accessToken } = useAuthStore();

	// if (!accessToken) {
	// 	return <Navigate to="/login" replace />;
	// }

	return <Outlet />;
};
export default ProtectedRoute;
