import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store";
import LoadingScreen from "@/shared/components/LoadingScreen";

interface RoleProtectedRouteProps {
	allowedRoles: string[];
}

const RoleProtectedRoute = ({ allowedRoles }: RoleProtectedRouteProps) => {
	const { accessToken, user } = useAuthStore();

	console.log("RoleProtectedRoute accessToken:", accessToken);
	console.log("RoleProtectedRoute user role:", user?.role);

	// Trường hợp chưa đăng nhập
	if (!accessToken) {
		return <Navigate to="/login" replace />;
	}

	// Trường hợp đã đăng nhập nhưng chưa có thông tin user (đang fetch)
	if (!user) {
		return <LoadingScreen />;
	}

	// Trường hợp role không hợp lệ
	if (!user.role || !allowedRoles.includes(user.role)) {
		return <Navigate to="/forbidden" replace />;
	}

	// Nếu thỏa mãn tất cả điều kiện
	return <Outlet />;
};

export default RoleProtectedRoute;
