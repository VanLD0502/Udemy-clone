import React, { useState } from "react";
import {
	GripVertical,
	PlusCircle,
	ChevronDown,
	ChevronRight,
	Video,
	HelpCircle,
	ArrowLeft,
} from "lucide-react";
import CurriculumLesson from "./CurriculumLesson";
import type { Chapter, Lecture } from "@/types/course";

export type NewLessonKind = "lecture" | "quiz";

interface ChapterProps {
	chapter: Chapter;
	lectures: Lecture[];
	order: number;
	onAddLesson: (
		kind: NewLessonKind,
		title: string,
		description?: string,
	) => Promise<void>;
}

type AddPanel = "closed" | "pickType" | "lectureForm" | "quizForm";

const CurriculumChapter = ({
	chapter,
	lectures,
	order,
	onAddLesson,
}: ChapterProps) => {
	const [isExpanded, setIsExpanded] = useState(true);
	const [addPanel, setAddPanel] = useState<AddPanel>("closed");

	const [lectureTitle, setLectureTitle] = useState("");
	const [quizTitle, setQuizTitle] = useState("");
	const [quizDescription, setQuizDescription] = useState("");

	const resetAddPanel = () => {
		setAddPanel("closed");
		setLectureTitle("");
		setQuizTitle("");
		setQuizDescription("");
	};

	const handleAddLecture = async () => {
		const t = lectureTitle.trim();
		if (!t) return;
		await onAddLesson("lecture", t);
		resetAddPanel();
	};

	const handleAddQuiz = async () => {
		const t = quizTitle.trim();
		if (!t) return;
		await onAddLesson("quiz", t, quizDescription.trim() || undefined);
		resetAddPanel();
	};

	return (
		<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
			<div className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 group">
				<div className="flex items-center gap-3 flex-1">
					<GripVertical className="w-5 h-5 text-slate-400 cursor-move shrink-0" />

					<div className="flex items-baseline gap-2 overflow-hidden min-w-0">
						<span className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap shrink-0">
							Section {order}:
						</span>
						<h3 className="font-bold text-lg text-slate-700 dark:text-slate-100 truncate">
							{chapter.title}
						</h3>
					</div>
				</div>

				<button
					type="button"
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

			{isExpanded && (
				<div className="p-4 flex flex-col gap-3 animate-in fade-in duration-300">
					{lectures.map((lecture, index) => (
						<CurriculumLesson
							key={lecture.id}
							lecture={lecture}
							order={index + 1}
							lessonKind={
								(lecture as Lecture & { kind?: NewLessonKind })
									.kind ?? "lecture"
							}
						/>
					))}

					<div className="pl-0">
						{addPanel !== "closed" ? (
							<div className="mt-2 p-4 border-2 border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 flex flex-col gap-4">
								{addPanel === "pickType" && (
									<>
										<p className="text-sm font-bold text-slate-700 dark:text-slate-200">
											New lesson
										</p>
										<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
											<button
												type="button"
												onClick={() =>
													setAddPanel("lectureForm")
												}
												className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all text-center group"
											>
												<Video className="w-8 h-8 text-slate-700 dark:text-slate-200 mb-2 group-hover:scale-105 transition-transform" />
												<span className="text-sm font-bold text-slate-800 dark:text-slate-100">
													Lecture
												</span>
												<span className="text-xs text-slate-500 mt-1">
													Video, bài giảng
												</span>
											</button>
											<button
												type="button"
												onClick={() =>
													setAddPanel("quizForm")
												}
												className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-violet-200 dark:border-violet-900/60 bg-violet-50/50 dark:bg-violet-950/20 hover:border-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/40 transition-all text-center group"
											>
												<HelpCircle className="w-8 h-8 text-violet-700 dark:text-violet-300 mb-2 group-hover:scale-105 transition-transform" />
												<span className="text-sm font-bold text-violet-900 dark:text-violet-100">
													Quiz
												</span>
												<span className="text-xs text-violet-700/80 dark:text-violet-300/80 mt-1">
													Câu hỏi trắc nghiệm
												</span>
											</button>
										</div>
										<div className="flex justify-end">
											<button
												type="button"
												onClick={resetAddPanel}
												className="text-sm font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 px-3 py-1"
											>
												Cancel
											</button>
										</div>
									</>
								)}

								{addPanel === "lectureForm" && (
									<>
										<button
											type="button"
											onClick={() => {
												setAddPanel("pickType");
												setLectureTitle("");
											}}
											className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 w-fit"
										>
											<ArrowLeft className="w-4 h-4" />
											Back
										</button>
										<label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
											Lecture title
										</label>
										<input
											autoFocus
											className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary font-medium"
											placeholder="e.g. Introduction"
											value={lectureTitle}
											onChange={(e) =>
												setLectureTitle(e.target.value)
											}
											onKeyDown={(e) => {
												if (e.key === "Enter")
													void handleAddLecture();
											}}
										/>
										<div className="flex justify-end gap-2 text-sm">
											<button
												type="button"
												onClick={resetAddPanel}
												className="font-bold text-slate-500 hover:text-slate-700 px-3 py-1"
											>
												Cancel
											</button>
											<button
												type="button"
												onClick={() =>
													void handleAddLecture()
												}
												className="font-bold bg-primary text-white px-4 py-2 rounded-lg shadow-sm hover:bg-primary/90 transition-colors"
											>
												Add lecture
											</button>
										</div>
									</>
								)}

								{addPanel === "quizForm" && (
									<>
										<button
											type="button"
											onClick={() => {
												setAddPanel("pickType");
												setQuizTitle("");
												setQuizDescription("");
											}}
											className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 w-fit"
										>
											<ArrowLeft className="w-4 h-4" />
											Back
										</button>
										<label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
											Quiz title
										</label>
										<input
											autoFocus
											className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-violet-500/40 font-medium"
											placeholder="e.g. Chapter 1 check"
											value={quizTitle}
											onChange={(e) =>
												setQuizTitle(e.target.value)
											}
										/>
										<label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
											Description
										</label>
										<textarea
											className="w-full min-h-[100px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-violet-500/40 font-medium resize-y"
											placeholder="Instructions for students..."
											value={quizDescription}
											onChange={(e) =>
												setQuizDescription(
													e.target.value,
												)
											}
										/>
										<div className="flex justify-end gap-2 text-sm">
											<button
												type="button"
												onClick={resetAddPanel}
												className="font-bold text-slate-500 hover:text-slate-700 px-3 py-1"
											>
												Cancel
											</button>
											<button
												type="button"
												onClick={() =>
													void handleAddQuiz()
												}
												className="font-bold bg-violet-600 text-white px-4 py-2 rounded-lg shadow-sm hover:bg-violet-700 transition-colors"
											>
												Add quiz
											</button>
										</div>
									</>
								)}
							</div>
						) : (
							<button
								type="button"
								onClick={() => setAddPanel("pickType")}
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

export default CurriculumChapter;
