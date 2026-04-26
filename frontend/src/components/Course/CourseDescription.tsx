import { ChevronRight, User, AlertCircle, Globe, Star } from "lucide-react";
import type { Course } from "@/types";

const CourseDescription = ({ course }: { course: Course }) => {
	// Random stats if missing
	const avgRating = course.rating || 4.0 + Math.random() * 1.0;
	const reviewCount =
		course.reviewCount || Math.floor(Math.random() * 5000 + 100);
	const studentCount =
		course.students || Math.floor(Math.random() * 50000 + 500);

	const starColor = "#f3ca8c";
	const starStrokeColor = "#ffffff";

	const instructorName =
		course.instructor?.fullName || "Anonymous Instructor";
	const lastUpdated = course.updatedAt
		? new Date(course.updatedAt).toLocaleDateString()
		: "11/2023";

	// Hàm render ngôi sao thông minh
	const renderStars = (rating: number) => {
		return (
			<div className="flex items-center">
				{/* 1. Định nghĩa Gradient để tô màu theo % */}
				<svg width="0" height="0" className="absolute">
					<defs>
						<linearGradient id="star-gradient">
							<stop
								offset={`${(rating % 1) * 100}%`}
								stopColor={starColor}
							/>
							<stop
								offset={`${(rating % 1) * 100}%`}
								stopColor="transparent"
							/>
						</linearGradient>
					</defs>
				</svg>

				{[...Array(5)].map((_, index) => {
					const starNumber = index + 1;

					// Xác định cách tô màu
					let fillValue = "none";
					if (starNumber <= Math.floor(rating)) {
						fillValue = starColor; // Sao đầy
					} else if (starNumber === Math.ceil(rating)) {
						fillValue = "url(#star-gradient)"; // Sao tô một phần
					}

					return (
						<Star
							key={index}
							size={18}
							fill={fillValue}
							stroke={starStrokeColor}
							strokeWidth={1.5}
							className="drop-shadow-sm"
						/>
					);
				})}
			</div>
		);
	};

	return (
		<div className="bg-[#1c1d1f] text-white pb-12 md:pb-16 pt-3 font-sans">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-12">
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
							{course.category?.name || "React"}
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
								<a
									className="text-[#cec0fc] underline"
									href="#"
								>
									{instructorName}
								</a>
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
