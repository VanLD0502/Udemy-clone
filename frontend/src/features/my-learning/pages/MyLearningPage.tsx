import React, { useState, useEffect, useRef } from "react";
import Header from "@/shared/components/layouts/Header";
import MyLearningTabs, {
	type MyLearningTab,
} from "../components/MyLearningTabs";
import EnrollmentCard from "../components/EnrollmentCard";
import OrderHistoryList from "../components/OrderHistoryList";
import CertificateCard from "../components/CertificateCard";
import { motion, AnimatePresence } from "framer-motion";
import { useInfiniteQuery } from "@tanstack/react-query";
import { myLearningService } from "../service";
import { getMediaUrl } from "@/shared/lib/mediaUtils";
import { Input } from "@/shared/components/ui/input";
import { Search, Loader2 } from "lucide-react";

const MyLearningPage = () => {
	const [activeTab, setActiveTab] = useState<MyLearningTab>("courses");
	const [searchTerm, setSearchTerm] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");
	const loadMoreRef = useRef<HTMLDivElement>(null);

	// Debounce search term
	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(searchTerm);
		}, 500);
		return () => clearTimeout(timer);
	}, [searchTerm]);

	const {
		data,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isLoading,
	} = useInfiniteQuery({
		queryKey: ["my-enrollments", debouncedSearch],
		queryFn: ({ pageParam = 1 }) =>
			myLearningService.getMyEnrollments(debouncedSearch, pageParam),
		initialPageParam: 1,
		getNextPageParam: (lastPage, allPages) => {
			return lastPage.length === 12 ? allPages.length + 1 : undefined;
		},
	});

	// Infinite Scroll Observer
	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
					fetchNextPage();
				}
			},
			{ threshold: 0.1 }
		);

		if (loadMoreRef.current) {
			observer.observe(loadMoreRef.current);
		}

		return () => observer.disconnect();
	}, [hasNextPage, isFetchingNextPage, fetchNextPage]);

	// --- Mock Data ---
	const mockEnrollments = [
		{
			id: 1,
			courseTitle: "Advanced React 19 Patterns & Performance",
			instructorName: "Alex Rivera",
			thumbnailUrl:
				"https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800",
			progress: 65,
			rating: 5,
		},
		{
			id: 2,
			courseTitle: "Modern UI Design with Tailwind CSS v4",
			instructorName: "Sarah Chen",
			thumbnailUrl:
				"https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?w=800",
			progress: 30,
		},
		{
			id: 3,
			courseTitle: "Full-Stack System Architecture Masterclass",
			instructorName: "Marcus Thorne",
			thumbnailUrl:
				"https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800",
			progress: 100,
			rating: 4,
		},
	];

	// Hybrid Logic: Prioritize real data, fallback to mock if empty
	const allEnrollments = data?.pages.flat() || [];
	const hasRealData = allEnrollments.length > 0 || debouncedSearch !== "";

	const displayEnrollments = hasRealData
		? allEnrollments.map((e) => ({
				...e,
				thumbnailUrl: getMediaUrl("images", e.thumbnailUrl),
				progress: e.progress ?? Math.floor(Math.random() * 100),
		  }))
		: mockEnrollments;

	const mockCertificates = [
		{
			id: 1,
			courseTitle: "UI Fundamentals & Visual Hierarchy",
			instructorName: "Sarah Chen",
			thumbnailUrl:
				"https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?w=800",
			issuedAt: "Sep 15, 2024",
			pdfUrl: "#",
		},
	];

	const renderContent = () => {
		if (isLoading) {
			return (
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
					{[...Array(8)].map((_, i) => (
						<div
							key={i}
							className="h-64 bg-slate-200 dark:bg-slate-800 rounded-xl"
						/>
					))}
				</div>
			);
		}

		switch (activeTab) {
			case "courses":
				return (
					<div className="space-y-8">
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
							{displayEnrollments.map((item) => (
								<EnrollmentCard key={item.id} enrollment={item} />
							))}
						</div>

						{/* Infinite Scroll Trigger */}
						{hasNextPage && (
							<div
								ref={loadMoreRef}
								className="py-8 flex justify-center"
							>
								{isFetchingNextPage && (
									<Loader2 className="w-8 h-8 text-primary animate-spin" />
								)}
							</div>
						)}

						{/* Empty Search Result */}
						{hasRealData && allEnrollments.length === 0 && !isLoading && (
							<div className="text-center py-20">
								<p className="text-slate-500 dark:text-slate-400">
									No courses found matching "{debouncedSearch}"
								</p>
							</div>
						)}
					</div>
				);
			case "orders":
				return <OrderHistoryList />;
			case "certificates":
				return (
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
						{mockCertificates.map((item) => (
							<CertificateCard key={item.id} certificate={item} />
						))}
					</div>
				);
			default:
				return null;
		}
	};

	return (
		<div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
			<Header />
			<MyLearningTabs activeTab={activeTab} onTabChange={setActiveTab} />

			<main className="flex-grow container mx-auto px-4 lg:px-8 py-8">
				{/* Search Bar */}
				{activeTab === "courses" && (
					<div className="mb-8 max-w-md relative">
						<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
							<Search className="w-4 h-4 text-slate-400" />
						</div>
						<Input
							placeholder="Search my courses or instructors..."
							className="pl-10 h-11 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-primary/20 transition-all"
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
					</div>
				)}

				<AnimatePresence mode="wait">
					<motion.div
						key={activeTab + debouncedSearch}
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -10 }}
						transition={{ duration: 0.2 }}
					>
						{renderContent()}
					</motion.div>
				</AnimatePresence>
			</main>
		</div>
	);
};

export default MyLearningPage;
