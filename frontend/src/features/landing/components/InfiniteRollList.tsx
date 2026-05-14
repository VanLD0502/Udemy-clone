import React, { useState, useEffect, useRef, useCallback } from "react";
import api from "@/shared/lib/axios";
import type { Course } from "@/features/common/types";
import CourseCard from "./CourseCard";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Loader2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface InfiniteRollListProps {
	title: string;
	categoryId?: number;
	subCategoryId?: number;
	sortBy?: string;
	initialCourses?: Course[];
	// Server-driven section support
	unitIndex?: number;
	hasMoreCourses?: boolean;
}

const InfiniteRollList: React.FC<InfiniteRollListProps> = ({
	title,
	categoryId,
	subCategoryId,
	sortBy = "Newest",
	initialCourses,
	unitIndex,
	hasMoreCourses: initialHasMore,
}) => {
	const [courses, setCourses] = useState<Course[]>(initialCourses || []);
	const [isLoading, setIsLoading] = useState(false);
	const [hasMore, setHasMore] = useState(initialHasMore ?? true);
	const [currentIndex, setCurrentIndex] = useState(0);
	const containerRef = useRef<HTMLDivElement>(null);
	const displayCount = 4;
	const gap = 20;

	// Legacy mode: self-fetch using categoryId/sortBy (for Explore page etc.)
	const fetchItems = async () => {
		if (isLoading || initialCourses) return;

		setIsLoading(true);
		try {
			const params = new URLSearchParams();
			if (categoryId) params.append("CategoryId", categoryId.toString());
			if (subCategoryId)
				params.append("SubCategoryId", subCategoryId.toString());
			params.append("SortBy", sortBy);
			params.append("Limit", "12");

			const res = await api.get(
				`/courses/published?${params.toString()}`,
			);
			setCourses(res.data || []);
		} catch (error) {
			console.error("Failed to fetch carousel items", error);
		} finally {
			setTimeout(() => setIsLoading(false), 300);
		}
	};

	// Server-driven mode: load more courses for a specific unit
	const fetchMoreCourses = useCallback(async () => {
		if (isLoading || unitIndex === undefined || !hasMore) return;

		setIsLoading(true);
		try {
			const res = await api.get("/courses/landing/more", {
				params: {
					UnitIndex: unitIndex,
					Skip: courses.length,
					Take: 12,
				},
			});

			const data = res.data;
			if (data?.courses?.length > 0) {
				setCourses((prev) => [...prev, ...data.courses]);
			}
			setHasMore(data?.hasMore ?? false);
		} catch (error) {
			console.error("Failed to fetch more courses", error);
		} finally {
			setTimeout(() => setIsLoading(false), 300);
		}
	}, [isLoading, unitIndex, hasMore, courses.length]);

	useEffect(() => {
		if (initialCourses) {
			setCourses(initialCourses);
		} else {
			fetchItems();
		}
	}, [categoryId, subCategoryId, sortBy, initialCourses]);

	const totalPages = Math.ceil(courses.length / displayCount);

	const handleNext = async () => {
		const maxIndex = totalPages - 1;
		
		// 1. If we still have pages in the current list, just slide
		if (currentIndex < maxIndex) {
			setCurrentIndex((prev) => prev + 1);
			return;
		}

		// 2. If we are at the last page and have more on server, fetch then slide
		if (hasMore && !isLoading) {
			setIsLoading(true);
			try {
				const res = await api.get("/courses/landing/more", {
					params: {
						UnitIndex: unitIndex,
						Skip: courses.length,
						Take: 12,
					},
				});

				const data = res.data;
				if (data?.courses?.length > 0) {
					setCourses((prev) => [...prev, ...data.courses]);
					// Use a small timeout to ensure state (courses.length) is updated before sliding
					setTimeout(() => {
						setCurrentIndex((prev) => prev + 1);
					}, 50);
				}
				setHasMore(data?.hasMore ?? false);
			} catch (error) {
				console.error("Failed to fetch more courses", error);
			} finally {
				setTimeout(() => setIsLoading(false), 300);
			}
		}
	};

	const handlePrev = () => {
		setCurrentIndex((prev) => Math.max(0, prev - 1));
	};

	const canGoNext =
		(currentIndex + 1) * displayCount < courses.length || hasMore;
	const canGoPrev = currentIndex > 0;

	// Check if we are at the last page and no more courses
	const isLastPage =
		!isLoading &&
		courses.length > 0 &&
		currentIndex === totalPages - 1 &&
		!hasMore;

	return (
		<div
			className="space-y-6 relative group/carousel px-4 md:px-12"
			ref={containerRef}
		>
			<div className="flex items-center justify-between px-1">
				<h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
					<span className="size-2 bg-primary rounded-full" />
					{title}
				</h2>
			</div>

			<div className="relative">
				{/* Navigation Buttons */}
				<AnimatePresence>
					{canGoPrev && (
						<motion.div
							initial={{ opacity: 0, x: 10, y: "-50%" }}
							animate={{ opacity: 1, x: 0, y: "-50%" }}
							exit={{ opacity: 0, x: 10, y: "-50%" }}
							className="absolute top-1/2 left-0 -translate-x-1/2 z-30"
						>
							<button
								onClick={handlePrev}
								className="size-14 rounded-full flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl text-slate-900 dark:text-white hover:scale-110 hover:border-primary transition-all active:scale-95"
							>
								<ChevronLeft className="size-7" />
							</button>
						</motion.div>
					)}
				</AnimatePresence>

				<AnimatePresence>
					{canGoNext && (
						<motion.div
							initial={{ opacity: 0, x: -10, y: "-50%" }}
							animate={{ opacity: 1, x: 0, y: "-50%" }}
							exit={{ opacity: 0, x: -10, y: "-50%" }}
							className="absolute top-1/2 right-0 translate-x-1/2 z-30"
						>
							<button
								onClick={handleNext}
								className="size-14 rounded-full flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl text-slate-900 dark:text-white hover:scale-110 hover:border-primary transition-all active:scale-95"
							>
								{isLoading ? (
									<Loader2 className="size-7 animate-spin text-primary" />
								) : (
									<ChevronRight className="size-7" />
								)}
							</button>
						</motion.div>
					)}
				</AnimatePresence>

				<div className="overflow-hidden py-4">
					<motion.div
						animate={{
							x: `calc(-${currentIndex * 100}% - ${currentIndex * gap}px)`,
						}}
						transition={{
							type: "spring",
							stiffness: 200,
							damping: 25,
						}}
						className="flex"
						style={{ gap: `${gap}px` }}
					>
						{isLoading && courses.length === 0 ? (
							<div
								className="flex w-full"
								style={{ gap: `${gap}px` }}
							>
								{[...Array(4)].map((_, i) => (
									<div
										key={i}
										className="animate-pulse bg-slate-100 dark:bg-slate-800 rounded-2xl h-[320px] flex-shrink-0"
										style={{
											width: `calc((100% - ${3 * gap}px) / 4)`,
										}}
									/>
								))}
							</div>
						) : (
							courses.map((course, index) => (
								<div
									key={`${course.id}-${index}`}
									className="flex-shrink-0"
									style={{
										width: `calc((100% - ${3 * gap}px) / 4)`,
									}}
								>
									<CourseCard course={course} />
								</div>
							))
						)}

						{/* "End of list" special card */}
						{isLastPage && (
							<div
								className="flex-shrink-0"
								style={{
									width: `calc((100% - ${3 * gap}px) / 4)`,
								}}
							>
								<Link
									to="/courses"
									className="h-full flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl min-h-[320px] bg-slate-50/50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-800 transition-all group"
								>
									<div className="p-8 text-center space-y-4">
										<div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
											<ArrowRight size={24} />
										</div>
										<p className="text-sm font-bold text-slate-600 dark:text-slate-300 font-lexend">
											Bạn có muốn tìm hiểu sâu về chủ đề
											này?
										</p>
										<span className="inline-block text-xs font-bold text-primary uppercase tracking-widest">
											Khám phá ngay
										</span>
									</div>
								</Link>
							</div>
						)}
					</motion.div>
				</div>
			</div>
		</div>
	);
};

export default InfiniteRollList;
