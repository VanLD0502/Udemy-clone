import React from "react";
import CourseStepProgress from "./CourseStepProgress";
import { useParams, useNavigate } from "react-router-dom";
import CreateCourseHeader from "./CreateCourseHeader";

const CreateCourseStepCategory = () => {
	const { step } = useParams();
	const navigate = useNavigate();
	const [category, setCategory] = React.useState("");

	return (
		<div className="bg-white dark:bg-background-dark min-h-screen flex flex-col font-display text-slate-900 dark:text-slate-100">
			{/* --- Navigation Header --- */}
			<CreateCourseHeader
				currentStep={parseInt(step || "1")}
				totalSteps={2}
				onClose={() => navigate("/instructor/dashboard")}
			/>
			{/* --- Main Content (Căn giữa hoàn toàn) --- */}
			<main className="flex-1 flex flex-col items-center justify-center px-4 pb-40">
				<div className="w-full max-w-[800px] flex flex-col items-center">
					{/* Header Text (Giống hệt hình bạn gửi) */}
					<div className="text-center mb-10">
						<h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
							What category best fits the knowledge you'll share?
						</h1>
						<p className="text-slate-600 dark:text-slate-400 text-lg">
							If you're not sure about the right category, you can
							change it later.
						</p>
					</div>

					{/* Select Box (Làm tối giản như hình 2) */}
					<div className="w-full relative group">
						<select
							value={category}
							onChange={(e) => setCategory(e.target.value)}
							className="w-full h-16 px-4 appearance-none border border-slate-400 dark:border-slate-600 bg-transparent text-lg focus:border-slate-900 dark:focus:border-white outline-none transition-all cursor-pointer"
						>
							<option value="" disabled>
								Choose a category
							</option>
							<option value="development">Development</option>
							<option value="business">Business</option>
							<option value="it_software">IT & Software</option>
							<option value="design">Design</option>
							<option value="marketing">Marketing</option>
						</select>
					</div>
				</div>
			</main>

			{/* --- Sticky Footer (Dải băng hình chữ nhật ở cuối) --- */}
			<footer className="fixed bottom-0 left-0 right-0 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-4 z-20 shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
				<div className="max-w-5xl mx-auto flex justify-between items-center">
					{/* Nút Back - Giữ nguyên CSS cũ của bạn */}
					<button
						onClick={() => navigate("/instructor/course/create/1")}
						className="flex items-center justify-center gap-2 rounded-lg h-12 px-6 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-base font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
					>
						<span className="material-symbols-outlined text-xl">
							arrow_back
						</span>
						<span>Back</span>
					</button>

					{/* Nút Finish/Create - Giữ nguyên CSS cũ của bạn */}
					<button
						disabled={!category}
						className="flex items-center justify-center gap-2 rounded-lg h-12 px-8 bg-primary text-white text-base font-bold hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all disabled:opacity-50"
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
