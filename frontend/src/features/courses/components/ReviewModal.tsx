import React, { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import api from "@/shared/lib/axios";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/shared/components/ui/dialog";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { Button } from "@/shared/components/ui/button";

import { Star, StarHalf, Check } from "lucide-react";

interface ReviewModalProps {
	courseId: number;
	isOpen: boolean;
	onClose: () => void;
}

const ReviewModal: React.FC<ReviewModalProps> = ({
	courseId,
	isOpen,
	onClose,
}) => {
	const [selectedRating, setSelectedRating] = useState<number | null>(null);

	const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } =
		useInfiniteQuery({
			queryKey: ["courseReviews", courseId, selectedRating],
			queryFn: async ({ pageParam = null }) => {
				const res = await api.get(`/courses/${courseId}/reviews`, {
					params: {
						cursor: pageParam,
						pageSize: 8,
						rating: selectedRating,
					},
				});
				return res.data;
			},
			initialPageParam: null as string | null,
			getNextPageParam: (lastPage) => lastPage.nextCursor,
			enabled: isOpen,
			placeholderData: (previousData) => previousData, // Giữ lại dữ liệu cũ để tránh nháy số (0) khi đổi filter
		});

	const getInitials = (name: string) => {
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
								<Star className="size-[16px] text-yellow-500 fill-yellow-500" />
							) : isHalf ? (
								<div className="relative">
									<Star className="size-[16px] text-slate-200 fill-slate-200" />
									<div className="absolute inset-0 overflow-hidden w-1/2">
										<Star className="size-[16px] text-yellow-500 fill-yellow-500" />
									</div>
								</div>
							) : (
								<Star className="size-[16px] text-slate-200 fill-slate-200" />
							)}
						</div>
					);
				})}
			</div>
		);
	};

	const ratingCounts = data?.pages[0]?.ratingCounts || {};
	const totalCount = data?.pages[0]?.totalCount || 0;

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0 overflow-hidden border-none shadow-2xl">
				<DialogHeader className="p-6 border-b bg-white z-10">
					<DialogTitle className="text-2xl font-bold flex items-center gap-3">
						<Star className="size-6 text-yellow-500 fill-yellow-500" />
						Course Reviews
					</DialogTitle>
				</DialogHeader>

				<div className="flex flex-1 overflow-hidden">
					{/* Left Side: Filter */}
					<div className="w-60 border-r bg-slate-50/50 flex flex-col">
						<ScrollArea className="flex-1 p-4">
							<div className="space-y-2">
								{[5, 4, 3, 2, 1].map((star) => (
									<div
										key={star}
										className={`flex items-center space-x-3 cursor-pointer group p-2 rounded-lg transition-colors ${
											selectedRating === star 
												? "bg-blue-50" 
												: "hover:bg-slate-50"
										}`}
										onClick={() =>
											setSelectedRating(
												selectedRating === star
													? null
													: star,
											)
										}
									>
										<div
											className={`size-4 border-2 rounded-full transition-all duration-200 shrink-0 ${
												selectedRating === star 
													? "bg-blue-500 border-blue-500 shadow-sm" 
													: "border-slate-300 bg-white"
											}`}
										>
										</div>
										<div className="flex items-center gap-2 flex-1 min-w-0">
											<div className="shrink-0">
												{renderStars(star)}
											</div>
											<span className={`text-xs font-medium transition-colors truncate ${
												selectedRating === star ? "text-blue-700" : "text-slate-500"
											}`}>
												({ratingCounts[star] || 0})
											</span>
										</div>
									</div>
								))}
								{selectedRating && (
									<Button
										variant="ghost"
										size="sm"
										className="mt-4 text-xs h-8 w-full border border-dashed border-slate-300 hover:bg-white hover:border-slate-900 transition-all"
										onClick={() => setSelectedRating(null)}
									>
										Clear filter
									</Button>
								)}
							</div>
						</ScrollArea>
					</div>

					{/* Right Side: Reviews List */}
					<div className="flex-1 flex flex-col bg-white overflow-hidden">
						<ScrollArea className="h-full">
							<div className="px-8 py-6 space-y-8">
								{status === "pending" ? (
									<div className="space-y-6">
										{[1, 2, 3].map((i) => (
											<div
												key={i}
												className="h-32 bg-slate-100 animate-pulse rounded-xl"
											/>
										))}
									</div>
								) : (
									<div className="space-y-8">
									{data?.pages.map((page, i) => (
										<React.Fragment key={i}>
											{page.reviews.map((review: any) => (
												<div
													key={review.id}
													className="pb-6 border-b border-slate-100 last:border-0"
												>
													<div className="flex items-start gap-4 mb-3">
														{review.studentAvatarUrl ? (
															<img
																src={
																	review.studentAvatarUrl
																}
																className="size-10 rounded-full object-cover"
																alt={
																	review.studentName
																}
															/>
														) : (
															<div className="size-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-sm">
																{getInitials(
																	review.studentName,
																)}
															</div>
														)}
														<div className="flex-1">
															<h4 className="font-bold text-slate-900 text-sm mb-0.5">
																{
																	review.studentName
																}
															</h4>
															<div className="flex items-center gap-2">
																{renderStars(
																	review.rating,
																)}
																<span className="text-[11px] text-slate-400 font-medium">
																	{new Date(
																		review.createdAt,
																	).toLocaleDateString()}
																</span>
															</div>
														</div>
													</div>
													<p className="text-sm text-slate-700 leading-relaxed pl-14">
														{review.comment}
													</p>
												</div>
											))}
										</React.Fragment>
									))}

									{hasNextPage && (
										<div className="pt-4 flex justify-center">
											<Button
												variant="outline"
												onClick={() => fetchNextPage()}
												disabled={isFetchingNextPage}
												className="w-full max-w-xs"
											>
												{isFetchingNextPage
													? "Loading more..."
													: "Show more reviews"}
											</Button>
										</div>
									)}
								</div>
							)}
						</div>
					</ScrollArea>
				</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default ReviewModal;
