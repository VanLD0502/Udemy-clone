import { Outlet, useNavigate, useParams } from "react-router-dom"; // Quan trọng: Import Outlet
import CourseEditSidebar from "./CourseEditSidebar";
import { useCallback, useEffect, useState } from "react";
import api from "@/lib/axios";

const CourseEdit = () => {
	const { courseId } = useParams();
	const [completionStatus, setCompletionStatus] = useState<
		Record<string, boolean>
	>({});
	const navigate = useNavigate();
	const [isLoading, setIsLoading] = useState(true);

	const fetchCompletionStatus = useCallback(async () => {
		// Lưu ý: Không nên set setIsLoading(true) ở đây nếu bạn
		// gọi hàm này từ các component con (vì nó sẽ làm nháy toàn bộ trang)
		try {
			const response = await api.get(`/courses/${courseId}/manage-menu`);
			setCompletionStatus(response.data);
		} catch (error) {
			if ((error as any).response?.status === 403) {
				navigate("/forbidden");
				return; // Dừng lại ở đây
			}
			console.log("Error:", error);
		}
	}, [courseId, navigate]);

	useEffect(() => {
		const init = async () => {
			setIsLoading(true); // Bắt đầu load
			await fetchCompletionStatus(); // Đợi API trả về xong xuôi
			setIsLoading(false); // Xong rồi mới cho hiện UI
		};

		init();
	}, [courseId, fetchCompletionStatus]);

	if (isLoading) {
		return (
			<div className="flex items-center justify-center h-screen">
				<div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary"></div>
			</div>
		);
	}
	return (
		<div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 antialiased selection:bg-primary/20 selection:text-primary">
			<div className="flex min-h-screen w-full flex-row overflow-hidden">
				{/* Sidebar cố định bên trái */}
				<CourseEditSidebar
					completionStatus={completionStatus}
					fetchStatus={fetchCompletionStatus}
				/>

				{/* Vùng nội dung bên phải sẽ thay đổi linh hoạt */}
				<div className="flex-1 h-screen overflow-y-auto custom-scrollbar">
					<Outlet context={{ fetchCompletionStatus }} />
				</div>
			</div>
		</div>
	);
};

export default CourseEdit;
