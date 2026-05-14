import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store";
import LoadingScreen from "@/shared/components/LoadingScreen";

interface PermissionProtectedRouteProps {
	requiredPermission: string;
}

const PermissionProtectedRoute = ({
	requiredPermission,
}: PermissionProtectedRouteProps) => {
	const { accessToken, user } = useAuthStore();

	console.log("PermissionProtectedRoute required:", requiredPermission);
	console.log("PermissionProtectedRoute current:", user?.permissions);

	// 1. Chưa đăng nhập
	if (!accessToken) {
		return <Navigate to="/login" replace />;
	}

	// 2. Đang fetch thông tin user
	if (!user) {
		return <LoadingScreen />;
	}

	// 3. Đã đăng nhập nhưng không có quyền
	if (!user.permissions || !user.permissions.includes(requiredPermission)) {
		return <Navigate to="/forbidden" replace />;
	}

	// 4. Có quyền
	return <Outlet />;
};

export default PermissionProtectedRoute;
