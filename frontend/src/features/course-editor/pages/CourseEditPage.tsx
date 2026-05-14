import { Outlet, useNavigate, useParams } from "react-router-dom";
import CourseEditSidebar from "../components/CourseEditSidebar";
import { useCallback, useEffect, useState } from "react";
import api from "@/shared/lib/axios";
import SubmitForReviewModal from "../components/SubmitForReviewModal";
import {
	ChevronLeft,
	Settings,
	Loader2,
	MessageSquareWarning,
} from "lucide-react";
import { useFormStore } from "@/features/common";
import { InstructorFeedbackModal } from "../components/InstructorFeedbackModal";

const CourseEditPage = () => {
	const { courseId } = useParams();
	const navigate = useNavigate();

	// Global Header state
	const { isDirty, isSaving, saveAction, customAction } = useFormStore();
	const [courseData, setCourseData] = useState<any>(null);

	const [completionStatus, setCompletionStatus] = useState<
		Record<string, boolean>
	>({});
	const [isLoading, setIsLoading] = useState(true);
	const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
	const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);

	const fetchCompletionStatus = useCallback(async () => {
		try {
			const response = await api.get(`/courses/${courseId}/manage-menu`);
			setCompletionStatus(response.data);
		} catch (error) {
			if ((error as any).response?.status === 403) {
				navigate("/forbidden");
				return;
			}
			console.log("Error:", error);
		}
	}, [courseId, navigate]);

	const fetchCourseData = useCallback(async () => {
		try {
			const response = await api.get(
				`/courses/${courseId}?fields[course]=title,isPublished,videoLength,status,reviewFeedback,maintenanceStartTime`,
			);
			setCourseData(response.data);
		} catch (error) {
			console.log("Error:", error);
		}
	}, [courseId]);

	useEffect(() => {
		const init = async () => {
			setIsLoading(true);
			await Promise.all([fetchCompletionStatus(), fetchCourseData()]);
			setIsLoading(false);
		};

		init();
	}, [fetchCompletionStatus, fetchCourseData]);

	if (isLoading) {
		return (
			<div className="flex items-center justify-center h-screen">
				<div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary"></div>
			</div>
		);
	}

	return (
		<div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 antialiased selection:bg-primary/20 selection:text-primary flex flex-col h-screen overflow-hidden">
			{/* Top Global Header - Changed from black to white/slate theme */}
			<header className="h-14 bg-white dark:bg-[#0f172a] border-b border-slate-200 dark:border-slate-800/60 flex items-center justify-between px-4 shrink-0 z-20">
				<div className="flex items-center gap-4">
					<button
						onClick={() => navigate("/instructor/courses")}
						className="flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-primary dark:hover:text-primary font-bold text-sm transition-colors"
					>
						<ChevronLeft size={18} />
						Back to courses
					</button>

					{courseData && (
						<div className="flex items-center gap-3 ml-2 border-l border-slate-200 dark:border-slate-800 pl-4 h-6">
							<span className="font-bold text-slate-800 dark:text-slate-100 cursor-default max-w-[200px] sm:max-w-[300px] truncate">
								{courseData.title || "Untitled Course"}
							</span>
							<span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 tracking-wider border border-slate-200 dark:border-slate-700">
								{courseData.isPublished ? "PUBLISHED" : "DRAFT"}
							</span>
							<span className="text-sm text-slate-400 hidden md:inline-block ml-2">
								{Math.floor((courseData.videoLength || 0) / 60)}
								min of video content uploaded
							</span>
						</div>
					)}
				</div>

				<div className="flex items-center gap-3">
					{courseData?.reviewFeedback && (
						<button
							onClick={() => setIsFeedbackModalOpen(true)}
							className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold bg-red-100 hover:bg-red-200 text-red-700 transition-colors"
						>
							<MessageSquareWarning size={16} />
							View Feedback
						</button>
					)}
					{/* Render Custom Action (ví dụ: nút Preview) */}
					{customAction && (
						<button
							onClick={customAction.onClick}
							className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
								customAction.label === "Preview"
									? "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
									: "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
							}`}
						>
							{customAction.icon && (
								<customAction.icon size={16} />
							)}
							{customAction.label}
						</button>
					)}

					{/* Nút Save Global - Chỉ hiện nếu trang con có đăng ký hàm save */}
					{saveAction && (
						<button
							onClick={() => saveAction()}
							disabled={!isDirty || isSaving}
							className={`px-6 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center min-w-[80px] justify-center ${
								isDirty && !isSaving
									? "bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/20"
									: "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed border border-slate-200 dark:border-slate-700"
							}`}
						>
							{isSaving ? (
								<Loader2 size={16} className="animate-spin" />
							) : (
								"Save"
							)}
						</button>
					)}

					<button className="w-9 h-9 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-400 dark:text-slate-500 border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
						<Settings size={20} />
					</button>
				</div>
			</header>

			<div className="flex flex-1 w-full flex-row overflow-hidden">
				<CourseEditSidebar
					status={courseData?.status}
					completionStatus={completionStatus}
					maintenanceStartTime={courseData?.maintenanceStartTime}
					onSubmit={() => setIsSubmitModalOpen(true)}
				/>

				<div className="flex-1 overflow-y-auto custom-scrollbar relative">
					<Outlet
						context={{ fetchCompletionStatus, fetchCourseData }}
					/>
				</div>
			</div>

			<SubmitForReviewModal
				isOpen={isSubmitModalOpen}
				onClose={() => setIsSubmitModalOpen(false)}
				courseId={courseId || ""}
				onSuccess={fetchCompletionStatus}
			/>

			{courseData?.reviewFeedback && (
				<InstructorFeedbackModal
					isOpen={isFeedbackModalOpen}
					onOpenChange={setIsFeedbackModalOpen}
					feedbackJson={courseData.reviewFeedback}
				/>
			)}
		</div>
	);
};

export default CourseEditPage;
