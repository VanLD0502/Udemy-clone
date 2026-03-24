import {
	createBrowserRouter,
	Navigate,
	Route,
	RouterProvider,
	useNavigate,
} from "react-router-dom";
import LoginPage from "./pages/LoginPage.tsx";
import RegisterPage from "./pages/RegisterPage.tsx";
import NotFound from "./pages/NotFound.tsx";
import LandingPage from "./pages/LandingPage.tsx";
import { toast, Toaster } from "sonner";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { useEffect, useRef, useState } from "react";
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
import RippleLoading from "./components/Exam/ExamDo/RippleLoading.tsx";
import ProtectedRoute from "./components/ProtectedRoute.tsx";
import { Dashboard } from "./pages/Dashboard.tsx";
import CourseDetailPage from "./pages/CourseDetailPage.tsx";
import CourseDraft from "./components/CourseDraft/CourseDraft.tsx";
import CourseDraftBasicInfo from "./components/CourseDraft/CourseDraftBasicInfo.tsx";
import CourseDraftPricing from "./components/CourseDraft/CourseDraftPricing.tsx";
import CourseDraftCurriculum from "./components/CourseDraft/Curriculum/CourseDraftCurriculum.tsx";
import InstructorDashboard from "./components/Instructor/InstructorDashboard.tsx";
import CreateCourseFlow from "./components/Course/CreateCourseFlow.tsx";
import Forbidden from "./pages/Forbidden.tsx";
import CheckoutPage from "./pages/CheckoutPage.tsx";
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
	},
	{
		path: "/instructor/course/create/:step",
		element: <CreateCourseFlow />,
	},
	{
		path: "/checkout",
		element: <CheckoutPage />,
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
				element: <CourseDraft />, // Đây là Layout chứa Sidebar và <Outlet />
				children: [
					// Khi vào link manage, tự động nhảy vào basic-info
					{
						index: true,
						element: <Navigate to="basic-info" replace />,
					},

					{ path: "basic-info", element: <CourseDraftBasicInfo /> },
					{
						path: "curriculum",
						element: <CourseDraftCurriculum />,
					},
					{
						path: "pricing",
						element: <CourseDraftPricing />,
					},
					{
						path: "publish",
						element: <div className="p-8">Component Publish</div>,
					},
				],
			},
		],
	},

	// 404
	{ path: "*", element: <Forbidden /> },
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
