import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Header from "@/shared/components/layouts/Header";
import LandingFooter from "@/features/landing/components/LandingFooter";
import api from "@/lib/axios";
import { type Course, CourseLevel } from "@/types";
import CourseSearchItem from "@/features/search/components/CourseSearchItem";
import FilterSection from "@/features/search/components/FilterSection";
import {
	ChevronRight,
	SlidersHorizontal,
	Loader2,
	SearchX,
	SortDesc,
	ChevronLeft,
	Star,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const SearchPage = () => {
	const [searchParams, setSearchParams] = useSearchParams();
	const query = searchParams.get("q") || "";
	const level = searchParams.get("level");
	const minRating = searchParams.get("minRating");
	const sortBy = searchParams.get("sortBy") || "Newest";
	const topicIds = searchParams.getAll("topicIds"); // Support multiple

	const [courses, setCourses] = useState<Course[]>([]);
	const [topics, setTopics] = useState<{ id: number; name: string }[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [totalCount, setTotalCount] = useState(0);

	useEffect(() => {
		const fetchData = async () => {
			setIsLoading(true);
			try {
				const topicQuery = topicIds
					.map((id) => `&TopicIds=${id}`)
					.join("");
				const [courseRes, topicRes] = await Promise.all([
					api.get(
						`/courses/published?SearchQuery=${query}${level ? `&Level=${level}` : ""}${minRating ? `&MinRating=${minRating}` : ""}${topicQuery}&SortBy=${sortBy}&Limit=20`,
					),
					api.get(`/topics?q=${query}`),
				]);
				setCourses(courseRes.data || []);
				setTotalCount(courseRes.data?.length || 0);
				setTopics(topicRes.data || []);
			} catch (error) {
				console.error("Failed to fetch search results", error);
			} finally {
				setIsLoading(false);
			}
		};
		fetchData();
	}, [query, level, minRating, sortBy, JSON.stringify(topicIds)]);

	const updateFilter = (key: string, value: string | number | null) => {
		const newParams = new URLSearchParams(searchParams);
		if (value) newParams.set(key, value.toString());
		else newParams.delete(key);
		setSearchParams(newParams);
	};

	const toggleTopicFilter = (id: string) => {
		const newParams = new URLSearchParams(searchParams);
		const current = newParams.getAll("topicIds");
		if (current.includes(id)) {
			// Remove it
			const filtered = current.filter((val) => val !== id);
			newParams.delete("topicIds");
			filtered.forEach((val) => newParams.append("topicIds", val));
		} else {
			// Add it
			newParams.append("topicIds", id);
		}
		setSearchParams(newParams);
	};

	const levelOptions = Object.keys(CourseLevel)
		.filter((k) => isNaN(Number(k)))
		.map((lvl) => ({
			id: lvl,
			label: lvl,
		}));

	const topicOptions = topics.map((t) => ({
		id: t.id,
		label: t.name,
	}));

	const ratingOptions = [
		{
			id: "4.5",
			label: "4.5 & up",
			icon: (
				<Star className="size-3 fill-yellow-500 text-yellow-500 inline" />
			),
		},
		{
			id: "4.0",
			label: "4.0 & up",
			icon: (
				<Star className="size-3 fill-yellow-500 text-yellow-500 inline" />
			),
		},
		{
			id: "3.5",
			label: "3.5 & up",
			icon: (
				<Star className="size-3 fill-yellow-500 text-yellow-500 inline" />
			),
		},
	];

	return (
		<div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans selection:bg-primary selection:text-white">
			<Header />

			<main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
				{/* Title Area */}
				<div className="mb-12">
					<h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">
						{totalCount.toLocaleString()} results for "{query}"
					</h1>
					<p className="mt-2 text-slate-500 font-medium">
						Discover expert-led courses to elevate your skills
					</p>
				</div>

				<div className="flex flex-col lg:flex-row gap-12 gap-y-8">
					{/* Sidebar Filters */}
					<aside className="w-full lg:w-72 flex-shrink-0">
						<div className="sticky top-24">
							<div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 h-10 mb-8">
								<h2 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white flex items-center gap-2">
									<SlidersHorizontal className="size-4 text-primary" />
									Filters
								</h2>
								{(level ||
									minRating ||
									topicIds.length > 0) && (
									<button
										onClick={() => {
											const p = new URLSearchParams();
											p.set("q", query);
											setSearchParams(p);
										}}
										className="text-[10px] font-black text-primary uppercase hover:underline transition-all"
									>
										Reset All
									</button>
								)}
							</div>

							<div className="space-y-2">
								<FilterSection
									title="Topics"
									options={topicOptions}
									selectedValue={topicIds}
									onChange={(val) => {
										const p = new URLSearchParams(
											searchParams,
										);
										p.delete("topicIds");
										if (Array.isArray(val)) {
											val.forEach((v) =>
												p.append(
													"topicIds",
													v.toString(),
												),
											);
										}
										setSearchParams(p);
									}}
								/>

								<FilterSection
									title="Level"
									options={levelOptions}
									selectedValue={level}
									onChange={(val) =>
										updateFilter("level", val)
									}
								/>

								<FilterSection
									title="Ratings"
									options={ratingOptions}
									selectedValue={minRating}
									onChange={(val) =>
										updateFilter("minRating", val)
									}
								/>
							</div>
						</div>
					</aside>

					{/* Results Content */}
					<div className="flex-1 min-w-0">
						{/* Toolbar */}
						<div className="flex items-center justify-between h-10 pb-4 border-b border-slate-100 dark:border-slate-800 mb-8">
							<div className="flex items-center gap-3">
								<SortDesc className="size-4 text-primary" />
								<span className="text-xs font-black text-slate-400 uppercase tracking-widest">
									Sort by
								</span>
								<select
									value={sortBy}
									onChange={(e) =>
										updateFilter("sortBy", e.target.value)
									}
									className="bg-transparent text-sm font-black text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-6 border-none ring-0"
								>
									<option value="Newest">Newest</option>
									<option value="HighestRated">
										Highest Rated
									</option>
									<option value="MostReviewed">
										Most Popular
									</option>
									<option value="PriceLowToHigh">
										Price: Low to High
									</option>
									<option value="PriceHighToLow">
										Price: High to Low
									</option>
								</select>
							</div>
							<div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
								{courses.length} courses rendering
							</div>
						</div>

						<AnimatePresence mode="wait">
							{isLoading ? (
								<motion.div
									key="loading"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									className="py-32 flex flex-col items-center justify-center text-slate-400"
								>
									<Loader2 className="size-12 animate-spin mb-6 text-primary" />
									<p className="font-black uppercase tracking-widest text-xs">
										Analyzing the hive mind...
									</p>
								</motion.div>
							) : courses.length > 0 ? (
								<motion.div
									key="results"
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									className="space-y-6"
								>
									{courses.map((course, index) => (
										<motion.div
											key={course.id}
											initial={{ opacity: 0, x: -10 }}
											animate={{ opacity: 1, x: 0 }}
											transition={{ delay: index * 0.05 }}
										>
											<CourseSearchItem course={course} />
										</motion.div>
									))}

									{/* Mock Pagination */}
									<div className="pt-12 flex items-center justify-center gap-2">
										<button className="size-10 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:bg-white dark:hover:bg-slate-900 transition-all opacity-50 cursor-not-allowed">
											<ChevronLeft className="size-5" />
										</button>
										<button className="size-10 flex items-center justify-center rounded-xl bg-primary text-white font-black shadow-lg shadow-primary/25">
											1
										</button>
										<button className="size-10 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-black hover:bg-white dark:hover:bg-slate-900 transition-all">
											2
										</button>
										<button className="size-10 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:bg-white dark:hover:bg-slate-900 transition-all">
											<ChevronRight className="size-5" />
										</button>
									</div>
								</motion.div>
							) : (
								<motion.div
									key="empty"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									className="py-32 text-center"
								>
									<div className="size-24 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-8">
										<SearchX className="size-10 text-slate-300" />
									</div>
									<h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-4">
										We hit a dead end
									</h3>
									<p className="text-slate-500 font-medium max-w-md mx-auto">
										We couldn't find any courses matching
										your filters.{" "}
										<br className="hidden md:block" />
										Try broadening your search or resetting
										the filters.
									</p>
								</motion.div>
							)}
						</AnimatePresence>
					</div>
				</div>
			</main>

			<LandingFooter />
		</div>
	);
};

export default SearchPage;
