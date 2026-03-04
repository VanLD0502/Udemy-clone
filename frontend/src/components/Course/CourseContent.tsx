import React, { useState } from "react";
// Import icons từ lucide-react
import { ChevronDown, PlayCircle } from "lucide-react";

interface Lecture {
	id: string;
	title: string;
	duration: string;
	isPreview: boolean;
	videoUrl: string;
}

interface Section {
	id: number;
	title: string;
	lecturesCount: number;
	duration: string;
	lectures: Lecture[];
}

const MOCK_SECTIONS: Section[] = [
	{
		id: 1,
		title: "Getting Started",
		lecturesCount: 5,
		duration: "24min",
		lectures: [
			{
				id: "l1",
				title: "Introduction to the Course",
				duration: "04:12",
				isPreview: true,
				// Link HLS mẫu (Big Buck Bunny)
				videoUrl: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
			},
			{
				id: "l2",
				title: "What is React?",
				duration: "06:45",
				isPreview: false,
				// Link HLS mẫu (Sintel)
				videoUrl:
					"https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8",
			},
		],
	},
	{
		id: 2,
		title: "TypeScript Refresher",
		lecturesCount: 12,
		duration: "1h 15min",
		lectures: [
			{
				id: "l4",
				title: "Why TypeScript?",
				duration: "05:00",
				isPreview: false,
				// Một link mp4 chất lượng cao để test sự khác biệt
				videoUrl:
					"http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
			},
		],
	},
];
const CourseContent: React.FC<{ onClick: (url: string) => void }> = ({
	onClick,
}) => {
	const [openSectionIds, setOpenSectionIds] = useState<number[]>([]);
	const toggleSection = (id: number): void => {
		setOpenSectionIds((prev) =>
			prev.includes(id)
				? prev.filter((sid) => sid !== id)
				: [...prev, id],
		);
	};

	const expandAll = () => setOpenSectionIds(MOCK_SECTIONS.map((s) => s.id));
	const collapseAll = () => setOpenSectionIds([]);
	const isAllExpanded = openSectionIds.length === MOCK_SECTIONS.length;

	return (
		<div className="mb-10 p-4 max-w-4xl mx-auto">
			<h2 className="text-2xl font-bold text-slate-900 mb-4 font-display">
				Course content
			</h2>

			<div className="flex items-center justify-between text-sm text-slate-600 mb-4">
				<span>
					{MOCK_SECTIONS.length} sections • 48h 24m total length
				</span>
				<button
					onClick={isAllExpanded ? collapseAll : expandAll}
					className="text-primary font-bold hover:text-primary-dark transition-colors"
				>
					{isAllExpanded
						? "Collapse all sections"
						: "Expand all sections"}
				</button>
			</div>

			<div className="border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-200 shadow-sm">
				{MOCK_SECTIONS.map((section: Section) => {
					const isOpen = openSectionIds.includes(section.id);

					return (
						<div key={section.id} className="bg-slate-50">
							{/* Header */}
							<button
								onClick={() => toggleSection(section.id)}
								className="w-full flex items-center justify-between p-4 cursor-pointer hover:bg-slate-100 transition-colors"
							>
								<div className="flex items-center gap-3">
									{/* Icon mũi tên từ Lucide - Tự động căn giữa cực chuẩn */}
									<ChevronDown
										size={20}
										className={`text-slate-500 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
									/>
									<span className="font-bold text-slate-900 text-left">
										{section.title}
									</span>
								</div>
								<span className="text-sm text-slate-600 hidden sm:block">
									{section.lecturesCount} lectures •{" "}
									{section.duration}
								</span>
							</button>

							{/* Lectures List */}
							<div
								className={`overflow-hidden transition-all duration-300 ease-in-out bg-white ${
									isOpen
										? "max-h-[1000px] border-t border-slate-200"
										: "max-h-0"
								}`}
							>
								<div className="px-2 py-2">
									{section.lectures.map(
										(lecture: Lecture) => (
											<div
												key={lecture.id}
												className="flex items-center justify-between py-3 px-4 hover:bg-slate-50 rounded-md group/item cursor-pointer"
											>
												<div className="flex items-center gap-3">
													{/* Icon Play từ Lucide - mượt và không bị lệch */}
													<PlayCircle
														size={18}
														className="text-slate-400 group-hover/item:text-primary"
													/>
													<span
														className={`text-sm ${lecture.isPreview ? "text-primary underline font-medium" : "text-slate-700"} group-hover/item:text-primary`}
														onClick={() =>
															onClick(
																lecture.videoUrl,
															)
														}
													>
														{lecture.title}
													</span>
												</div>
												<div className="flex items-center gap-4">
													{lecture.isPreview && (
														<span className="text-[10px] uppercase font-extrabold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
															Preview
														</span>
													)}
													<span className="text-sm text-slate-500">
														{lecture.duration}
													</span>
												</div>
											</div>
										),
									)}
								</div>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
};

export default CourseContent;
