import React, { useState } from "react";
import CourseVideo from "./CourseVideo";
import TabOverview from "./TabOverview";
import CourseViewTabs from "./CourseViewTabs";
import type { FlatCurriculumItem, Lecture } from "@/types/course";
import CourseContent from "../Course/CourseContent";

const tabs = [
	{ id: "content", label: "Course Content" },
	{ id: "overview", label: "Overview" },
	{ id: "qa", label: "Q&A" },
	{ id: "notes", label: "Notes" },
	{ id: "announcements", label: "Announcements" },
];

type Props = {
	lecture: Lecture;
	curriculumProps?: {
		flatItems: FlatCurriculumItem[];
		loading: boolean;
		activeLectureId: number;
		onSelectLecture: (id: number) => void;
	};
};

const CourseViewMainLayout: React.FC<Props> = ({ lecture, curriculumProps }) => {
	const [activeTab, setActiveTab] = useState("content");

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col overflow-y-auto custom-scrollbar bg-white dark:bg-[#111418]">
			<CourseVideo lecture={lecture!} />

			<div className="mx-auto flex w-full max-w-5xl flex-col px-6 py-6 lg:px-12">
				<h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">
					{lecture.title}
				</h1>
				<p className="mb-6 text-slate-500 dark:text-slate-400">
					{/* TODO: section / lesson index từ curriculum */}
					Course lesson
				</p>

				<CourseViewTabs
					tabs={tabs}
					activeTab={activeTab}
					onTabChange={setActiveTab}
				/>

				<div className="pb-20">
					{activeTab === "overview" && <TabOverview />}
					{activeTab === "content" && curriculumProps && (
						<div className="mt-4">
							<CourseContent
								flatItems={curriculumProps.flatItems}
								loading={curriculumProps.loading}
								activeLectureId={curriculumProps.activeLectureId}
								onSelectLecture={curriculumProps.onSelectLecture}
							/>
						</div>
					)}
					{activeTab === "qa" && (
						<div className="py-10 text-center">
							Q&A Component Here
						</div>
					)}
					{activeTab === "notes" && (
						<div className="py-10 text-center">
							Notes Component Here
						</div>
					)}
					{activeTab === "announcements" && (
						<div className="py-10 text-center">
							Announcements Component Here
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default CourseViewMainLayout;
