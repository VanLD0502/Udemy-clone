import React, { useState } from "react";
import CourseVideo from "./CourseVideo";
import TabOverview from "./TabOverview";
import CourseViewTabs from "./CourseViewTabs";

const tabs = [
	{ id: "overview", label: "Overview" },
	{ id: "qa", label: "Q&A" },
	{ id: "notes", label: "Notes" },
	{ id: "announcements", label: "Announcements" },
];

type Props = {
	masterUrl: string;
	videoTitle: string;
	/** id bài đang phát — dùng cho quality API nếu cần */
	videoId?: string;
};

const CourseViewMainLayout: React.FC<Props> = ({
	masterUrl,
	videoTitle,
	videoId,
}) => {
	const [activeTab, setActiveTab] = useState("overview");

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col overflow-y-auto custom-scrollbar bg-white dark:bg-[#111418]">
			<CourseVideo
				masterUrl={masterUrl}
				title={videoTitle}
				videoId={videoId}
			/>

			<div className="mx-auto flex w-full max-w-5xl flex-col px-6 py-6 lg:px-12">
				<h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">
					{videoTitle}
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
