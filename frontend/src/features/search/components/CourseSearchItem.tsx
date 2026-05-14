import React from "react";
import { Star, Users, PlayCircle, BarChart } from "lucide-react";
import type { Course } from "@/features/common/types";
import { getMediaUrl } from "@/shared/lib/mediaUtils";
import { useNavigate } from "react-router-dom";

interface CourseSearchItemProps {
	course: Course;
}

const CourseSearchItem: React.FC<CourseSearchItemProps> = ({ course }) => {
	const navigate = useNavigate();
	const thumbnailUrl = course.thumbnailKey
		? getMediaUrl("images", course.thumbnailKey)
		: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800";

	return (
		<div
			onClick={() => navigate(`/course/${course.slug}`)}
			className="flex flex-col md:flex-row gap-6 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all duration-300 cursor-pointer group border border-transparent hover:border-slate-100 dark:hover:border-slate-800"
		>
			{/* Thumbnail */}
			<div className="w-full md:w-64 h-40 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-slate-800 relative">
				<img
					src={thumbnailUrl}
					alt={course.title}
					className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
				/>
				{course.isPaid && (
					<div className="absolute top-2 right-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur px-2 py-1 rounded text-[10px] font-black uppercase tracking-tight shadow-sm">
						Paid
					</div>
				)}
			</div>

			{/* Info */}
			<div className="flex-1 flex flex-col min-w-0">
				<div className="flex justify-between items-start gap-4">
					<h3 className="text-xl font-black text-slate-900 dark:text-white leading-tight group-hover:text-primary transition-colors line-clamp-2">
						{course.title}
					</h3>
					<div className="text-right flex-shrink-0">
						<span className="text-xl font-black text-slate-900 dark:text-white">
							{course.priceInfo?.formattedPrice || "Free"}
						</span>
					</div>
				</div>

				<p className="text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 font-medium">
					{course.instructorName || course.instructor?.fullName}
				</p>

				<div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4">
					<div className="flex items-center gap-1">
						<span className="text-sm font-black text-yellow-600">
							{(course.rating || 0).toFixed(1)}
						</span>
						<div className="flex text-yellow-500">
							{[...Array(5)].map((_, i) => (
								<Star
									key={i}
									className={`size-3 ${i < Math.floor(course.rating || 0) ? "fill-current" : ""}`}
								/>
							))}
						</div>
						<span className="text-xs text-slate-400 font-bold">
							({(course.reviewCount || 0).toLocaleString()})
						</span>
					</div>

					<div className="flex items-center gap-1.5 text-slate-400">
						<BarChart className="size-3" />
						<span className="text-[10px] font-black uppercase tracking-widest">
							{course.level}
						</span>
					</div>

					<div className="flex items-center gap-1.5 text-slate-400">
						<Users className="size-3" />
						<span className="text-[10px] font-black uppercase tracking-widest">
							1,234 students
						</span>
					</div>
				</div>

				<div className="mt-auto pt-4 flex items-center gap-2">
					{(course.rating || 0) > 4.5 && (
						<span className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter">
							Bestseller
						</span>
					)}
					<span className="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter">
						Updated Recently
					</span>
				</div>
			</div>
		</div>
	);
};

export default CourseSearchItem;
