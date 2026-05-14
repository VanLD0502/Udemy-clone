import Banner from "@/features/landing/components/Banner";
import CategoryList from "@/features/landing/components/CategoryList";
import InfiniteRollList from "@/features/landing/components/InfiniteRollList";
import LandingFooter from "@/features/landing/components/LandingFooter";
import Header from "@/shared/components/layouts/Header";
import api from "@/shared/lib/axios";
import { useEffect, useState, useRef, useCallback } from "react";
import type { Course } from "@/features/common/types";
import { Loader2 } from "lucide-react";

interface LandingSection {
	unitIndex: number;
	title: string;
	courses: Course[];
	hasMoreCourses: boolean;
}

interface LandingData {
	sections: LandingSection[];
	activeBanner?: {
		title: string;
		subtitle: string;
		imageKey: string;
		linkUrl?: string;
		couponCode?: string;
	};
	hasMoreSections: boolean;
	totalSections: number;
}

const LandingPage = () => {
	const [categories, setCategories] = useState<
		{ id: number; name: string; subCategories: any[] }[]
	>([]);
	const [landingData, setLandingData] = useState<LandingData | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isFetchingMore, setIsFetchingMore] = useState(false);
	
	const observerTarget = useRef<HTMLDivElement>(null);

	const fetchInitialData = async () => {
		setIsLoading(true);
		try {
			// 1. Fetch categories
			const catRes = await api.get("/categories/full-categories");
			setCategories(catRes.data || []);

			// 2. Fetch landing sections (first 3)
			const landingRes = await api.get("/courses/landing", {
				params: { Offset: 0, Limit: 3 },
			});

			if (landingRes.data) {
				setLandingData(landingRes.data);
			}
		} catch (error) {
			console.error("Failed to fetch landing data", error);
		} finally {
			setIsLoading(false);
		}
	};

	const fetchMoreSections = useCallback(async () => {
		if (isFetchingMore || !landingData || !landingData.hasMoreSections) return;

		setIsFetchingMore(true);
		try {
			const currentOffset = landingData.sections.length;
			const res = await api.get("/courses/landing", {
				params: { Offset: currentOffset, Limit: 2 },
			});

			if (res.data) {
				setLandingData((prev) => {
					if (!prev) return res.data;
					return {
						...res.data,
						sections: [...prev.sections, ...res.data.sections],
						// Keep the banner from the first load
						activeBanner: prev.activeBanner 
					};
				});
			}
		} catch (error) {
			console.error("Failed to fetch more sections", error);
		} finally {
			setIsFetchingMore(false);
		}
	}, [isFetchingMore, landingData]);

	useEffect(() => {
		fetchInitialData();
	}, []);

	// Setup Intersection Observer for infinite sections
	useEffect(() => {
		const target = observerTarget.current;
		if (!target || !landingData?.hasMoreSections) return;

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting) {
					fetchMoreSections();
				}
			},
			{ threshold: 0.1 }
		);

		observer.observe(target);
		return () => observer.disconnect();
	}, [landingData?.hasMoreSections, fetchMoreSections]);

	return (
		<div className="px-0 bg-slate-50 dark:bg-slate-950 min-h-screen">
			<Header />

			<div className="grow">
				<CategoryList categories={categories} />
				<Banner activeBanner={landingData?.activeBanner} />
			</div>

			<div className="max-w-[1600px] mx-auto py-20 space-y-24">
				{isLoading || !landingData ? (
					// Skeleton loading for landing sections
					<div className="space-y-24">
						{[1, 2, 3].map((i) => (
							<div
								key={i}
								className="animate-pulse space-y-8 px-4 md:px-12"
							>
								<div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
								<div className="flex gap-5">
									{[1, 2, 3, 4].map((j) => (
										<div
											key={j}
											className="h-[320px] bg-slate-100 dark:bg-slate-800 rounded-2xl flex-1"
										/>
									))}
								</div>
							</div>
						))}
					</div>
				) : (
					<>
						{landingData.sections.map((section) => (
							<InfiniteRollList
								key={section.unitIndex}
								title={section.title}
								initialCourses={section.courses}
								unitIndex={section.unitIndex}
								hasMoreCourses={section.hasMoreCourses}
							/>
						))}
						
						{/* Target element for Infinite Scroll Observer */}
						<div ref={observerTarget} className="h-10 flex items-center justify-center">
							{isFetchingMore && (
								<div className="flex items-center gap-2 text-slate-500">
									<Loader2 className="animate-spin" size={20} />
									<span className="text-sm font-medium">Đang tải thêm các mục...</span>
								</div>
							)}
						</div>
					</>
				)}
			</div>

			<LandingFooter />
		</div>
	);
};

export default LandingPage;
