import React, { useState } from "react";
import type { Course } from "@/features/common/types";
import CourseCard from "@/features/landing/components/CourseCard";

interface CourseGridWithLoadMoreProps {
	courses: Course[];
	title?: string;
	initialCount?: number;
	incrementCount?: number;
	emptyMessage?: string;
}

const CourseGridWithLoadMore = ({
	courses,
	title,
	initialCount = 6,
}: CourseGridWithLoadMoreProps) => {
	const [showFull, setShowFull] = useState(false);

	if (!courses || courses.length === 0) {
		return null;
	}

	const visibleCourses = showFull ? courses : courses.slice(0, initialCount);
	const hasMore = courses.length > initialCount;

	return (
		<div className="mt-12 space-y-8">
			{title && (
				<div className="flex items-center gap-4">
					<h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight font-lexend">
						{title}
					</h3>
					<div className="h-px flex-1 bg-slate-100 dark:bg-slate-800"></div>
				</div>
			)}

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{visibleCourses.map((course) => (
					<CourseCard key={course.id} course={course} />
				))}
			</div>

			{hasMore && (
				<div className="mt-10 flex justify-center">
					<button
						onClick={() => setShowFull(!showFull)}
						className="w-full py-3 px-6 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 group"
					>
						{showFull ? (
							<>
								Show Less
								<span className="material-symbols-outlined transition-transform group-hover:-translate-y-0.5 rotate-180">
									expand_more
								</span>
							</>
						) : (
							<>
								Show All ({courses.length})
								<span className="material-symbols-outlined transition-transform group-hover:translate-y-0.5">
									expand_more
								</span>
							</>
						)}
					</button>
				</div>
			)}
		</div>
	);
};

export default CourseGridWithLoadMore;
