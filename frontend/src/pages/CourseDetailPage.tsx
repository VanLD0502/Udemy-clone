import Header from "@/components/Layouts/Header";
import CourseContent from "@/components/Course/CourseContent";
import CourseDescription from "@/components/Course/CourseDescription";
import CourseFooter from "@/components/Course/CourseFooter";
import CourseInstructor from "@/components/Course/CourseInstructor";
import CourseReviews from "@/components/Course/CourseReviews";
import CourseSidebarCard from "@/components/Course/CourseSidebarCard";
import CourseVideoModal from "@/components/Course/CourseVideoModal";
import CourseWillLearn from "@/components/Course/CourseWillLearn";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "@/lib/axios";
import type { Course } from "@/types";

const CourseDetailPage = () => {
	const { courseSlug } = useParams();
	const [course, setCourse] = useState<Course | null>(null);
	const [loading, setLoading] = useState(true);
	const [showPreview, setShowPreview] = useState<string | null>(null);

	useEffect(() => {
		const fetchCourseDetail = async () => {
			if (!courseSlug) return;
			try {
				const res = await api.get(`/courses/slug/${courseSlug}`);
				setCourse(res.data);
			} catch (error) {
				console.error("Failed to fetch course detail", error);
			} finally {
				setLoading(false);
			}
		};
		fetchCourseDetail();
	}, [courseSlug]);

	if (loading)
		return (
			<div className="min-h-screen flex items-center justify-center">
				Loading...
			</div>
		);
	if (!course)
		return (
			<div className="min-h-screen flex items-center justify-center">
				Course not found.
			</div>
		);

	return (
		<>
			<Header />
			<CourseDescription course={course} />
			<CourseSidebarCard
				course={course}
				onClick={(url) => setShowPreview(url)}
			/>
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
				<div className="lg:w-2/3 lg:pr-12">
					<CourseWillLearn
						items={
							course.whatYouWillLearn
								? JSON.parse(course.whatYouWillLearn)
								: []
						}
					/>
					{/* <CourseContent
						courseId={course.id}
						flatItems={[]}
						loading={false}
						activeLectureId={0}
						onSelectLecture={() => {}}
					/> */}
					<CourseInstructor instructor={course.instructor} />
					<CourseReviews />
				</div>
			</div>

			<CourseFooter />

			{showPreview && (
				<CourseVideoModal
					src={showPreview}
					onClose={() => setShowPreview(null)}
				/>
			)}
		</>
	);
};

export default CourseDetailPage;
