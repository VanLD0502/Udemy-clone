import { Star } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";

interface Course {
	id: string | number;
	title: string;
	instructor: string;
	thumbnailUrl: string;
	rating: number;
	reviewCount: number;
	price: number;
	originalPrice?: number;
	isBestSeller?: boolean;
	slug: string;
}

interface CourseCardProps {
	course: Course;
}

const CourseCard = ({ course }: CourseCardProps) => {
	// 1. Fix: Sử dụng flex và items-center cho container của từng star

	const navigate = useNavigate();

	const handleCardClick = () => {
		// Chuyển hướng đến trang chi tiết theo slug
		navigate(`/course/${course.slug}`);
	};
	const renderStars = (rating: number) => {
		return [...Array(5)].map((_, index) => {
			const starIndex = index + 1;
			let fillPercent = 0;

			// Tính toán phần trăm cần tô màu cho mỗi ngôi sao
			if (rating >= starIndex) {
				fillPercent = 100; // Sao đầy
			} else if (rating > index && rating < starIndex) {
				fillPercent = (rating - index) * 100; // Sao một phần (ví dụ 4.8 thì sao thứ 5 tô 80%)
			}

			return (
				<div key={index} className="relative w-4 h-4">
					{/* Ngôi sao nền (màu xám rỗng) */}
					<svg
						viewBox="0 0 24 24"
						className="absolute top-0 left-0 w-full h-full text-slate-200 fill-current"
					>
						<path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
					</svg>

					{/* Ngôi sao lớp trên (màu vàng - được cắt theo tỉ lệ fillPercent) */}
					<svg
						viewBox="0 0 24 24"
						className="absolute top-0 left-0 w-full h-full text-yellow-400 fill-current overflow-hidden"
						style={{
							clipPath: `inset(0 ${100 - fillPercent}% 0 0)`,
						}}
					>
						<path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
					</svg>
				</div>
			);
		});
	};

	return (
		<div
			className="min-w-[280px] w-[280px] md:w-[320px] snap-center flex-shrink-0 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col"
			onClick={handleCardClick}
		>
			{/* Thumbnail Section - Giữ nguyên */}
			<div className="relative aspect-video overflow-hidden rounded-t-xl">
				<div
					className="w-full h-full bg-cover bg-center group-hover:scale-110 transition-transform duration-500"
					style={{ backgroundImage: `url('${course.thumbnailUrl}')` }}
					aria-label={course.title}
				/>
				{course.isBestSeller && (
					<span className="absolute top-3 left-3 bg-yellow-400 text-slate-900 text-xs font-bold px-2 py-1 rounded shadow-sm">
						Best Seller
					</span>
				)}
			</div>

			<div className="p-4 flex flex-col flex-grow">
				<h3 className="font-bold text-slate-900 dark:text-white text-lg leading-snug mb-1 group-hover:text-blue-600 transition-colors line-clamp-2">
					{course.title}
				</h3>
				<p className="text-slate-500 dark:text-slate-400 text-sm mb-2">
					{course.instructor}
				</p>

				{/* 2. Fix: Căn chỉnh container Rating */}
				<div className="flex items-center gap-1.5 mb-2 h-5">
					{" "}
					{/* Thêm h-5 để cố định chiều cao dòng này */}
					<span className="text-yellow-600 font-bold text-sm leading-none flex items-center">
						{course.rating.toFixed(1)}
					</span>
					<div className="flex text-yellow-500 items-center">
						{renderStars(course.rating)}
					</div>
					<span className="text-slate-400 text-xs leading-none flex items-center">
						({course.reviewCount.toLocaleString()})
					</span>
				</div>

				{/* Price Section - Giữ nguyên */}
				<div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
					<div className="flex items-center gap-2">
						<span className="text-xl font-bold text-slate-900 dark:text-white">
							${course.price}
						</span>
						{course.originalPrice && (
							<span className="text-sm text-slate-400 line-through">
								${course.originalPrice}
							</span>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default CourseCard;
