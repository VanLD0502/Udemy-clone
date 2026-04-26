import React from "react";

interface CourseDraftHeaderProps {
	title: string;
	description: string;
}

const CourseEditHeader: React.FC<CourseDraftHeaderProps> = ({
	title,
	description,
}) => {
	return (
		<div className="flex flex-col md:flex-row md:items-center justify-between gap-20 mb-10">
			<div className="flex flex-col gap-2">
				<h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
					{title}
				</h1>
				<p className="text-slate-500 dark:text-slate-400 font-medium">
					{description}
				</p>
			</div>
		</div>
	);
};

export default CourseEditHeader;
