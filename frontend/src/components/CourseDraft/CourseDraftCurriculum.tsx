import React, { useState } from "react";
import LessonItem from "./CurriculumLesson.tsx";

const CourseDraftCurriculum = () => {
	const [sections, setSections] = useState([
		{
			id: "sec-1",
			title: "Section 1: Getting Started",
			lessons: [
				{ id: "les-1", title: "Welcome to the Course", duration: 320 }, // 320 giây
			],
		},
	]);

	const [isAddingSection, setIsAddingSection] = useState(false);
	const [newSectionTitle, setNewSectionTitle] = useState("");

	const addSection = () => {
		if (!newSectionTitle.trim()) return;
		setSections([
			...sections,
			{
				id: `sec-${Date.now()}`,
				title: `Section ${sections.length + 1}: ${newSectionTitle}`,
				lessons: [],
			},
		]);
		setNewSectionTitle("");
		setIsAddingSection(false);
	};

	const deleteSection = (id: string) => {
		if (window.confirm("Delete this section?")) {
			setSections(sections.filter((sec) => sec.id !== id));
		}
	};

	const addLesson = (sectionId: string) => {
		const lessonTitle = prompt("Enter lesson title:");
		if (!lessonTitle) return;

		// Giả lập: Khi thêm bài học, cho ngẫu nhiên số giây từ 100-500
		const mockDurationInSeconds = Math.floor(Math.random() * 400) + 100;

		const newLesson = {
			id: `les-${Date.now()}`,
			title: lessonTitle,
			duration: mockDurationInSeconds,
		};

		setSections(
			sections.map((sec) =>
				sec.id === sectionId
					? { ...sec, lessons: [...sec.lessons, newLesson] }
					: sec,
			),
		);
	};

	return (
		<main className="flex-1 overflow-y-auto p-6 lg:p-10 bg-slate-50 dark:bg-[#0b1120]">
			<div className="max-w-4xl mx-auto flex flex-col gap-8">
				<div className="flex flex-col gap-2">
					<h1 className="text-3xl font-bold text-slate-900 dark:text-white">
						Course Curriculum
					</h1>
					<p className="text-slate-500 dark:text-slate-400">
						Organize your course content into sections and lessons.
					</p>
				</div>

				<div className="flex flex-col gap-4">
					{sections.map((section) => (
						<div
							key={section.id}
							className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm"
						>
							<div className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
								<div className="flex items-center gap-3">
									<span className="material-symbols-outlined text-slate-400 cursor-move">
										drag_indicator
									</span>
									<h3 className="font-semibold text-slate-900 dark:text-white">
										{section.title}
									</h3>
								</div>
								<button
									onClick={() => deleteSection(section.id)}
									className="p-2 text-slate-400 hover:text-red-500 transition-colors"
								>
									<span className="material-symbols-outlined">
										delete
									</span>
								</button>
							</div>

							<div className="p-4 flex flex-col gap-3">
								{section.lessons.map((lesson, index) => (
									<LessonItem
										key={lesson.id}
										lesson={{ ...lesson, order: index + 1 }}
									/>
								))}

								<button
									onClick={() => addLesson(section.id)}
									className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-primary/30 rounded-lg text-primary font-semibold hover:bg-primary/5 transition-colors"
								>
									<span className="material-symbols-outlined">
										add_circle
									</span>
									<span>Add New Lesson</span>
								</button>
							</div>
						</div>
					))}

					{/* Form Add Section giữ nguyên logic cũ */}
					{isAddingSection ? (
						<div className="bg-white dark:bg-slate-900 border-2 border-primary rounded-xl p-6 flex flex-col gap-6 shadow-lg shadow-primary/5">
							<input
								autoFocus
								className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none"
								placeholder="e.g. Intermediate UI Techniques"
								value={newSectionTitle}
								onChange={(e) =>
									setNewSectionTitle(e.target.value)
								}
								onKeyDown={(e) =>
									e.key === "Enter" && addSection()
								}
							/>
							<div className="flex justify-end gap-3">
								<button
									onClick={() => setIsAddingSection(false)}
									className="px-6 py-2 text-slate-600 dark:text-slate-400 font-bold"
								>
									Cancel
								</button>
								<button
									onClick={addSection}
									className="px-6 py-2 rounded-lg font-bold text-white bg-primary hover:bg-primary/90 transition-all"
								>
									Save Section
								</button>
							</div>
						</div>
					) : (
						<button
							onClick={() => setIsAddingSection(true)}
							className="flex items-center justify-center gap-2 w-full py-5 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 dark:text-slate-400 font-bold hover:border-primary hover:text-primary transition-all group"
						>
							<span className="material-symbols-outlined group-hover:scale-110 transition-transform">
								add_box
							</span>
							<span>Add New Section</span>
						</button>
					)}
				</div>
			</div>
		</main>
	);
};

export default CourseDraftCurriculum;
