import React from "react";
import { Star, Edit3, GraduationCap } from "lucide-react";
import type { CourseViewData } from "@/types/course";
import defaultCourseThumbnail from "@/assets/defaultCourseIcon.jpg";
interface InstructorCourseCardProps {
	course: CourseViewData;
	onEdit?: (id: string) => void;
}

const InstructorCourseCard: React.FC<InstructorCourseCardProps> = ({
	course,
	onEdit,
}) => {
	const {
		title,
		thumbnail: thumbnailKey,
		isPublished,
		rating,
		studentCount,
		progress,
	} = course;
	return (
		<div
			className={`group bg-white dark:bg-slate-900 rounded-xl border p-4 flex items-center gap-6 hover:shadow-md transition-all ${
				!isPublished ? "opacity-70" : ""
			} border-slate-200 dark:border-slate-800`}
		>
			{/* Thumbnail */}
			<div
				className="relative w-32 shrink-0"
				style={{ aspectRatio: "16/9" }}
			>
				<img
					src={thumbnailKey || defaultCourseThumbnail}
					alt={title}
					className="w-full h-full object-cover rounded-lg border border-slate-100 dark:border-slate-800"
				/>
			</div>

			{/* Content */}
			<div className="flex-1 min-w-0">
				<div className="flex items-center gap-2 mb-1">
					<h3 className="font-bold text-slate-900 dark:text-white truncate text-lg group-hover:text-primary transition-colors">
						{title}
					</h3>
					<span
						className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
							isPublished
								? "bg-green-100 text-green-600"
								: "bg-amber-100 text-amber-600"
						}`}
					>
						{isPublished ? "Published" : "Draft"}
					</span>
				</div>

				{!isPublished ? (
					<div className="max-w-xs mt-2">
						<div className="flex justify-between text-xs text-slate-500 mb-1">
							<span>Course Setup</span>
							<span>{progress ?? 0}% complete</span>
						</div>
						<div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
							<div
								className="bg-primary h-full transition-all duration-500"
								style={{ width: `${progress ?? 0}%` }}
							></div>
						</div>
					</div>
				) : (
					<div className="flex items-center gap-6 text-sm text-slate-500">
						<div className="flex items-center gap-1.5">
							<GraduationCap size={14} />{" "}
							{studentCount?.toLocaleString() || "0"} students
						</div>
						<div className="flex items-center gap-1.5">
							<div className="flex items-center gap-1 text-amber-500">
								<Star size={14} fill="currentColor" />{" "}
								{rating?.toFixed(1) || "0.0"}
							</div>
						</div>
					</div>
				)}
			</div>

			{/* Action */}
			<button
				onClick={() => onEdit?.(course.id)}
				className={`p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors ${isPublished ? "disabled" : ""}`}
				aria-label="Edit course"
			>
				<Edit3 size={20} />
			</button>
		</div>
	);
};

export default InstructorCourseCard;
