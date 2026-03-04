import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

interface HeaderProps {
	currentStep: number;
	totalSteps: number;
	onClose?: () => void;
}

const CreateCourseHeader: React.FC<HeaderProps> = ({
	currentStep,
	totalSteps,
	onClose,
}) => {
	const location = useLocation();

	// Lấy phần trăm cũ từ trang trước truyền sang, nếu không có thì tính dựa trên step hiện tại
	const targetWidth = Math.min(
		Math.max((currentStep / totalSteps) * 100, 0),
		100,
	);

	// Khởi tạo animatedWidth bằng giá trị "từ trang trước gửi tới"
	// Ví dụ: từ step 2 (100%) back về step 1, location.state.fromWidth sẽ là 100
	const [animatedWidth, setAnimatedWidth] = useState(
		location.state?.fromWidth ?? targetWidth,
	);

	useEffect(() => {
		// Sau khi mount, chạy animation đến target mới
		const timeout = setTimeout(() => {
			setAnimatedWidth(targetWidth);
		}, 50);

		return () => clearTimeout(timeout);
	}, [targetWidth]);

	return (
		<header className="relative flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-4 md:px-10 z-10">
			{/* ... (Các phần Logo/Close giữ nguyên như cũ) ... */}
			<div className="flex items-center gap-4">
				<div className="flex items-center justify-center size-10 rounded-lg bg-primary/10 text-primary">
					<span className="material-symbols-outlined text-2xl">
						school
					</span>
				</div>
				<div className="flex flex-col">
					<h2 className="text-lg font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
						Create Course
					</h2>
					<span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
						Step {currentStep} of {totalSteps}
					</span>
				</div>
			</div>

			<button
				onClick={onClose}
				className="flex size-10 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition-colors"
			>
				<span className="material-symbols-outlined">close</span>
			</button>

			{/* Progress Bar */}
			<div className="absolute bottom-0 left-0 h-[3px] bg-slate-100 dark:bg-slate-800 w-full">
				<div
					className="h-full bg-primary transition-all duration-700 ease-in-out"
					style={{ width: `${animatedWidth}%` }}
				/>
			</div>
		</header>
	);
};

export default CreateCourseHeader;
