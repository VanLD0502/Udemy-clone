import React, { useState } from "react";
import {
	GripVertical,
	PlusCircle,
	ChevronDown,
	ChevronRight,
} from "lucide-react";
import CurriculumLesson from "./CurriculumLesson.tsx";
import type { Section, Lesson } from "./CourseDraftCurriculum.tsx";

interface SectionProps {
	section: Section;
	lessons: Lesson[];
	order: number;
	onAddLesson: (sectionId: string, title: string) => Promise<void>;
}

const CurriculumSection = ({
	section,
	lessons,
	order,
	onAddLesson,
}: SectionProps) => {
	const [isExpanded, setIsExpanded] = useState(true);
	const [isAddingLesson, setIsAddingLesson] = useState(false);
	const [newLessonTitle, setNewLessonTitle] = useState("");

	const handleSaveLesson = async () => {
		if (!newLessonTitle.trim()) return;
		await onAddLesson(section.id, newLessonTitle);
		setNewLessonTitle("");
		setIsAddingLesson(false);
	};

	return (
		<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
			{/* Header Section */}
			<div className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 group">
				<div className="flex items-center gap-3 flex-1">
					{/* Icon cầm nắm căn lề trái giống Lesson */}
					<GripVertical className="w-5 h-5 text-slate-400 cursor-move" />

					<div className="flex items-baseline gap-2 overflow-hidden">
						{/* Label "Section X" - Giảm độ đậm xuống font-bold và màu slate vừa phải */}
						<span className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap">
							Section {order}:
						</span>

						{/* Tiêu đề chính - Dùng Slate 700 để nổi bật mà không bị quá gắt (Harsh) */}
						<h3 className="font-bold text-lg text-slate-700 dark:text-slate-100 truncate">
							{section.title}
						</h3>
					</div>
				</div>

				{/* Nút bật/tắt chuyển sang bên phải cùn3 */}
				<button
					onClick={() => setIsExpanded(!isExpanded)}
					className="mr-5 p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-all text-slate-500"
				>
					{isExpanded ? (
						<ChevronDown className="w-6 h-6" />
					) : (
						<ChevronRight className="w-6 h-6" />
					)}
				</button>
			</div>

			{/* List Lessons */}
			{isExpanded && (
				<div className="p-4 flex flex-col gap-3 animate-in fade-in duration-300">
					{lessons.map((lesson, index) => (
						<CurriculumLesson
							key={lesson.id}
							lesson={{ ...lesson, order: index + 1 }}
						/>
					))}

					{/* Form Add Lesson - Căn lề padding trái cho khớp với icon Grip của Lesson phía trên */}
					<div className="pl-0">
						{isAddingLesson ? (
							<div className="mt-2 p-4 border-2 border-primary rounded-lg bg-primary/5 flex flex-col gap-3">
								<input
									autoFocus
									className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-3 py-2 outline-none focus:ring-2 focus:ring-primary font-medium"
									placeholder="Enter lesson title..."
									value={newLessonTitle}
									onChange={(e) =>
										setNewLessonTitle(e.target.value)
									}
									onKeyDown={(e) => {
										if (e.key === "Enter")
											handleSaveLesson();
										if (e.key === "Escape")
											setIsAddingLesson(false);
									}}
								/>
								<div className="flex justify-end gap-2 text-sm">
									<button
										onClick={() => setIsAddingLesson(false)}
										className="font-bold text-slate-500 hover:text-slate-700 px-3 py-1"
									>
										Cancel
									</button>
									<button
										onClick={handleSaveLesson}
										className="font-bold bg-primary text-white px-4 py-1 rounded shadow-sm hover:bg-primary/90 transition-colors"
									>
										Save Lesson
									</button>
								</div>
							</div>
						) : (
							<button
								onClick={() => setIsAddingLesson(true)}
								className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-primary/20 rounded-lg text-primary font-bold hover:bg-primary/5 transition-all group"
							>
								<PlusCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
								<span>Add New Lesson</span>
							</button>
						)}
					</div>
				</div>
			)}
		</div>
	);
};

export default CurriculumSection;
