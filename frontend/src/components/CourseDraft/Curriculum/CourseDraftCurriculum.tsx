import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { PlusSquare, Loader2 } from "lucide-react";
import api from "@/lib/axios.ts";
import CourseDraftHeader from "../CourseDraftHeader.tsx";
import CurriculumSection from "./CurriculumSection.tsx";

// --- Interfaces ---
export interface Lesson {
	id: string;
	title: string;
	order?: number;
}
export interface Section {
	id: string;
	title: string;
}
export interface CurriculumItem {
	id: string;
	class: "section" | "lesson";
}
export interface Curriculum {
	curriculumItems: CurriculumItem[];
	sectionDict: Record<string, Section>;
	lessonDict: Record<string, Lesson>;
}

const CourseDraftCurriculum = () => {
	const { courseId = "" } = useParams();
	const [curriculum, setCurriculum] = useState<Curriculum>({
		curriculumItems: [],
		sectionDict: {},
		lessonDict: {},
	});
	const [loading, setLoading] = useState(true);
	const [isAddingSection, setIsAddingSection] = useState(false);
	const [newSectionTitle, setNewSectionTitle] = useState("");

	// --- Fetch Data ---
	useEffect(() => {
		const fetchCurriculum = async () => {
			try {
				const response = await api.get(
					`/course-drafts/${courseId}/curriculum`,
				);
				const data = response.data;
				setCurriculum({
					curriculumItems: data.curriculumItems ?? [],
					sectionDict: data.sectionDict ?? {},
					lessonDict: data.lessonDict ?? {},
				});
			} catch (error) {
				console.error("Failed to fetch:", error);
			} finally {
				setLoading(false);
			}
		};
		fetchCurriculum();
	}, [courseId]);

	// --- Logic Xử lý Data ---
	const sectionsToRender = () => {
		const sections: Array<{ section: Section; lessons: Lesson[] }> = [];
		let currentSection: { section: Section; lessons: Lesson[] } | null =
			null;

		curriculum.curriculumItems.forEach((item) => {
			if (item.class === "section") {
				const s = curriculum.sectionDict[item.id] || {
					id: item.id,
					title: "Untitled",
				};
				currentSection = { section: s, lessons: [] };
				sections.push(currentSection);
			} else if (item.class === "lesson" && currentSection) {
				const lesson = curriculum.lessonDict[item.id];
				if (lesson) currentSection.lessons.push(lesson);
			}
		});
		return sections;
	};

	// --- API Handlers ---
	const handleAddSection = async () => {
		if (!newSectionTitle.trim()) return;
		try {
			const response = await api.post(
				`/course-drafts/${courseId}/curriculum/sections`,
				{ title: newSectionTitle },
			);
			const newSection: Section = response.data;
			setCurriculum((prev) => ({
				...prev,
				curriculumItems: [
					...prev.curriculumItems,
					{ id: newSection.id, class: "section" },
				],
				sectionDict: {
					...prev.sectionDict,
					[newSection.id]: newSection,
				},
			}));
			setNewSectionTitle("");
			setIsAddingSection(false);
		} catch (e) {
			console.error(e);
		}
	};

	const handleAddLesson = async (sectionId: string, title: string) => {
		try {
			const response = await api.post(
				`/course-drafts/${courseId}/curriculum/lessons`,
				{ title },
			);
			const newLesson: Lesson = response.data;

			setCurriculum((prev) => {
				const items = [...prev.curriculumItems];
				const sIdx = items.findIndex(
					(it) => it.class === "section" && it.id === sectionId,
				);
				let insertIdx = sIdx + 1;
				while (
					insertIdx < items.length &&
					items[insertIdx].class === "lesson"
				)
					insertIdx++;

				items.splice(insertIdx, 0, {
					id: newLesson.id,
					class: "lesson",
				});
				return {
					...prev,
					curriculumItems: items,
					lessonDict: {
						...prev.lessonDict,
						[newLesson.id]: newLesson,
					},
				};
			});
		} catch (e) {
			console.error(e);
		}
	};

	if (loading)
		return (
			<div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-[#0b1120]">
				<Loader2 className="h-8 w-8 animate-spin text-primary" />
			</div>
		);

	return (
		<main className="flex-1 overflow-y-auto pt-12 bg-slate-50 dark:bg-[#0b1120] pb-20">
			<div className="max-w-5xl mx-auto flex flex-col gap-8 px-4">
				<CourseDraftHeader
					title="Course Curriculum"
					description="Organize your sections and lessons."
					needSaveButton={false} // Ẩn nút Save ở header vì chúng ta sẽ lưu từng phần riêng biệt
				/>

				<div className="flex flex-col gap-6">
					{sectionsToRender().map((item, index) => (
						<CurriculumSection
							key={item.section.id}
							section={item.section}
							lessons={item.lessons}
							order={index + 1}
							onAddLesson={handleAddLesson}
						/>
					))}

					{/* Add Section UI */}
					{isAddingSection ? (
						<div className="bg-white dark:bg-slate-900 border-2 border-primary rounded-xl p-6 flex flex-col gap-4 shadow-lg animate-in slide-in-from-bottom-2">
							<input
								autoFocus
								className="w-full bg-transparent border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
								placeholder="New Section Title"
								value={newSectionTitle}
								onChange={(e) =>
									setNewSectionTitle(e.target.value)
								}
								onKeyDown={(e) =>
									e.key === "Enter"
										? handleAddSection()
										: e.key === "Escape" &&
											setIsAddingSection(false)
								}
							/>
							<div className="flex justify-end gap-3">
								<button
									onClick={() => setIsAddingSection(false)}
									className="px-6 py-2 text-slate-500 font-bold"
								>
									Cancel
								</button>
								<button
									onClick={handleAddSection}
									className="px-6 py-2 rounded-lg font-bold text-white bg-primary hover:bg-primary/90 transition-all"
								>
									Save Section
								</button>
							</div>
						</div>
					) : (
						<button
							onClick={() => setIsAddingSection(true)}
							className="flex items-center justify-center gap-2 w-full py-5 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-slate-500 font-bold hover:border-primary hover:text-primary transition-all group"
						>
							<PlusSquare className="w-6 h-6 group-hover:scale-110 transition-transform" />
							<span>Add New Section</span>
						</button>
					)}
				</div>
			</div>
		</main>
	);
};

export default CourseDraftCurriculum;
