import React from "react";

const CourseWillLearn = () => {
	// 1. Khởi tạo mảng Mock Data
	const learningPoints = [
		"Build powerful, fast, user-friendly and reactive web apps",
		"Apply for high-paid jobs or work as a freelancer in one of the most demanded sectors",
		"Provide amazing user experiences by leveraging the power of JavaScript with ease",
		"Learn all about React Hooks and React Components",
		"Manage state with Redux Toolkit and Context API",
		"Build a complete e-commerce application from scratch",
		"Mastering Next.js for Server-side rendering and SEO",
		"Deploying applications to Vercel and AWS",
	];

	return (
		<div className="border border-slate-200 rounded-xl p-6 bg-white mb-10 shadow-sm">
			<h2 className="text-2xl font-bold text-slate-900 mb-6">
				What you'll learn
			</h2>

			{/* 2. Grid container */}
			<div className="grid md:grid-cols-2 gap-x-8 gap-y-4">
				{learningPoints.map((item, index) => (
					<div key={index} className="flex gap-3 items-start">
						{/* Icon check được tinh chỉnh kích thước */}
						<span className="material-symbols-outlined text-slate-700 shrink-0 text-[20px] mt-0.5">
							check
						</span>
						<span className="text-sm text-slate-600 leading-relaxed">
							{item}
						</span>
					</div>
				))}
			</div>
		</div>
	);
};

export default CourseWillLearn;
