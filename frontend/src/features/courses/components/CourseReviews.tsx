import React, { useEffect, useState } from "react";
import api from "@/shared/lib/axios";
import ReviewModal from "./ReviewModal";
import { Star } from "lucide-react";

interface Review {
	id: number;
	studentName: string;
	studentAvatarUrl?: string;
	rating: number;
	comment: string;
	createdAt: string;
}

interface CourseReviewsProps {
	courseId: number;
	rating: number;
	numReviews: number;
}

const CourseReviews: React.FC<CourseReviewsProps> = ({
	courseId,
	rating,
	numReviews,
}) => {
	const [reviews, setReviews] = useState<Review[]>([]);
	const [loading, setLoading] = useState(true);
	const [isModalOpen, setIsModalOpen] = useState(false);

	useEffect(() => {
		const fetchTopReviews = async () => {
			try {
				const res = await api.get(`/courses/${courseId}/reviews`, {
					params: { pageSize: 4 },
				});
				setReviews(res.data.reviews || []);
			} catch (error) {
				console.error("Failed to fetch top reviews", error);
			} finally {
				setLoading(false);
			}
		};
		fetchTopReviews();
	}, [courseId]);

	const getInitials = (name: string) => {
		if (!name) return "??";
		return name
			.split(" ")
			.map((n) => n[0])
			.join("")
			.toUpperCase()
			.substring(0, 2);
	};

	const renderStars = (rating: number) => {
		return (
			<div className="flex gap-[3px]">
				{Array.from({ length: 5 }).map((_, i) => {
					const starValue = i + 1;
					const isFull = starValue <= Math.floor(rating);
					const isHalf = !isFull && starValue <= Math.ceil(rating);

					return (
						<div key={i} className="relative">
							{isFull ? (
								<Star className="size-[14px] text-yellow-500 fill-yellow-500" />
							) : isHalf ? (
								<div className="relative">
									<Star className="size-[14px] text-slate-200 fill-slate-200" />
									<div className="absolute inset-0 overflow-hidden w-1/2">
										<Star className="size-[14px] text-yellow-500 fill-yellow-500" />
									</div>
								</div>
							) : (
								<Star className="size-[14px] text-slate-200 fill-slate-200" />
							)}
						</div>
					);
				})}
			</div>
		);
	};

	if (loading)
		return (
			<div className="h-40 flex items-center justify-center text-slate-500">
				Loading reviews...
			</div>
		);

	return (
		<div className="mb-12" id="reviews">
			<h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
				<Star className="size-6 text-yellow-500 fill-yellow-500" />
				{rating.toFixed(1)} course rating •{" "}
				{numReviews.toLocaleString()} reviews
			</h2>
			<div className="grid md:grid-cols-2 gap-8">
				{reviews?.map((review) => (
					<div
						key={review.id}
						className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm"
					>
						<div className="flex items-center gap-4 mb-4">
							{review.studentAvatarUrl ? (
								<img
									src={review.studentAvatarUrl}
									className="size-10 rounded-full object-cover"
									alt={review.studentName}
								/>
							) : (
								<div className="size-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
									{getInitials(review.studentName)}
								</div>
							)}
							<div>
								<h4 className="font-bold text-slate-900 text-sm">
									{review.studentName}
								</h4>
								<div className="flex gap-1 text-yellow-500">
									{renderStars(review.rating)}
								</div>
							</div>
							<span className="ml-auto text-xs text-slate-400">
								{new Date(
									review.createdAt,
								).toLocaleDateString()}
							</span>
						</div>
						<p className="text-sm text-slate-700 leading-relaxed line-clamp-3">
							{review.comment}
						</p>
					</div>
				))}
			</div>

			<button
				onClick={() => setIsModalOpen(true)}
				className="mt-8 border border-slate-900 text-slate-900 font-bold py-2 px-4 rounded hover:bg-slate-100 transition-colors text-sm"
			>
				Show all reviews
			</button>

			<ReviewModal
				courseId={courseId}
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
			/>
		</div>
	);
};

export default CourseReviews;
