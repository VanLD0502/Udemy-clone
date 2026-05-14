import React, { useState, useMemo, useEffect } from "react";
import CourseVideo from "./CourseVideo";
import CourseViewTabs from "./CourseViewTabs";
import CourseContent from "@/features/courses/components/CourseContent";
import TabOverview from "./TabOverview";
import QAMain from "./QA/QAMain";
import { cn } from "@/shared/lib/utils";
import { ChevronLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import {
	type FlatCurriculumItem,
	type Lecture,
	type Course,
	CurriculumItemClass,
} from "@/features/common/types";

type CourseViewMainLayoutProps = {
	lecture: Lecture;
	course: Course;
	isTheaterMode: boolean;
	onToggleTheater: () => void;
	flatItems: FlatCurriculumItem[];
	onSelectLecture: (id: number) => void;
	onSelectQuiz?: (id: number) => void;
};

const CourseViewMainLayout: React.FC<CourseViewMainLayoutProps> = ({
	lecture,
	course,
	isTheaterMode,
	onToggleTheater,
	flatItems,
	onSelectLecture,
	onSelectQuiz,
}) => {
	const { courseId } = useParams();
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState<
		"courseContent" | "overview" | "qa" | "ratings" | "announcements"
	>("overview");

	// If we leave theater mode while on courseContent tab, switch to overview
	useEffect(() => {
		if (!isTheaterMode && activeTab === "courseContent") {
			setActiveTab("overview");
		}
	}, [isTheaterMode, activeTab]);

	// Calculate numbering for the title (e.g., 1. Introduction)
	const lectureIndex = useMemo(() => {
		const lecturesOnly = flatItems.filter(
			(item) => item.class === CurriculumItemClass.LECTURE,
		);
		const index = lecturesOnly.findIndex((item) => item.id === lecture.id);
		return index !== -1 ? index + 1 : 1;
	}, [flatItems, lecture.id]);

	return (
		<div className="min-h-screen bg-white dark:bg-[#0b1120] font-inter w-full flex flex-col">
			{/* Top Bar / Navigation - Extra Slim, Re-added Title */}
			<header className="sticky top-0 z-50 flex items-center justify-between border-b border-white/10 bg-[#1c1d1f] px-4 h-12 text-white">
				<div className="flex items-center gap-4">
					<button
						onClick={() => navigate(`/course/${courseId}`)}
						className="flex items-center gap-2 rounded-full p-1.5 transition-colors hover:bg-white/10"
					>
						<ChevronLeft size={18} className="text-white" />
					</button>
					<div className="h-6 w-px bg-white/10" />
					<h2 className="text-xs font-bold font-lexend truncate max-w-[200px] sm:max-w-md opacity-90">
						{course.title}
					</h2>
				</div>
				<div className="flex items-center gap-6">
					<div className="flex items-center gap-2 text-[11px] font-bold hover:text-primary transition-colors cursor-pointer">
						<span className="material-symbols-outlined text-base">
							star
						</span>
						<span className="hidden sm:inline">Leave a rating</span>
					</div>
					<div className="hidden items-center gap-2 md:flex">
						<div className="h-1 w-20 rounded-full bg-white/20">
							<div className="h-full w-1/3 rounded-full bg-primary" />
						</div>
						<span className="text-[9px] font-bold text-white/70">
							Progress
						</span>
					</div>
					<button className="rounded bg-white/10 px-3 py-1 text-[11px] font-bold hover:bg-white/20 transition-all">
						Share
					</button>
				</div>
			</header>

			<main className="flex-1 flex flex-col">
				<div className="grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-[#0b1120] flex-1 overflow-hidden">
					{/* Left Column: Video Area + Tabs Area */}
					<div
						className={cn(
							"flex flex-col bg-white dark:bg-[#0b1120] overflow-y-auto no-scrollbar",
							isTheaterMode ? "lg:col-span-12" : "lg:col-span-9",
						)}
					>
						{/* Video Wrapper - Always Black */}
						<div className="bg-black w-full flex-shrink-0">
							{lecture && (
								<CourseVideo
									lecture={lecture}
									isTheaterMode={isTheaterMode}
									onToggleTheater={onToggleTheater}
								/>
							)}
						</div>

						{/* Tabs Content - Inside Left Column */}
						<div
							className={cn(
								"w-full px-6 pt-3",
								isTheaterMode ? "max-w-[1200px] mx-auto" : "",
							)}
						>
							<CourseViewTabs
								activeTab={activeTab}
								onTabChange={(id) => setActiveTab(id as any)}
								isTheaterMode={isTheaterMode}
							/>

							<div className="mt-6">
								{activeTab === "courseContent" &&
									isTheaterMode && (
										<CourseContent
											flatItems={flatItems}
											loading={false}
											activeLectureId={lecture.id}
											onSelectLecture={onSelectLecture}
											onSelectQuiz={onSelectQuiz}
											showCloseButton={false}
										/>
									)}
								{activeTab === "overview" && (
									<TabOverview course={course} />
								)}
								{activeTab === "qa" && (
									<QAMain lectureName={lecture.title} />
								)}
								{activeTab === "ratings" && (
									<div className="flex flex-col items-center justify-center py-20 text-slate-400">
										<span className="material-symbols-outlined text-5xl mb-4">
											star
										</span>
										<p className="font-lexend font-bold">
											Ratings feature coming soon
										</p>
									</div>
								)}
								{activeTab === "announcements" && (
									<div className="flex flex-col items-center justify-center py-20 text-slate-400">
										<span className="material-symbols-outlined text-5xl mb-4">
											campaign
										</span>
										<p className="font-lexend font-bold">
											No announcements yet
										</p>
									</div>
								)}
							</div>
						</div>
					</div>

					{/* Right Column: Sidebar (Course Content) */}
					{!isTheaterMode && (
						<aside className="lg:col-span-3 bg-white dark:bg-[#1c1d1f] border-l border-slate-200 dark:border-white/10 flex flex-col h-full overflow-hidden">
							<CourseContent
								flatItems={flatItems}
								loading={false}
								activeLectureId={lecture.id}
								onSelectLecture={onSelectLecture}
								onSelectQuiz={onSelectQuiz}
								onToggleTheater={onToggleTheater}
								showCloseButton={true}
							/>
						</aside>
					)}
				</div>
			</main>
		</div>
	);
};

export default CourseViewMainLayout;
