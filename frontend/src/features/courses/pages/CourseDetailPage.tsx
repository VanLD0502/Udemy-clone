import Header from "@/shared/components/layouts/Header";
import LoadingScreen from "@/shared/components/LoadingScreen";
import CourseContent from "@/features/courses/components/CourseContent";
import CourseDescription from "@/features/courses/components/CourseDescription";
import CourseFooter from "@/features/courses/components/CourseFooter";
import CourseInstructor from "@/features/courses/components/CourseInstructor";
import CourseGridWithLoadMore from "@/features/courses/components/CourseGridWithLoadMore";
import CourseReviews from "@/features/courses/components/CourseReviews";
import CourseSidebarCard from "@/features/courses/components/CourseSidebarCard";
import CourseVideoModal from "@/features/courses/components/CourseVideoModal";
import CourseWillLearn from "@/features/courses/components/CourseWillLearn";
import React, { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import api from "@/shared/lib/axios";
import type { Course, Instructor } from "@/features/common/types";
import { instructorService } from "@/features/instructor/service";

const CourseDetailPage = () => {
	const { courseSlug } = useParams();
	const [course, setCourse] = useState<Course | null>(null);
	const [fullInstructor, setFullInstructor] = useState<Instructor | null>(
		null,
	);
	const [curriculumItems, setCurriculumItems] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [showPreview, setShowPreview] = useState<string | null>(null);

	useEffect(() => {
		const fetchCourseDetail = async () => {
			if (!courseSlug) return;
			try {
				const res = await api.get(`/courses/slug/${courseSlug}`);
				const courseData = res.data;
				setCourse(courseData);

				// Fetch full instructor profile if instructorId exists
				if (courseData.instructorId) {
					try {
						const instructorData =
							await instructorService.getInstructorProfile(
								courseData.instructorId,
							);
						setFullInstructor(
							instructorData as unknown as Instructor,
						);
					} catch (err) {
						console.error(
							"Failed to fetch instructor profile",
							err,
						);
					}
				}

				// Fetch curriculum items
				try {
					const curRes = await api.get(
						`/courses/${courseData.id}/curriculum-items`,
					);
					if (curRes.data && curRes.data.length > 0) {
						setCurriculumItems(curRes.data);
					} else {
						// Fake data for curriculum if empty
						setCurriculumItems([
							{
								id: 1,
								title: "Introduction",
								class: "CHAPTER",
								order: 1,
							},
							{
								id: 2,
								title: "Getting Started with the Basics",
								class: "LECTURE",
								order: 2,
								asset: { timeEstimation: 300 },
							},
							{
								id: 3,
								title: "Setting up your environment",
								class: "LECTURE",
								order: 3,
								asset: { timeEstimation: 600 },
							},
							{
								id: 4,
								title: "Core Concepts",
								class: "CHAPTER",
								order: 4,
							},
							{
								id: 5,
								title: "Deep dive into components",
								class: "LECTURE",
								order: 5,
								asset: { timeEstimation: 900 },
							},
							{
								id: 6,
								title: "Working with state and props",
								class: "LECTURE",
								order: 6,
								asset: { timeEstimation: 1200 },
							},
							{
								id: 7,
								title: "Section Quiz",
								class: "QUIZ",
								order: 7,
								durationInMinutes: 10,
							},
						]);
					}
				} catch (err) {
					console.error("Failed to fetch curriculum items", err);
				}
			} catch (error) {
				console.error("Failed to fetch course detail", error);
			} finally {
				setLoading(false);
			}
		};
		fetchCourseDetail();
	}, [courseSlug]);

	// Calculate curriculum stats
	const stats = useMemo(() => {
		const chapters = curriculumItems.filter(
			(item) => item.class === "CHAPTER",
		);
		const lectures = curriculumItems.filter(
			(item) => item.class === "LECTURE",
		);
		const quizzes = curriculumItems.filter((item) => item.class === "QUIZ");

		let totalSeconds = 0;
		lectures.forEach((l) => {
			totalSeconds += l.asset?.timeEstimation ?? 0;
		});
		quizzes.forEach((q) => {
			totalSeconds += (q.durationInMinutes ?? 0) * 60;
		});

		const hours = Math.floor(totalSeconds / 3600);
		const minutes = Math.floor((totalSeconds % 3600) / 60);

		return {
			sections: chapters.length || 1,
			lectures: lectures.length,
			duration: hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`,
		};
	}, [curriculumItems]);

	if (loading) return <LoadingScreen />;
	if (!course)
		return (
			<div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0f14] flex items-center justify-center p-6 text-center">
				<div>
					<h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
						Course not found
					</h1>
					<a
						href="/"
						className="text-primary font-bold hover:underline"
					>
						Back to Explore
					</a>
				</div>
			</div>
		);

	return (
		<div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0f14]">
			<Header />
			<CourseDescription course={course} />
			<CourseSidebarCard
				course={course}
				onClick={(url) => setShowPreview(url)}
			/>
			<div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-16">
				<div className="lg:w-2/3 lg:pr-12">
					<div className="mb-16">
						<CourseWillLearn
							items={
								course.whatYouWillLearn
									? JSON.parse(course.whatYouWillLearn)
									: []
							}
						/>
					</div>

					<div className="mb-16">
						<div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
							<div>
								<h2 className="text-3xl font-black mb-2 font-lexend text-slate-900 dark:text-white tracking-tight">
									Course Curriculum
								</h2>
								<div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
									<span>{stats.sections} sections</span>
									<span className="w-1 h-1 rounded-full bg-slate-300"></span>
									<span>{stats.lectures} lectures</span>
									<span className="w-1 h-1 rounded-full bg-slate-300"></span>
									<span>{stats.duration} total length</span>
								</div>
							</div>
							<button
								onClick={() => {
									// Logic to expand all if needed, or just a decorative "Expand All"
								}}
								className="text-primary font-black text-sm uppercase tracking-wider hover:underline"
							>
								Expand all sections
							</button>
						</div>

						<div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/20 dark:shadow-none bg-white dark:bg-slate-900/50 backdrop-blur-xl">
							<CourseContent
								flatItems={curriculumItems}
								loading={false}
								activeLectureId={0}
								onSelectLecture={() => {}}
								showCloseButton={false}
							/>
						</div>
					</div>

					<div className="py-10 flex items-center gap-4">
						<div className="h-px flex-1 bg-slate-200/60 dark:bg-slate-800"></div>
						<div className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700"></div>
						<div className="h-px flex-1 bg-slate-200/60 dark:bg-slate-800"></div>
					</div>

					<div className="">
						<CourseInstructor
							instructor={fullInstructor || course.instructor}
						/>
					</div>

					<div className="py-10 flex items-center gap-4">
						<div className="h-px flex-1 bg-slate-300/60 dark:bg-slate-800"></div>
						<div className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700"></div>
						<div className="h-px flex-1 bg-slate-300/60 dark:bg-slate-800"></div>
					</div>

					<div className="px-1">
						<CourseReviews
							courseId={course.id}
							rating={course.rating ?? 0}
							numReviews={course.reviewCount ?? 0}
						/>
					</div>

					<div className="py-10 flex items-center gap-4">
						<div className="h-px flex-1 bg-slate-200/60 dark:bg-slate-800"></div>
						<div className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700"></div>
						<div className="h-px flex-1 bg-slate-200/60 dark:bg-slate-800"></div>
					</div>

					<div className="pb-20">
						<CourseGridWithLoadMore
							courses={fullInstructor?.courses || []}
							title={`More Courses by ${(fullInstructor?.fullName || course.instructor.fullName).split(" ")[0]}`}
							initialCount={6}
						/>
					</div>
				</div>
			</div>

			<CourseFooter />

			{showPreview && (
				<CourseVideoModal
					src={showPreview}
					onClose={() => setShowPreview(null)}
				/>
			)}
		</div>
	);
};

export default CourseDetailPage;
