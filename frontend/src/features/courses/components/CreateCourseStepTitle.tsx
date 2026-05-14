import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import CreateCourseHeader from "./CreateCourseHeader";
import { useCourseStore } from "@/features/course-editor"; // Import store của bác

const CreateCourseStepTitle = () => {
	const { step } = useParams();
	const navigate = useNavigate();

	const savedTitle = useCourseStore((state) => state.courseCreateData.title);
	const updateCourseData = useCourseStore(
		(state) => state.updateCourseCreateData,
	);

	const [title, setTitle] = useState(savedTitle || "");
	const maxChars = 100;

	const handleNavigation = (targetPath: string | number) => {
		// Cập nhật Store trước
		updateCourseData({ title: title.trim() });

		// Sau đó mới chuyển trang
		if (typeof targetPath === "string") {
			navigate(targetPath);
		} else {
			navigate(targetPath);
		}
	};

	return (
		<div className="bg-white dark:bg-background-dark min-h-screen flex flex-col font-display text-slate-900 dark:text-slate-100">
			<CreateCourseHeader
				currentStep={parseInt(step || "1")}
				totalSteps={useCourseStore((state) => state.totalSteps)}
				onClose={() => {
					updateCourseData({ title: title.trim() }); // Lưu lại ngay cả khi đóng
					navigate("/instructor/dashboard");
				}}
			/>

			<main className="flex-1 flex flex-col items-center justify-center px-4 pb-40">
				<div className="w-full max-w-[800px] flex flex-col items-center">
					<div className="text-center mb-10">
						<h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
							How about a working title?
						</h1>
						<p className="text-slate-600 dark:text-slate-400 text-lg">
							It's ok if you can't think of a good title now. You
							can change it later.
						</p>
					</div>

					<div className="w-full relative flex items-center">
						<input
							type="text"
							maxLength={maxChars}
							value={title}
							onChange={(e) => setTitle(e.target.value)}
							placeholder="e.g. Learn Photoshop CS6 from Scratch"
							className="w-full h-16 px-4 pr-16 text-lg border border-slate-400 dark:border-slate-600 bg-transparent focus:border-slate-900 dark:focus:border-white outline-none transition-all"
						/>
						<div className="absolute right-4 h-full flex items-center text-slate-400 text-xl font-medium pointer-events-none">
							{maxChars - title.length}
						</div>
					</div>
				</div>
			</main>

			<footer className="fixed bottom-0 left-0 right-0 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-4 z-20 shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
				<div className="max-w-5xl mx-auto flex justify-between items-center">
					{/* NÚT BACK: Vẫn cập nhật store để lỡ quay lại vẫn còn text */}
					<button
						onClick={() => handleNavigation(-1)}
						className="flex items-center justify-center gap-2 rounded-lg h-12 px-6 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-base font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
					>
						<span className="material-symbols-outlined text-xl">
							arrow_back
						</span>
						<span>Back</span>
					</button>

					{/* NÚT NEXT: Cập nhật store và đi tiếp */}
					<button
						disabled={!title.trim()}
						onClick={() =>
							handleNavigation("/instructor/course/create/2")
						}
						className="flex items-center justify-center gap-2 rounded-lg h-12 px-8 bg-primary text-white text-base font-bold hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all disabled:opacity-50"
					>
						<span>Next Step</span>
						<span className="material-symbols-outlined text-xl">
							arrow_forward
						</span>
					</button>
				</div>
			</footer>
		</div>
	);
};

export default CreateCourseStepTitle;
