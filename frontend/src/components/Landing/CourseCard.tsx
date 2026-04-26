import { useNavigate } from "react-router-dom";
import { getMediaUrl } from "@/lib/mediaUtils";
import type { Course } from "@/types";

interface CourseCardProps {
	course: Course;
}

const CourseCard = ({ course }: CourseCardProps) => {
	const navigate = useNavigate();

	// Mapping backend data with default/values
	const title = course.title || "Untitled Course";
	const instructor =
		(course as any).instructor?.fullName ||
		(course as any).instructorName ||
		"Anonymous Instructor";
	const slug = course.slug || "";

	// Rating handling
	const rating = course.rating || 4.0 + Math.random() * 1.0;
	const reviewCount =
		course.reviewCount || Math.floor(Math.random() * 5000 + 100);

	// Pricing handling - Localized
	const priceFormatted = course.priceInfo?.formattedPrice || "";
	// Note: for original price in cards, we mock a higher price if priceInfo is present
	const originalPriceFormatted =
		course.priceInfo && course.priceInfo.currencyCode
			? new Intl.NumberFormat(
					course.priceInfo.currencyCode === "VND" ? "vi-VN" : "en-US",
					{
						style: "currency",
						currency: course.priceInfo.currencyCode,
						maximumFractionDigits: 0,
					},
				).format(course.priceInfo.amount * 1.5)
			: "";

	// Thumbnail handling
	const thumbnailUrl =
		course.thumbnailUrl ||
		(course.thumbnailKey
			? getMediaUrl("images", course.thumbnailKey)
			: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800");

	console.log(thumbnailUrl);
	const handleCardClick = () => {
		if (slug) {
			navigate(`/course/${slug}`);
		}
	};
	const renderStars = (rating: number) => {
		return [...Array(5)].map((_, index) => {
			const starIndex = index + 1;
			let fillPercent = 0;

			if (rating >= starIndex) {
				fillPercent = 100;
			} else if (rating > index && rating < starIndex) {
				fillPercent = (rating - index) * 100;
			}

			return (
				<div key={index} className="relative w-4 h-4">
					<svg
						viewBox="0 0 24 24"
						className="absolute top-0 left-0 w-full h-full text-slate-200 fill-current"
					>
						<path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
					</svg>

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
			className="w-full h-full bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col"
			onClick={handleCardClick}
		>
			<div className="relative aspect-video overflow-hidden rounded-t-xl">
				<div
					className="w-full h-full bg-cover bg-center group-hover:scale-110 transition-transform duration-500"
					style={{ backgroundImage: `url('${thumbnailUrl}')` }}
					aria-label={title}
				/>
				{course.isBestSeller && (
					<span className="absolute top-3 left-3 bg-yellow-400 text-slate-900 text-xs font-bold px-2 py-1 rounded shadow-sm">
						Best Seller
					</span>
				)}
			</div>

			<div className="p-4 flex flex-col flex-grow">
				<h3 className="font-bold text-slate-900 dark:text-white text-lg leading-snug mb-1 group-hover:text-blue-600 transition-colors line-clamp-2">
					{title}
				</h3>
				<p className="text-slate-500 dark:text-slate-400 text-sm mb-2">
					{instructor}
				</p>

				<div className="flex items-center gap-1.5 mb-2 h-5">
					<span className="text-yellow-600 font-bold text-sm leading-none flex items-center">
						{rating.toFixed(1)}
					</span>
					<div className="flex text-yellow-500 items-center">
						{renderStars(rating)}
					</div>
					<span className="text-slate-400 text-xs leading-none flex items-center">
						({reviewCount.toLocaleString()})
					</span>
				</div>

				<div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
					<div className="flex items-center gap-2">
						<span className="text-xl font-bold text-slate-900 dark:text-white">
							{priceFormatted}
						</span>
						{originalPriceFormatted && (
							<span className="text-sm text-slate-400 line-through">
								{originalPriceFormatted}
							</span>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default CourseCard;
