import React, { use } from "react";
import CourseStepProgress from "./CourseStepProgress";
import { useParams, useNavigate } from "react-router-dom";
import CreateCourseHeader from "./CreateCourseHeader";
import { useCourseStore } from "@/features/course-editor";
import { useCategoryStore } from "@/features/common";
import api from "@/shared/lib/axios";
import { toast } from "sonner";

const CreateCourseStepCategory = () => {
	const { step } = useParams();
	const navigate = useNavigate();

	// 1. Lấy đúng những thứ cần thiết từ Store (Dùng Selector để tối ưu render)
	const updateCourseCreateData = useCourseStore(
		(state) => state.updateCourseCreateData,
	);
	const courseCreateData = useCourseStore((state) => state.courseCreateData);
	const totalSteps = useCourseStore((state) => state.totalSteps);
	const categories = useCategoryStore((state) => state.categories);

	// Local state cho select
	const [categoryId, setCategoryId] = React.useState(
		courseCreateData.categoryId || "",
	);

	const handleBack = () => {
		// Cập nhật lại store trước khi quay về
		updateCourseCreateData({ categoryId });
		navigate("/instructor/course/create/1");
	};

	const handleCreateCourse = async () => {
		if (!categoryId) return;

		try {
			// Cập nhật store lần cuối
			updateCourseCreateData({ categoryId });

			// Gọi API với await để đợi kết quả thực sự
			const response = await api.post("/courses/", {
				...courseCreateData,
				categoryId: categoryId,
			});

			toast.success("Course created successfully!");

			// Xóa dữ liệu nháp sau khi tạo thành công (nếu bác có hàm reset)
			// useCourseStore.getState().resetCourseData();

			navigate("/instructor");
		} catch (error: any) {
			toast.error(
				error.response?.data?.message || "Failed to create course.",
			);
			console.error("Error creating course:", error);
		}
	};

	return (
		<div className="bg-white dark:bg-background-dark min-h-screen flex flex-col font-display text-slate-900 dark:text-slate-100">
			<CreateCourseHeader
				currentStep={parseInt(step || "2")}
				totalSteps={totalSteps}
				onClose={() => navigate("/instructor/dashboard")}
			/>

			<main className="flex-1 flex flex-col items-center justify-center px-4 pb-40">
				<div className="w-full max-w-[800px] flex flex-col items-center">
					<div className="text-center mb-10">
						<h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
							What category best fits the knowledge you'll share?
						</h1>
						<p className="text-slate-600 dark:text-slate-400 text-lg">
							If you're not sure about the right category, you can
							change it later.
						</p>
					</div>

					<div className="w-full relative group">
						<select
							value={categoryId}
							onChange={(e) => setCategoryId(e.target.value)}
							className="w-full h-16 px-4 appearance-none border border-slate-400 dark:border-slate-600 bg-transparent text-lg focus:border-slate-900 dark:focus:border-white outline-none transition-all cursor-pointer"
						>
							<option value="" disabled>
								Choose a category
							</option>
							{categories.map((cat) => (
								<option key={cat.id} value={cat.id}>
									{cat.name}
								</option>
							))}
						</select>
					</div>
				</div>
			</main>

			<footer className="fixed bottom-0 left-0 right-0 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-4 z-20 shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
				<div className="max-w-5xl mx-auto flex justify-between items-center">
					<button
						onClick={handleBack}
						className="flex items-center justify-center gap-2 rounded-lg h-12 px-6 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-base font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
					>
						<span className="material-symbols-outlined text-xl">
							arrow_back
						</span>
						<span>Back</span>
					</button>

					<button
						disabled={!categoryId}
						onClick={handleCreateCourse}
						className="flex items-center justify-center gap-2 rounded-lg h-12 px-8 bg-indigo-600 text-white text-base font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 dark:shadow-none transition-all disabled:opacity-50"
					>
						<span>Create Course</span>
						<span className="material-symbols-outlined text-xl">
							rocket_launch
						</span>
					</button>
				</div>
			</footer>
		</div>
	);
};

export default CreateCourseStepCategory;
