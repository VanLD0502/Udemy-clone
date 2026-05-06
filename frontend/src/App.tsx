import {
	createBrowserRouter,
	Navigate,
	RouterProvider,
} from "react-router-dom";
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
import CreateExamPage from "./features/workspace/components/Exam/WorkspaceCreateExam.tsx";
import Workspace from "./features/landing/pages/Workspace.tsx";
import { SidebarProvider } from "./shared/components/ui/sidebar.tsx";
import WorkspaceCourses from "./features/workspace/components/WorkspaceCourses.tsx";
import WorkspaceExam from "./features/workspace/components/Exam/WorkspaceExam.tsx";
import QuizEditPage from "./features/quiz/pages/QuizEditPage.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ExamDetailPage from "./features/exam/pages/ExamDetailPage.tsx";
import ExamDoInfoPage from "./features/landing/pages/ExamDoInfoPage.tsx";
import ExamDoPage from "./features/exam/pages/ExamDoPage.tsx";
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
import CourseEdit from "./features/course-editor/components/CourseSubEditPage/CourseEdit.tsx";
import CourseEditBasicInfo from "./features/course-editor/components/CourseSubEditPage/CourseEditBasicInfo.tsx";
import CourseCurriculum from "./features/course-editor/components/CourseSubEditPage/CourseCurriculum.tsx";
import CourseEditPricing from "./features/course-editor/components/CourseSubEditPage/CourseEditPricing.tsx";
import CourseEditPromotion from "./features/course-editor/components/CourseSubEditPage/CourseEditPromotion.tsx";
import CourseIntendedLearners from "./features/course-editor/components/CourseSubEditPage/CourseIntendedLearners.tsx";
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

const router = createBrowserRouter([
	// --- PUBLIC ROUTES (Ai cũng vào được) ---
	{ path: "/", element: <LandingPage /> },
	{ path: "/cart", element: <CartPage /> },
	{ path: "/login", element: <LoginPage /> },
	{ path: "/register", element: <RegisterPage /> },
	{ path: "/search", element: <SearchPage /> },
	{ path: "/courses/:categorySlug/:subCategorySlug?", element: <ExplorePage /> },
	{ path: "/courses/", element: <Dashboard /> },
	{ path: "/course/:courseSlug", element: <CourseDetailPage /> },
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
		path: "test",
		element: <TestPage />,
	},

	// --- PROTECTED ROUTES (Cần đăng nhập) ---
	{
		element: <ProtectedRoute />,
		children: [
			{
				path: "/workspace",
				element: (
					<SidebarProvider>
						<Workspace />
					</SidebarProvider>
				),
				children: [
					{ index: true, element: <WorkspaceExam /> },
					{ path: "courses", element: <WorkspaceCourses /> },
					{ path: "exams", element: <WorkspaceExam /> },
					{ path: "exams/create", element: <CreateExamPage /> },
				],
			},
			{ path: "/profile", element: <Profile /> },
			{ path: "/my-learning", element: <MyLearningPage /> },
			{ path: "/instructor/course/:courseId/quiz/:quizId/edit", element: <QuizEditPage /> },
			{ path: "exams/:examId/details", element: <ExamDetailPage /> },
			{ path: "exams/:examId/prepare", element: <ExamDoInfoPage /> },
			{ path: "exams/:examId/do", element: <ExamDoPage /> },
			{
				path: "/instructor/course/:courseId/manage",
				element: <CourseEdit />, // Đây là Layout chứa Sidebar và <Outlet />
				children: [
					// Khi vào link manage, tự động nhảy vào intended-learners
					{
						index: true,
						element: <Navigate to="intended-learners" replace />,
					},
					{
						path: "intended-learners",
						element: <CourseIntendedLearners />,
					},
					{ path: "basic-info", element: <CourseEditBasicInfo /> },
					{
						path: "curriculum",
						element: <CourseCurriculum />,
					},
					{
						path: "pricing",
						element: <CourseEditPricing />,
					},
					{
						path: "publish",
						element: <div className="p-8">Component Publish</div>,
					},
					{
						path: "promotions",
						element: <CourseEditPromotion />,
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
	{
		path: "*",
		element: <NotFound />,
	},
]);

const queryClient = new QueryClient();

function App() {
	const [isInitializing, setIsInitializing] = useState(true); // Thêm state này
	const { fetchMe, clearState, setAccessToken } = useAuthStore();

	useEffect(() => {
		const initializeApp = async () => {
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
		return <div>Loading</div>;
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
