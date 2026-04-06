import CourseContent from "@/components/Course/CourseContent";
import CourseDiscription from "@/components/Course/CourseDiscription";
import CourseFooter from "@/components/Course/CourseFooter";
import CourseInstructor from "@/components/Course/CourseInstructor";
import CourseReviews from "@/components/Course/CourseReviews";
import CourseSidebarCard from "@/components/Course/CourseSidebarCard";
import CourseVideoModal from "@/components/Course/CourseVideoModal";
import CourseWillLearn from "@/components/Course/CourseWillLearn";
import React, { useState } from "react";
import { useParams } from "react-router-dom";

const CourseDetailPage = () => {
	const courseSlug = useParams().courseSlug;
	const [showPreview, setShowPreview] = useState<string | null>(null);
	return (
		<>
			<CourseDiscription />
			<CourseSidebarCard onClick={(url) => setShowPreview(url)} />
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
				<div className="lg:w-2/3 lg:pr-12">
					<CourseWillLearn />
					<CourseContent onClick={(url) => setShowPreview(url)} />
					<CourseInstructor />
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
