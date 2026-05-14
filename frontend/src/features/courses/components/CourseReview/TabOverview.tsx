import React, { useMemo } from "react";
import type { Course } from "@/features/common/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";

type TabOverviewProps = {
	course: Course;
};

const TabOverview: React.FC<TabOverviewProps> = ({ course }) => {
	// Helper to parse mashed strings or JSON into list
	const parseList = (raw: string | undefined) => {
		if (!raw) return [];
		let items: string[] = [];
		if (raw.trim().startsWith("[") && raw.trim().endsWith("]")) {
			try {
				const parsed = JSON.parse(raw);
				items = Array.isArray(parsed) ? parsed : [raw];
			} catch {
				items = [raw];
			}
		} else {
			items = [raw];
		}

		const processed: string[] = [];
		items.forEach((item) => {
			if (typeof item === "string") {
				const parts = item.split(/(?<=[a-z])\s+(?=[A-Z])/);
				parts.forEach((p) => {
					const trimmed = p.trim();
					if (trimmed) processed.push(trimmed);
				});
			}
		});
		return processed;
	};

	const learningOutcomes = useMemo(
		() => parseList(course.whatYouWillLearn),
		[course.whatYouWillLearn],
	);
	const requirements = useMemo(
		() => parseList(course.requirements),
		[course.requirements],
	);
	const instructorName =
		course.instructorName || course.instructor?.fullName || "Instructor";

	return (
		<div className="flex flex-col gap-10">
			{/* Main Content Area */}
			<div className="space-y-10">
				{/* About Section */}
				<section>
					<h2 className="text-slate-900 dark:text-slate-100 text-2xl font-bold mb-4">
						About this course
					</h2>
					<div
						className="text-slate-600 dark:text-slate-400 leading-relaxed text-base prose prose-slate dark:prose-invert max-w-none"
						dangerouslySetInnerHTML={{
							__html: course.description || "",
						}}
					/>
				</section>

				{/* What You'll Learn - Box Style from code.html */}
				<section className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
					<h3 className="text-slate-900 dark:text-slate-100 text-lg font-bold mb-4">
						What you'll learn
					</h3>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-6">
						{learningOutcomes.map((outcome, idx) => (
							<div key={idx} className="flex items-start gap-3">
								<span className="material-symbols-outlined text-primary text-xl">
									check_circle
								</span>
								<p className="text-slate-600 dark:text-slate-400 text-sm">
									{outcome}
								</p>
							</div>
						))}
						{learningOutcomes.length === 0 && (
							<p className="text-slate-500 text-sm italic">
								No specific outcomes listed.
							</p>
						)}
					</div>
				</section>

				{/* Requirements - List Style from code.html */}
				<section>
					<h3 className="text-slate-900 dark:text-slate-100 text-xl font-bold mb-4">
						Requirements
					</h3>
					<ul className="list-disc pl-5 space-y-2 text-slate-600 dark:text-slate-400 text-sm">
						{requirements.map((req, idx) => (
							<li key={idx}>{req}</li>
						))}
						{requirements.length === 0 && (
							<li>No specific requirements.</li>
						)}
					</ul>
				</section>

				{/* Instructor Info - Moved to a separate row at the bottom */}
				<section className="pt-10 border-t border-slate-200 dark:border-slate-800">
					<div className="p-8 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
						<h3 className="text-slate-900 dark:text-slate-100 text-xl font-bold mb-8 text-center sm:text-left">
							Instructor
						</h3>
						<div className="flex flex-col sm:flex-row items-center sm:items-start gap-8">
							{/* Avatar */}
							<Avatar className="h-24 w-24 border-4 border-slate-50 dark:border-slate-800 shrink-0 ring-2 ring-primary/20 shadow-md">
								<AvatarImage
									src={course.instructor?.avatarUrl}
								/>
								<AvatarFallback className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-2xl font-bold">
									{instructorName.charAt(0)}
								</AvatarFallback>
							</Avatar>

							{/* Details */}
							<div className="flex-1 text-center sm:text-left">
								<h4 className="text-slate-900 dark:text-slate-100 text-xl font-bold mb-1">
									{instructorName}
								</h4>
								<p className="text-primary text-sm font-bold mb-6 tracking-wide uppercase">
									{course.instructor?.headLine ||
										"Professional Educator"}
								</p>

								{/* Stats Bar */}
								<div className="flex items-center justify-center sm:justify-start gap-6 mb-6">
									<div className="flex flex-col items-center sm:items-start">
										<span className="text-slate-900 dark:text-slate-100 font-bold">
											{course.rating
												? course.rating.toFixed(2)
												: "4.80"}
										</span>
										<span className="text-slate-500 text-[10px] font-bold uppercase tracking-tighter">
											Rating
										</span>
									</div>
									<div className="w-px h-8 bg-slate-200 dark:bg-slate-800"></div>
									<div className="flex flex-col items-center sm:items-start">
										<span className="text-slate-900 dark:text-slate-100 font-bold">
											{course.students?.toLocaleString() ||
												"10k+"}
										</span>
										<span className="text-slate-500 text-[10px] font-bold uppercase tracking-tighter">
											Students
										</span>
									</div>
									<div className="w-px h-8 bg-slate-200 dark:bg-slate-800"></div>
									<div className="flex flex-col items-center sm:items-start">
										<span className="text-slate-900 dark:text-slate-100 font-bold">
											14
										</span>
										<span className="text-slate-500 text-[10px] font-bold uppercase tracking-tighter">
											Courses
										</span>
									</div>
								</div>

								<p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6 max-w-3xl whitespace-pre-line">
									{course.instructor?.bio ||
										"Expert instructor with a passion for teaching and helping students master modern skills."}
								</p>

								<button className="px-6 py-2 rounded-lg border-2 border-primary text-primary font-bold text-sm hover:bg-primary/5 transition-all">
									View Full Profile
								</button>
							</div>
						</div>
					</div>
				</section>
			</div>
		</div>
	);
};

export default TabOverview;
