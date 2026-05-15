import {
	createBrowserRouter,
	Navigate,
	RouterProvider,
} from "react-router-dom";
import LoadingScreen from "@/shared/components/LoadingScreen";
import LoginPage from "./features/auth/pages/LoginPage.tsx";
import RegisterPage from "./features/auth/pages/RegisterPage.tsx";
import LandingPage from "./features/landing/pages/LandingPage.tsx";
import CartPage from "./features/cart/pages/CartPage.tsx";
import { Toaster } from "sonner";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { useEffect, useState } from "react";
import { authService } from "./features/auth/service.ts";
import { useAuthStore } from "./features/auth/store.ts";
import Profile from "./features/landing/pages/Profile.tsx";
import QuizEditPage from "./features/quiz/pages/QuizEditPage.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ProtectedRoute from "./shared/components/ProtectedRoute.tsx";
import PermissionProtectedRoute from "./shared/components/PermissionProtectedRoute.tsx";
import { Dashboard } from "./features/landing/pages/Dashboard.tsx";
import CourseDetailPage from "./features/courses/pages/CourseDetailPage.tsx";
import InstructorDashboard from "./features/instructor/components/InstructorDashboard.tsx";
import CreateCourseFlow from "./features/courses/components/CreateCourseFlow.tsx";
import Forbidden from "./features/landing/pages/ForbiddenPage.tsx";
import CheckoutPage from "./features/cart/pages/CheckoutPage.tsx";
import CourseDashboard from "./features/instructor/components/CourseDashboard.tsx";
import InstructorEditProfile from "./features/instructor/components/InstructorEditProfile.tsx";
import {
	CourseEditPage,
	CourseEditBasicInfoPage,
	CourseCurriculumPage,
	CourseEditPricingPage,
	CourseEditPromotionPage,
	CourseIntendedLearnersPage,
} from "./features/course-editor";
import NotFound from "./features/landing/pages/NotFound.tsx";
import CourseViewPage from "./features/courses/pages/CourseViewPage.tsx";
import SearchPage from "./features/landing/pages/SearchPage.tsx";
import AdminReviewLayout from "./features/admin/components/AdminReviewLayout.tsx";
import AdminReviewDetail from "./features/admin/components/AdminReviewDetail.tsx";
import AdminReviewCurriculum from "./features/admin/components/AdminReviewCurriculum.tsx";
import AdminPage from "./features/admin/pages/AdminPage.tsx";
import AdminCoursePage from "./features/admin/pages/AdminCoursePage.tsx";
import { NotificationManager } from "./features/notifications/components/NotificationManager.tsx";
import AdminCourseApprovals from "./features/admin/components/AdminCourses/AdminCourseApprovals.tsx";
import AdminCourseReviewing from "./features/admin/components/AdminCourses/AdminCourseReviewing.tsx";
import AdminCategoryManagement from "./features/admin/components/AdminCategories/AdminCategoryManagement.tsx";
import TestPage from "./features/landing/pages/TestPage.tsx";
import ExplorePage from "./features/courses/pages/ExplorePage.tsx";
import QuizPlayerPage from "./features/quiz/pages/QuizPlayerPage.tsx";
import MyLearningPage from "./features/my-learning/pages/MyLearningPage.tsx";
import MarketingHubPage from "./features/admin/pages/MarketingHub/MarketingHubPage.tsx";
import PaymentSuccessPage from "./features/cart/pages/PaymentSuccessPage.tsx";
import PaymentFailedPage from "./features/cart/pages/PaymentFailedPage.tsx";
import InstructorProfilePage from "./features/instructor/pages/InstructorProfilePage.tsx";
import MockPaymentPage from "./features/cart/pages/MockPaymentPage.tsx";
import RevenuePage from "./features/instructor/pages/RevenuePage.tsx";
import { Reports } from "./features/instructor/pages/Reports.tsx";
import FinancialDashboard from "./features/admin/pages/FinancialDashboard.tsx";
import { useCurrencyStore } from "./shared/stores/useCurrencyStore";

