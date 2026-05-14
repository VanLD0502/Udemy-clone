import { ChevronRight, User, AlertCircle, Globe, Star } from "lucide-react";
import { Link } from "react-router-dom";
import type { Course } from "@/features/common/types";

const CourseDescription = ({ course }: { course: Course }) => {
	const avgRating = course.rating ?? 0;
	const reviewCount = course.reviewCount ?? 0;
	const studentCount = course.students ?? 0;

	const instructorName =
		course.instructor?.fullName || "Anonymous Instructor";
	const lastUpdated = course.updatedAt
		? new Date(course.updatedAt).toLocaleDateString("en-US", { month: '2-digit', year: 'numeric' })
		: "11/2023";

	// Hàm render ngôi sao đồng bộ với ReviewModal dùng Lucide
	const renderStars = (rating: number) => {
		return (
			<div className="flex items-center gap-[3px]">
				{Array.from({ length: 5 }).map((_, i) => {
					const starValue = i + 1;
					const isFull = starValue <= Math.floor(rating);
					const isHalf = !isFull && starValue <= Math.ceil(rating);

					return (
						<div key={i} className="relative">
							{isFull ? (
								<Star className="size-[16px] text-[#f3ca8c] fill-[#f3ca8c]" />
							) : isHalf ? (
								<div className="relative">
									<Star className="size-[16px] text-slate-500 fill-slate-500" />
									<div className="absolute inset-0 overflow-hidden w-1/2">
										<Star className="size-[16px] text-[#f3ca8c] fill-[#f3ca8c]" />
									</div>
								</div>
							) : (
								<Star className="size-[16px] text-slate-500 fill-slate-500" />
							)}
						</div>
					);
				})}
			</div>
		);
	};

	return (
		<div className="bg-[#1c1d1f] text-white pb-12 md:pb-16 pt-3 font-sans">
			<div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 flex flex-col lg:flex-row gap-12">
				<div className="lg:w-2/3 lg:pr-8">
					{/* Breadcrumbs */}
					<div className="flex flex-wrap items-center gap-2 text-sm font-medium text-[#cec0fc] mb-6">
						<a className="hover:underline" href="#">
							Development
						</a>
						<ChevronRight size={14} strokeWidth={3} />
						<a className="hover:underline" href="#">
							{course.category?.name || "Web Development"}
						</a>
						<ChevronRight size={14} strokeWidth={3} />
						<span className="text-white">
							{course.subCategory?.name || "React"}
						</span>
					</div>

					<h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-4">
						{course.title}
					</h1>

					<p className="text-lg text-slate-200 mb-6 max-w-3xl">
						{course.subtitle ||
							"Learn modern development from scratch. Build real-world apps with expert guidance."}
					</p>

					{/* Ratings Section */}
					<div className="flex flex-wrap items-center gap-4 mb-6">
						<div className="flex items-center gap-2">
							<span className="bg-[#eceb98] text-[#3d3c0a] text-xs font-bold px-2 py-1 rounded">
								Bestseller
							</span>
							<span className="text-[#f3ca8c] font-bold ml-1">
								{avgRating.toFixed(1)}
							</span>

							{/* Gọi hàm render sao */}
							{renderStars(avgRating)}
						</div>
						<a
							className="text-[#cec0fc] underline text-sm"
							href="#reviews"
						>
							({reviewCount.toLocaleString()} ratings)
						</a>
						<span className="text-white text-sm">
							{studentCount.toLocaleString()} students
						</span>
					</div>

					{/* Meta Info */}
					<div className="flex flex-wrap items-center gap-6 text-sm text-slate-200">
						<div className="flex items-center gap-2">
							<User size={18} />
							<span>
								Created by{" "}
								<Link
									className="text-[#cec0fc] underline hover:text-[#b39ff7] transition-colors"
									to={`/instructor/${course.instructorId}`}
								>
									{instructorName}
								</Link>
							</span>
						</div>
						<div className="flex items-center gap-2">
							<AlertCircle size={18} />
							<span>Last updated {lastUpdated}</span>
						</div>
						<div className="flex items-center gap-2">
							<Globe size={18} />
							<span>{course.language || "English"}</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default CourseDescription;
