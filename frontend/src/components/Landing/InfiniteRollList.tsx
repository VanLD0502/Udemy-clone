import React, { useState, useEffect, useRef } from "react";
import api from "@/lib/axios";
import type { Course } from "@/types";
import CourseCard from "./CourseCard";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

interface InfiniteRollListProps {
	title: string;
	categoryId?: number;
	subCategoryId?: number;
	sortBy?: string;
}

const InfiniteRollList: React.FC<InfiniteRollListProps> = ({ title, categoryId, subCategoryId, sortBy = "Newest" }) => {
	const [courses, setCourses] = useState<Course[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [loadCount, setLoadCount] = useState(0); 
    const [hasMore, setHasMore] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [metrics, setMetrics] = useState({ itemWidth: 0, gap: 32, visibleItems: 4 });
    const containerRef = useRef<HTMLDivElement>(null);
    const displayCount = 4;

    const updateMetrics = () => {
        if (containerRef.current) {
            const containerWidth = containerRef.current.offsetWidth;
            const gap = 32;
            const visibleItems = 4;
            const itemWidth = (containerWidth - (visibleItems - 1) * gap) / visibleItems;
            setMetrics({ itemWidth, gap, visibleItems });
        }
    };

    useEffect(() => {
        updateMetrics();
        window.addEventListener("resize", updateMetrics);
        return () => window.removeEventListener("resize", updateMetrics);
    }, []);

    const fetchItems = async () => {
        if (isLoading || loadCount >= 5 || !hasMore) return;

        setIsLoading(true);
        try {
            const limit = loadCount === 0 ? 8 : 4;
            const offset = loadCount === 0 ? 0 : 8 + (loadCount - 1) * 4;

            const params = new URLSearchParams();
            if (categoryId) params.append("CategoryId", categoryId.toString());
            if (subCategoryId) params.append("SubCategoryId", subCategoryId.toString());
            params.append("SortBy", sortBy);
            params.append("Offset", offset.toString());
            params.append("Limit", limit.toString());

            const res = await api.get(`/courses/published?${params.toString()}`);
            const newItems = res.data || [];

            if (newItems.length < limit) setHasMore(false);

            setCourses(prev => {
                if (loadCount === 0) return newItems;
                const existingIds = new Set(prev.map(p => p.id));
                const uniqueNew = newItems.filter((n: Course) => !existingIds.has(n.id));
                return [...prev, ...uniqueNew];
            });
            setLoadCount(prev => prev + 1);
        } catch (error) {
            console.error("Failed to fetch carousel items", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        setCourses([]);
        setLoadCount(0);
        setHasMore(true);
        setCurrentIndex(0);
        fetchItems();
    }, [categoryId, subCategoryId, sortBy]);

    const handleNext = async () => {
        if (currentIndex + displayCount < courses.length) {
            setCurrentIndex(prev => prev + 1);
        } else if (hasMore && loadCount < 5) {
            await fetchItems();
            setCurrentIndex(prev => prev + 1);
        }
    };

    const handlePrev = () => {
        setCurrentIndex(prev => Math.max(0, prev - 1));
    };

    const canGoNext = currentIndex + displayCount < courses.length || (hasMore && loadCount < 5);
    const canGoPrev = currentIndex > 0;

	return (
		<div className="space-y-6 relative group/carousel" ref={containerRef}>
			<div className="flex items-center justify-between px-1">
				<h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                    <span className="size-2 bg-primary rounded-full" />
					{title}
				</h2>
			</div>

			<div className="relative overflow-hidden">
                <div className="absolute top-1/2 -left-5 -translate-y-1/2 z-20 opacity-0 group-hover/carousel:opacity-100 transition-opacity duration-300">
                    <button
                        onClick={handlePrev}
                        disabled={!canGoPrev}
                        className={`size-12 rounded-full flex items-center justify-center border-2 shadow-xl backdrop-blur-md transition-all duration-300 ${
                            canGoPrev 
                                ? "bg-white/90 dark:bg-slate-900/90 border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white hover:scale-110 hover:border-primary active:scale-95" 
                                : "hidden"
                        }`}
                    >
                        <ChevronLeft className="size-6" />
                    </button>
                </div>

                <div className="absolute top-1/2 -right-5 -translate-y-1/2 z-20 opacity-0 group-hover/carousel:opacity-100 transition-opacity duration-300">
                    <button
                        onClick={handleNext}
                        disabled={!canGoNext || isLoading}
                        className={`size-12 rounded-full flex items-center justify-center border-2 shadow-xl backdrop-blur-md transition-all duration-300 ${
                            canGoNext 
                                ? "bg-white/90 dark:bg-slate-900/90 border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white hover:scale-110 hover:border-primary active:scale-95" 
                                : "hidden"
                        }`}
                    >
                        {isLoading ? <Loader2 className="size-6 animate-spin text-primary" /> : <ChevronRight className="size-6" />}
                    </button>
                </div>

                <div className="overflow-hidden">
                    <motion.div 
                        animate={{ x: -currentIndex * (metrics.itemWidth + metrics.gap) }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="flex"
                        style={{ gap: `${metrics.gap}px` }}
                    >
                        {courses.map((course, index) => (
                            <div
                                key={`${course.id}-${index}`}
                                className="flex-shrink-0"
                                style={{ width: `${metrics.itemWidth}px` }}
                            >
                                <CourseCard course={course} />
                            </div>
                        ))}
                        
                        {loadCount >= 5 && !hasMore && courses.length > 0 && (
                            <div 
                                className="flex-shrink-0"
                                style={{ width: `${metrics.itemWidth}px` }}
                            >
                                <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl min-h-[300px]">
                                    <div className="text-center p-4">
                                        <p className="text-[10px] font-black text-slate-400 uppercase">You're all caught up!</p>
                                        <button 
                                            className="mt-2 text-xs text-primary font-black hover:underline"
                                        >
                                            Explore More
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </div>
			</div>
		</div>
	);
};

export default InfiniteRollList;
