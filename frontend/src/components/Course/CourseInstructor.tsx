import React from "react";
import type { Instructor } from "@/types";

const CourseInstructor = ({ instructor }: { instructor: Instructor }) => {
	const name = instructor?.fullName || "Anonymous Instructor";
	const title = "Professional Developer";
	const bio = instructor?.bio || "No biography provided yet.";
	const avatar =
		instructor?.avatarUrl ||
		"https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200";

	// Mock stats
	const rating = 4.7;
	const reviews = "124,502";
	const students = "892,301";
	const courses = 15;

	return (
		<div className="mb-12">
			<h2 className="text-2xl font-bold text-slate-900 mb-6">
				Instructor
			</h2>
			<div className="flex flex-col gap-4">
				<div className="flex flex-col gap-1">
					<h3 className="text-lg font-bold text-primary underline decoration-2 underline-offset-4 cursor-pointer">
						{name}
					</h3>
					<p className="text-slate-500 text-sm font-medium">
						{title}
					</p>
				</div>

				<div className="flex gap-6 items-start">
					<div className="w-28 h-28 rounded-full overflow-hidden shrink-0 border border-slate-100 shadow-sm">
						<img
							className="w-full h-full object-cover"
							alt={name}
							src={avatar}
						/>
					</div>

					<div className="flex flex-col gap-2.5">
						<div className="flex items-center gap-3 text-slate-700">
							<span className="material-symbols-outlined text-[20px]">
								star
							</span>
							<span className="text-sm font-bold">
								{rating} Instructor Rating
							</span>
						</div>
						<div className="flex items-center gap-3 text-slate-700">
							<span className="material-symbols-outlined text-[20px]">
								verified
							</span>
							<span className="text-sm font-bold">
								{reviews} Reviews
							</span>
						</div>
						<div className="flex items-center gap-3 text-slate-700">
							<span className="material-symbols-outlined text-[20px]">
								group
							</span>
							<span className="text-sm font-bold">
								{students} Students
							</span>
						</div>
						<div className="flex items-center gap-3 text-slate-700">
							<span className="material-symbols-outlined text-[20px]">
								play_circle
							</span>
							<span className="text-sm font-bold">
								{courses} Courses
							</span>
						</div>
					</div>
				</div>

				<div className="text-sm text-slate-600 leading-relaxed mt-2 line-clamp-4">
					{bio}
				</div>
			</div>
		</div>
	);
};

export default CourseInstructor;
