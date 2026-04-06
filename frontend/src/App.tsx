import {
	createBrowserRouter,
	Navigate,
	RouterProvider,
} from "react-router-dom";
import LoginPage from "./pages/LoginPage.tsx";
import RegisterPage from "./pages/RegisterPage.tsx";
import LandingPage from "./pages/LandingPage.tsx";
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
import { Dashboard } from "./pages/Dashboard.tsx";
import CourseDetailPage from "./pages/CourseDetailPage.tsx";
import InstructorDashboard from "./components/Instructor/InstructorDashboard.tsx";
import CreateCourseFlow from "./components/Course/CreateCourseFlow.tsx";
import Forbidden from "./pages/ForbiddenPage.tsx";
import CheckoutPage from "./pages/CheckoutPage.tsx";
import CourseDashboard from "./components/Instructor/CourseDashboard.tsx";
import InstructorEditProfile from "./components/Instructor/InstructorEditProfile.tsx";
import CourseEdit from "./components/CourseEdit/CourseSubEditPage/CourseEdit.tsx";
import CourseBasicInfo from "./components/CourseEdit/CourseSubEditPage/CourseBasicInfo.tsx";
import CourseCurriculum from "./components/CourseEdit/CourseSubEditPage/CourseCurriculum.tsx";
import CourseEditPricing from "./components/CourseEdit/CourseSubEditPage/CourseEditPricing.tsx";
import CoursePromotion from "./components/CourseEdit/CourseSubEditPage/CoursePromotion.tsx";
import NotFound from "./pages/NotFound.tsx";
import CourseViewPage from "./pages/CourseViewPage.tsx";
import CourseFooter from "./components/Course/CourseFooter.tsx";
const router = createBrowserRouter([
	// --- PUBLIC ROUTES (Ai cũng vào được) ---
	{ path: "/", element: <LandingPage /> },
	{ path: "/login", element: <LoginPage /> },
	{ path: "/register", element: <RegisterPage /> },
	{ path: "/courses/", element: <Dashboard /> },
	{ path: "/course/:courseSlug", element: <CourseDetailPage /> },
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
		path: "/course/:courseId/lecture/:lectureId",
		element: <CourseViewPage />,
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
			{ path: "exams/:examId/edit", element: <QuizEditPage /> },
			{ path: "exams/:examId/details", element: <ExamDetailPage /> },
			{ path: "exams/:examId/prepare", element: <ExamDoInfoPage /> },
			{ path: "exams/:examId/do", element: <ExamDoPage /> },
			{
				path: "/instructor/course/:courseId/manage",
				element: <CourseEdit />, // Đây là Layout chứa Sidebar và <Outlet />
				children: [
					// Khi vào link manage, tự động nhảy vào basic-info
					{
						index: true,
						element: <Navigate to="basic-info" replace />,
					},

					{ path: "basic-info", element: <CourseBasicInfo /> },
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
						element: <CoursePromotion />,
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

// ...existing code...

const queryClient = new QueryClient();

function App() {
	const [isInitializing, setIsInitializing] = useState(true); // Thêm state này
	const { fetchMe, clearState, setAccessToken } = useAuthStore();

	useEffect(() => {
		const initializeApp = async () => {
			try {
				const accessToken = await authService.refresh();
				setAccessToken(accessToken);
				await fetchMe();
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
				<Toaster richColors />
			</QueryClientProvider>
		</GoogleOAuthProvider>
	);
}

export default App;
