import React from "react";

interface CourseDraftHeaderProps {
	title: string;
	description: string;
	actions?: React.ReactNode;
}

const CourseHeader: React.FC<CourseDraftHeaderProps> = ({
	title,
	description,
	actions,
}) => {
	return (
		<div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
			<div className="flex flex-col gap-2">
				<h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
					{title}
				</h1>
				<p className="text-slate-500 dark:text-slate-400 font-medium">
					{description}
				</p>
			</div>

			<div className="flex items-center gap-3">
				{/* Render bất cứ action nào được truyền vào */}
				{actions}
			</div>
		</div>
	);
};

export default CourseHeader;
