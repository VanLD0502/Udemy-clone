import React from "react";
import { Star } from "lucide-react";

interface EnrollmentCardProps {
	enrollment: {
		id: number;
		courseTitle: string;
		instructorName: string;
		thumbnailUrl: string;
		progress: number;
		rating?: number;
	};
}

const EnrollmentCard = ({ enrollment }: EnrollmentCardProps) => {
	const renderStars = (rating: number) => {
		return (
			<div className="flex items-center gap-0.5">
				{[...Array(5)].map((_, i) => (
					<Star
						key={i}
						size={14}
						className={`${
							i < Math.floor(rating)
								? "fill-yellow-400 text-yellow-400"
								: "text-slate-300 dark:text-slate-600"
						}`}
					/>
				))}
			</div>
		);
	};

	return (
		<div className="group cursor-pointer bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col h-full w-full">
			{/* Thumbnail */}
			<div className="relative aspect-video overflow-hidden">
				<img
					src={enrollment.thumbnailUrl}
					alt={enrollment.courseTitle}
					className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
				/>
			</div>

			{/* Content */}
			<div className="p-4 flex flex-col flex-grow">
				{/* Title - Max 2 lines */}
				<h3 className="font-lexend font-bold text-slate-900 dark:text-white leading-tight mb-1 line-clamp-2 min-h-[2.5rem]">
					{enrollment.courseTitle}
				</h3>

				{/* Instructor - 1 line */}
				<p className="text-sm text-slate-500 dark:text-slate-400 truncate mb-3">
					{enrollment.instructorName}
				</p>

				{/* Progress Bar */}
				<div className="mt-auto space-y-2">
					<div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
						<span>Progress</span>
						<span>{enrollment.progress}%</span>
					</div>
					<div className="h-1.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
						<div
							className="h-full bg-primary transition-all duration-1000 ease-out"
							style={{ width: `${enrollment.progress}%` }}
						/>
					</div>
				</div>

				{/* Rating Section */}
				<div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-700/50 flex items-center justify-between">
					<div className="flex flex-col gap-1">
						{renderStars(enrollment.rating || 0)}
						<span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
							{enrollment.rating ? "Your rating" : "Leave a rating"}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export default EnrollmentCard;
