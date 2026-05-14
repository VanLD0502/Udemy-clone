import React, { useState, useEffect } from "react";
import { useParams, Link, useSearchParams, useNavigate } from "react-router-dom";
import Header from "@/shared/components/layouts/Header";
import LandingFooter from "@/features/landing/components/LandingFooter";
import api from "@/shared/lib/axios";
import { type Course, CourseLevel } from "@/features/common/types";
import CourseSearchItem from "@/features/search/components/CourseSearchItem";
import FilterSection from "@/features/search/components/FilterSection";
import {
	ChevronRight,
	SlidersHorizontal,
	Loader2,
	SearchX,
	SortDesc,
	Info,
	Star,
	Check,
	Users,
	Award,
	GraduationCap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import InfiniteRollList from "@/features/landing/components/InfiniteRollList";

interface ExploreMetadata {
	currentSubCategory: { id: number; name: string; slug: string };
	parentCategory: { id: number; name: string; slug: string };
	siblingSubCategories: { id: number; name: string; slug: string }[];
	topics: { id: number; name: string; slug: string }[];
}

const ExplorePage = () => {
	const { categorySlug, subCategorySlug } = useParams();
	const [searchParams, setSearchParams] = useSearchParams();
	const navigate = useNavigate();
	
	// Khởi tạo các filter từ URL
	const level = searchParams.get("level");
	const minRating = searchParams.get("minRating");
	const videoDuration = searchParams.get("videoDuration");
	const sortBy = searchParams.get("sortBy") || "Newest";
	const topicIds = searchParams.getAll("topicIds");

	const [metadata, setMetadata] = useState<ExploreMetadata | null>(null);
	const [courses, setCourses] = useState<Course[]>([]);
	const [isLoadingHeader, setIsLoadingHeader] = useState(true);
	const [isLoadingCourses, setIsLoadingCourses] = useState(true);

	// 1. Fetch Metadata (Nav information)
	useEffect(() => {
		const fetchMetadata = async () => {
			setIsLoadingHeader(true);
			try {
				const res = await api.get("/categories/explore-metadata", {
					params: { categorySlug, subCategorySlug }
				});
				setMetadata(res.data);
			} catch (error) {
				console.error("Failed to fetch explore metadata", error);
			} finally {
				setIsLoadingHeader(false);
			}
		};
		fetchMetadata();
	}, [categorySlug, subCategorySlug]);

	// 2. Fetch Courses based on current subcategory and filters
	useEffect(() => {
		const fetchCourses = async () => {
			if (!metadata) {
				if (!isLoadingHeader) setIsLoadingCourses(false);
				return;
			}

			setIsLoadingCourses(true);
			try {
				const topicQuery = topicIds.map((id) => `&TopicIds=${id}`).join("");
				const res = await api.get(
					`/courses/published?SubCategoryId=${metadata.currentSubCategory.id}${level ? `&Level=${level}` : ""}${minRating ? `&MinRating=${minRating}` : ""}${videoDuration ? `&VideoDuration=${videoDuration}` : ""}${topicQuery}&SortBy=${sortBy}&Limit=20`
				);
				setCourses(res.data || []);
			} catch (error) {
				console.error("Failed to fetch courses", error);
				setCourses([]);
			} finally {
				setIsLoadingCourses(false);
			}
		};

		fetchCourses();
	}, [metadata, level, minRating, videoDuration, sortBy, JSON.stringify(topicIds), isLoadingHeader]);

	const updateFilter = (key: string, value: string | number | null) => {
		const newParams = new URLSearchParams(searchParams);
		if (value) newParams.set(key, value.toString());
		else newParams.delete(key);
		setSearchParams(newParams);
	};

	const ratingOptions = [
		{ id: "4.5", label: "4.5 & up", icon: <Star className="size-3 fill-yellow-500 text-yellow-500 inline" /> },
		{ id: "4.0", label: "4.0 & up", icon: <Star className="size-3 fill-yellow-500 text-yellow-500 inline" /> },
		{ id: "3.5", label: "3.5 & up", icon: <Star className="size-3 fill-yellow-500 text-yellow-500 inline" /> },
		{ id: "3.0", label: "3.0 & up", icon: <Star className="size-3 fill-yellow-500 text-yellow-500 inline" /> },
	];

	const durationOptions = [
		{ id: "0-2", label: "0-2 hours" },
		{ id: "3-6", label: "3-6 hours" },
		{ id: "10-plus", label: "10+ hours" },
	];

	const levelOptions = Object.keys(CourseLevel)
		.filter((k) => isNaN(Number(k)))
		.map((lvl) => ({ id: lvl, label: lvl }));
	
	const topicOptions = (metadata?.topics || []).map((t) => ({ id: t.id.toString(), label: t.name }));

	const subCategoryOptions = (metadata?.siblingSubCategories || []).map((s) => ({ id: s.slug, label: s.name }));

	const mockInstructors = [
		{ id: 1, name: "Dr. Angela Yu", role: "Developer and Lead Instructor", students: "2.5M+", courses: 7, rating: 4.7, img: "https://img-c.udemycdn.com/user/200_H/31334738_a13c_2.jpg" },
		{ id: 2, name: "Maximilian Schwarzmüller", role: "Professional Web Developer", students: "2.1M+", courses: 42, rating: 4.8, img: "https://img-c.udemycdn.com/user/200_H/13952072_7014_2.jpg" },
		{ id: 3, name: "Jose Portilla", role: "Head of Data Science", students: "3.2M+", courses: 25, rating: 4.6, img: "https://img-c.udemycdn.com/user/200_H/21676662_f9a5_2.jpg" },
		{ id: 4, name: "Colt Steele", role: "Developer and Bootcamp Instructor", students: "1.5M+", courses: 14, rating: 4.7, img: "https://img-c.udemycdn.com/user/200_H/9685726_67e7_4.jpg" },
	];

	return (
		<div className="min-h-screen bg-white dark:bg-slate-950 font-sans">
			<Header />

			{/* Subcategory Navigation Bar (Non-sticky, show all) */}
			<nav className="border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-visible">
				<div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-6">
					<div className="flex flex-wrap items-center gap-x-8 py-3">
						{isLoadingHeader ? (
							<div className="h-6 w-32 bg-slate-100 animate-pulse rounded" />
						) : (
							<>
								<span className="text-sm font-bold text-slate-400 capitalize">
									{metadata?.parentCategory.name}
								</span>
								<ChevronRight className="size-4 text-slate-300 -mx-4" />
								{metadata?.siblingSubCategories.map((sub) => (
									<Link
										key={sub.id}
										to={`/courses/${metadata.parentCategory.slug}/${sub.slug}`}
										className={`text-sm font-semibold transition-colors relative py-1 ${
											sub.slug === metadata.currentSubCategory.slug
												? "text-primary border-b-2 border-primary"
												: "text-slate-600 hover:text-primary dark:text-slate-300"
										}`}
									>
										{sub.name}
									</Link>
								))}
							</>
						)}
					</div>
				</div>
			</nav>

			<main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-6 py-10">
				{/* Intro Section */}
				<div className="mb-10">
					<h1 className="text-3xl font-black text-slate-900 dark:text-white mb-6">
						All {metadata?.currentSubCategory.name || "..."} courses
					</h1>
					
					{/* Guarantee Banner */}
					<div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-4 flex items-center gap-4 mb-8">
						<div className="size-10 bg-blue-100 dark:bg-blue-800 flex items-center justify-center rounded-full text-blue-600">
							<Info className="size-6" />
						</div>
						<div>
							<p className="text-sm font-bold text-slate-900 dark:text-white">
								Not sure? All courses have a 30-day money-back guarantee
							</p>
						</div>
					</div>

					{/* 1. Trending Section */}
					<div className="mb-16">
						<InfiniteRollList 
							title={`Trending ${metadata?.currentSubCategory.name} courses`}
							subCategoryId={metadata?.currentSubCategory.id}
							sortBy="MostReviewed"
						/>
					</div>

					{/* 2. Popular Topics Pills */}
					<div className="mb-16">
						<h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 tracking-tight flex items-center gap-3">
							<span className="size-2 bg-primary rounded-full" />
							Popular Topics
						</h2>
						<div className="flex flex-wrap gap-3">
							{metadata?.topics.map((topic) => (
								<button
									key={topic.id}
									onClick={() => {
										const p = new URLSearchParams(searchParams);
										p.set("topicIds", topic.id.toString());
										setSearchParams(p);
									}}
									className={`px-6 py-2.5 rounded-full text-sm font-black border-2 transition-all duration-300 ${
										topicIds.includes(topic.id.toString())
											? "bg-primary border-primary text-white shadow-lg shadow-primary/20 scale-105"
											: "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-primary hover:text-primary"
									}`}
								>
									{topic.name}
								</button>
							))}
						</div>
					</div>

					{/* 3. Popular Instructors */}
					<div className="mb-16">
						<h2 className="text-2xl font-black text-slate-900 dark:text-white mb-8 tracking-tight flex items-center gap-3">
							<span className="size-2 bg-primary rounded-full" />
							Popular Instructors
						</h2>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
							{mockInstructors.map((inst) => (
								<div key={inst.id} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl hover:shadow-xl transition-all duration-300 group">
									<div className="relative mb-4">
										<img src={inst.img} alt={inst.name} className="size-20 rounded-full mx-auto object-cover border-4 border-slate-50 dark:border-slate-800 group-hover:border-primary/20 transition-colors" />
										<div className="absolute -bottom-1 -right-1 size-6 bg-primary text-white rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
											<Award className="size-3" />
										</div>
									</div>
									<div className="text-center">
										<h3 className="font-black text-slate-900 dark:text-white mb-1 group-hover:text-primary transition-colors line-clamp-1">{inst.name}</h3>
										<p className="text-[10px] uppercase font-black text-slate-400 tracking-wider mb-3">{inst.role}</p>
										<div className="flex items-center justify-center gap-4 py-3 border-t border-slate-50 dark:border-slate-800">
											<div className="text-center">
												<div className="flex items-center gap-1 text-xs font-black text-slate-900 dark:text-white">
													{inst.rating} <Star className="size-2.5 fill-yellow-500 text-yellow-500" />
												</div>
												<p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Rating</p>
											</div>
											<div className="text-center">
												<div className="text-xs font-black text-slate-900 dark:text-white">
													{inst.students}
												</div>
												<p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Students</p>
											</div>
										</div>
									</div>
								</div>
							))}
						</div>
					</div>
				</div>

				<div className="pt-8 border-t border-slate-100 dark:border-slate-800 mb-12">
					<h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">
						All {metadata?.currentSubCategory.name} courses
					</h2>
					<p className="text-slate-500 font-medium">Explore high-rated courses filtered by your needs.</p>
				</div>

				<div className="flex flex-col lg:flex-row gap-12">
					{/* Sidebar Filters */}
					<aside className="w-full lg:w-72 flex-shrink-0">
						<div className="sticky top-10">
							<div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 h-10 mb-8">
								<h2 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white flex items-center gap-2">
									<SlidersHorizontal className="size-4 text-primary" />
									Filters
								</h2>
								<button
									onClick={() => setSearchParams({})}
									className="text-[10px] font-black text-primary uppercase hover:underline"
								>
									Clear all
								</button>
							</div>

							<div className="space-y-4">
								<FilterSection
									title="Subcategory"
									options={subCategoryOptions}
									selectedValue={subCategorySlug || null}
									onChange={(val) => {
										if (val) {
											// Chuyển hướng đến subcategory khác trong cùng cate, xóa sạch filters
											navigate(`/courses/${metadata?.parentCategory.slug}/${val}`);
										}
									}}
								/>

								<FilterSection
									title="Topic"
									options={topicOptions}
									selectedValue={topicIds}
									onChange={(val) => {
										const p = new URLSearchParams(searchParams);
										p.delete("topicIds");
										if (Array.isArray(val)) {
											val.forEach((v) => p.append("topicIds", v.toString()));
										} else if (val) {
											p.append("topicIds", val.toString());
										}
										setSearchParams(p);
									}}
								/>

								<FilterSection
									title="Ratings"
									options={ratingOptions}
									selectedValue={minRating}
									onChange={(val) => updateFilter("minRating", val)}
								/>

								<FilterSection
									title="Video Duration"
									options={durationOptions}
									selectedValue={videoDuration}
									onChange={(val) => updateFilter("videoDuration", val)}
								/>

								<FilterSection
									title="Level"
									options={levelOptions}
									selectedValue={level}
									onChange={(val) => updateFilter("level", val)}
								/>
							</div>
						</div>
					</aside>

					{/* Results Content */}
					<div className="flex-1 min-w-0">
						{/* Toolbar */}
						<div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-8 h-10">
							<div className="flex items-center gap-3">
								<SortDesc className="size-4 text-primary" />
								<span className="text-xs font-black text-slate-400 uppercase tracking-widest">
									Sort by
								</span>
								<select
									value={sortBy}
									onChange={(e) => updateFilter("sortBy", e.target.value)}
									className="bg-transparent text-sm font-black text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-6 border-none ring-0"
								>
									<option value="Newest">Newest</option>
									<option value="HighestRated">Highest Rated</option>
									<option value="MostReviewed">Most Popular</option>
								</select>
							</div>
							<div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
								{courses.length} courses
							</div>
						</div>

						<AnimatePresence mode="wait">
							{isLoadingCourses ? (
								<motion.div
									key="loading"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									className="py-32 flex flex-col items-center justify-center text-slate-400"
								>
									<Loader2 className="size-12 animate-spin mb-6 text-primary" />
									<p className="font-black uppercase tracking-widest text-xs">
										Gathering specialized knowledge...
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
									<h3 className="text-3xl font-black text-slate-900 dark:text-white mb-4">
										No matches found
									</h3>
									<p className="text-slate-500 font-medium">
										Try adjusting your filters or checking another subcategory.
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

export default ExplorePage;