const router = createBrowserRouter([
	// --- PUBLIC ROUTES (Ai cũng vào được) ---
	{ path: "/", element: <LandingPage /> },
	{ path: "/cart", element: <CartPage /> },
	{ path: "/login", element: <LoginPage /> },
	{ path: "/register", element: <RegisterPage /> },
	{ path: "/search", element: <SearchPage /> },
	{
		path: "/courses/:categorySlug/:subCategorySlug?",
		element: <ExplorePage />,
	},
	{ path: "/courses/", element: <Dashboard /> },
	{ path: "/course/:courseSlug", element: <CourseDetailPage /> },
	{ path: "/instructor/:id", element: <InstructorProfilePage /> },
	{ path: "/course/quiz/:quizId", element: <QuizPlayerPage /> }, // New Quiz Route
	{
		path: "/instructor",
		element: <InstructorDashboard />,
		children: [
			{
				index: true,
				element: <Navigate to="profile" replace />,
			},
			{ path: "courses", element: <CourseDashboard /> },
			{ path: "profile", element: <InstructorEditProfile /> },
			{ path: "revenue", element: <RevenuePage /> },
			{ path: "reports", element: <Reports /> },
		],
	},
	{
		path: "/instructor/course/create/:step",
		element: <CreateCourseFlow />,
	},
	{
		path: "/checkout",
		element: <CheckoutPage />,
	},
	{
		path: "/courses/:courseId/preview/lecture/:lectureId",
		element: <CourseViewPage />,
	},
	{
		path: "/payment/success",
		element: <PaymentSuccessPage />,
	},
	{
		path: "/payment/failed",
		element: <PaymentFailedPage />,
	},
	{
		path: "/payment/mock",
		element: <MockPaymentPage />,
	},
	{
		path: "/test",
		element: <TestPage />,
	},
	// --- PROTECTED ROUTES (Cần đăng nhập) ---
	{
		element: <ProtectedRoute />,
		children: [
			{ path: "/profile", element: <Profile /> },
			{ path: "/my-learning", element: <MyLearningPage /> },
			{
				path: "/instructor/course/:courseId/quiz/:quizId/edit",
				element: <QuizEditPage />,
			},
			{
				path: "/instructor/course/:courseId/manage",
				element: <CourseEditPage />, // Đây là Layout chứa Sidebar và <Outlet />
				children: [
					// Khi vào link manage, tự động nhảy vào intended-learners
					{
						index: true,
						element: <Navigate to="intended-learners" replace />,
					},
					{
						path: "intended-learners",
						element: <CourseIntendedLearnersPage />,
					},
					{
						path: "basic-info",
						element: <CourseEditBasicInfoPage />,
					},
					{
						path: "curriculum",
						element: <CourseCurriculumPage />,
					},
					{
						path: "pricing",
						element: <CourseEditPricingPage />,
					},
					{
						path: "publish",
						element: <div className="p-8">Component Publish</div>,
					},
					{
						path: "promotions",
						element: <CourseEditPromotionPage />,
					},
				],
			},
			{
				element: (
					<PermissionProtectedRoute requiredPermission="Permissions.Courses.Review" />
				),
				children: [
					// ── Admin Panel (shared header layout) ──
					{
						path: "/admin",
						element: <AdminPage />,
						children: [
							{
								path: "courses",
								element: <AdminCoursePage />,
								children: [
									{
										index: true,
										element: (
											<Navigate to="approvals" replace />
										),
									},
									{
										path: "approvals",
										element: <AdminCourseApprovals />,
									},
									{
										path: "review-history",
										element: <AdminCourseReviewing />,
									},
								],
							},
							// Sau này thêm các trang admin khác ở đây:
							{
								path: "categories",
								element: <AdminCategoryManagement />,
							},
							{
								path: "marketing",
								element: <MarketingHubPage />,
							},
							{
								path: "financials",
								element: <FinancialDashboard />,
							},
							// { path: "dashboard", element: <AdminDashboard /> },
							// { path: "users", element: <AdminUsers /> },
							// { path: "reports", element: <AdminReports /> },
						],
					},
					// ── Course Review (separate layout) ──
					{
						path: "/admin/course/:courseId/review",
						element: <AdminReviewLayout />,
						children: [
							{
								index: true,
								element: <Navigate to="detail" replace />,
							},
							{
								path: "detail",
								element: <AdminReviewDetail />,
							},
							{
								path: "curriculum",
								element: <AdminReviewCurriculum />,
							},
							{
								path: "forbidden",
								element: <Forbidden />,
							},
						],
					},
				],
			},
		],
	},

	// 404
	{ path: "/forbidden", element: <Forbidden /> },
	{ path: "*", element: <NotFound /> },
]);

const queryClient = new QueryClient();

function App() {
	const [isInitializing, setIsInitializing] = useState(true); // Thêm state này
	const { fetchMarketRates } = useCurrencyStore();
	const { fetchMe, clearState, setAccessToken } = useAuthStore();

	useEffect(() => {
		const initializeApp = async () => {
			// Sync exchange rates
			fetchMarketRates();
			
			try {
				const currentToken = useAuthStore.getState().accessToken;
				if (currentToken) {
					try {
						await fetchMe();
					} catch {
						// Token in localStorage might be expired, try refresh
						const newAccessToken = await authService.refresh();
						setAccessToken(newAccessToken);
						await fetchMe();
					}
				} else {
					const newAccessToken = await authService.refresh();
					setAccessToken(newAccessToken);
					await fetchMe();
				}
			} catch {
				clearState();
			} finally {
				setIsInitializing(false);
			}
		};
		initializeApp();
	}, []);

	if (isInitializing) {
		return <LoadingScreen />;
	}

	return (
		<GoogleOAuthProvider clientId="...">
			<QueryClientProvider client={queryClient}>
				<RouterProvider router={router} />
				<NotificationManager />
				<Toaster richColors />
			</QueryClientProvider>
		</GoogleOAuthProvider>
	);
}

export default App;
