import {
	createBrowserRouter,
	Navigate,
	RouterProvider,
} from "react-router-dom";
import LoginPage from "./pages/LoginPage.tsx";
import RegisterPage from "./pages/RegisterPage.tsx";
import LandingPage from "./pages/LandingPage.tsx";
import CartPage from "./pages/CartPage.tsx";
import { Toaster } from "sonner";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { useEffect, useState } from "react";
import { authService } from "./services/authService.ts";
import { useAuthStore } from "./stores/useAuthStore.tsx";
import Profile from "./pages/Profile.tsx";
import CreateExamPage from "./components/Workspace/Exam/WorkspaceCreateExam.tsx";
import Workspace from "./pages/Workspace.tsx";
import { SidebarProvider } from "./components/ui/sidebar.tsx";
import WorkspaceCourses from "./components/Workspace/WorkspaceCourses.tsx";
import WorkspaceExam from "./components/Workspace/Exam/WorkspaceExam.tsx";
import QuizEditPage from "./pages/QuizEditPage.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ExamDetailPage from "./pages/ExamDetailPage.tsx";
import ExamDoInfoPage from "./pages/ExamDoInfoPage.tsx";
import ExamDoPage from "./pages/ExamDoPage.tsx";
import ProtectedRoute from "./components/ProtectedRoute.tsx";
import PermissionProtectedRoute from "./components/PermissionProtectedRoute.tsx";
import { Dashboard } from "./pages/Dashboard.tsx";
import CourseDetailPage from "./pages/CourseDetailPage.tsx";
import InstructorDashboard from "./components/Instructor/InstructorDashboard.tsx";
import CreateCourseFlow from "./components/Course/CreateCourseFlow.tsx";
import Forbidden from "./pages/ForbiddenPage.tsx";
import CheckoutPage from "./pages/CheckoutPage.tsx";
import CourseDashboard from "./components/Instructor/CourseDashboard.tsx";
import InstructorEditProfile from "./components/Instructor/InstructorEditProfile.tsx";
import CourseEdit from "./components/CourseEdit/CourseSubEditPage/CourseEdit.tsx";
import CourseEditBasicInfo from "./components/CourseEdit/CourseSubEditPage/CourseEditBasicInfo.tsx";
import CourseCurriculum from "./components/CourseEdit/CourseSubEditPage/CourseCurriculum.tsx";
import CourseEditPricing from "./components/CourseEdit/CourseSubEditPage/CourseEditPricing.tsx";
import CourseEditPromotion from "./components/CourseEdit/CourseSubEditPage/CourseEditPromotion.tsx";
import CourseIntendedLearners from "./components/CourseEdit/CourseSubEditPage/CourseIntendedLearners.tsx";
import NotFound from "./pages/NotFound.tsx";
import CourseViewPage from "./pages/CourseViewPage.tsx";
import SearchPage from "./pages/SearchPage.tsx";
import AdminReviewLayout from "./components/Admin/AdminReviewLayout.tsx";
import AdminReviewDetail from "./components/Admin/AdminReviewDetail.tsx";
import AdminReviewCurriculum from "./components/Admin/AdminReviewCurriculum.tsx";
import AdminPage from "./pages/AdminPage.tsx";
import AdminCoursePage from "./pages/AdminCoursePage.tsx";
import { NotificationManager } from "./components/Notifications/NotificationManager.tsx";
import AdminCourseApprovals from "./components/Admin/AdminCourses/AdminCourseApprovals.tsx";
import AdminCourseReviewing from "./components/Admin/AdminCourses/AdminCourseReviewing.tsx";
import AdminCategoryManagement from "./components/Admin/AdminCategories/AdminCategoryManagement.tsx";
import TestPage from "./pages/TestPage.tsx";
import ExplorePage from "./pages/ExplorePage.tsx";
import QuizPlayerPage from "./pages/QuizPlayerPage.tsx";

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
