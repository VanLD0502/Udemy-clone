import React from "react";
import { ChevronRight, User, AlertCircle, Globe, Star } from "lucide-react";

const CourseDescription = () => {
	const avgRating = 3.7; // Điểm trung bình bạn muốn test
	const starColor = "#f3ca8c";
	const starStrokeColor = "#ffffff";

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
		<div className="bg-[#1c1d1f] text-white py-12 md:py-16 font-sans">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-12">
				<div className="lg:w-2/3 lg:pr-8">
					{/* Breadcrumbs */}
					<div className="flex flex-wrap items-center gap-2 text-sm font-medium text-[#cec0fc] mb-6">
						<a className="hover:underline" href="#">
							Development
						</a>
						<ChevronRight size={14} strokeWidth={3} />
						<a className="hover:underline" href="#">
							Web Development
						</a>
						<ChevronRight size={14} strokeWidth={3} />
						<span className="text-white">React</span>
					</div>

					<h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-4">
						Mastering React 18: The Complete Guide
					</h1>

					<p className="text-lg text-slate-200 mb-6 max-w-3xl">
						Learn modern React from scratch. Build real-world apps,
						master Redux...
					</p>

					{/* Ratings Section */}
					<div className="flex flex-wrap items-center gap-4 mb-6">
						<div className="flex items-center gap-2">
							<span className="bg-[#eceb98] text-[#3d3c0a] text-xs font-bold px-2 py-1 rounded">
								Bestseller
							</span>
							<span className="text-[#f3ca8c] font-bold ml-1">
								{avgRating}
							</span>

							{/* Gọi hàm render sao */}
							{renderStars(avgRating)}
						</div>
						<a
							className="text-[#cec0fc] underline text-sm"
							href="#reviews"
						>
							(15,402 ratings)
						</a>
						<span className="text-white text-sm">
							78,210 students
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
									John Doe
								</a>
							</span>
						</div>
						<div className="flex items-center gap-2">
							<AlertCircle size={18} />
							<span>Last updated 11/2023</span>
						</div>
						<div className="flex items-center gap-2">
							<Globe size={18} />
							<span>English</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default CourseDescription;
