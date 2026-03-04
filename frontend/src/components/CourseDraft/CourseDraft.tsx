import React from "react";
import { Outlet } from "react-router-dom"; // Quan trọng: Import Outlet
import CourseDraftSidebar from "./CourseDraftSidebar";

const CourseDraft = () => {
	return (
		<div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 antialiased selection:bg-primary/20 selection:text-primary">
			<div className="flex min-h-screen w-full flex-row overflow-hidden">
				{/* Sidebar cố định bên trái */}
				<CourseDraftSidebar />

				{/* Vùng nội dung bên phải sẽ thay đổi linh hoạt */}
				<div className="flex-1 h-screen overflow-y-auto custom-scrollbar">
					<Outlet />
				</div>
			</div>
		</div>
	);
};

export default CourseDraft;
