import React, { useState } from "react";
import {
	ChevronDown,
	ChevronRight,
	Video,
	HelpCircle,
	ArrowLeft,
	PlusCircle,
} from "lucide-react";
import type { Chapter } from "@/features/common/types/course";

export type NewLessonKind = "lecture" | "quiz";

interface ChapterProps {
	chapter: Chapter;
	order: number;
    isExpanded: boolean;
    onToggle: () => void;
	onAddLesson: (
		kind: NewLessonKind,
		title: string,
		description?: string,
	) => Promise<void>;
    children?: React.ReactNode;
}

type AddPanel = "closed" | "pickType" | "lectureForm" | "quizForm";

const CurriculumChapter = ({
	chapter,
	order,
    isExpanded,
    onToggle,
	onAddLesson,
    children
}: ChapterProps) => {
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
		<div className="flex flex-col">
			<div className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-800/50 group">
				<div className="flex items-center gap-3 flex-1">
					<div className="flex items-baseline gap-2 overflow-hidden min-w-0 ml-4">
						<span className="text-xs font-black text-blue-500 uppercase tracking-widest whitespace-nowrap shrink-0">
							Section {order}:
						</span>
						<h3 className={`font-black text-base truncate ${chapter.isDeleted ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>
							{chapter.title}
						</h3>
                        {chapter.isPendingUpdate && !chapter.isDeleted && (
                            <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded shrink-0">NEW</span>
                        )}
                        {chapter.isDeleted && (
                            <span className="text-[10px] font-bold bg-red-100 text-red-700 px-1.5 py-0.5 rounded shrink-0">DELETED</span>
                        )}
					</div>
				</div>

				<button
					type="button"
					onClick={onToggle}
					className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-none transition-all text-slate-400"
				>
					{isExpanded ? (
						<ChevronDown className="w-5 h-5" />
					) : (
						<ChevronRight className="w-5 h-5" />
					)}
				</button>
			</div>

            {isExpanded && (
                <div className="flex flex-col">
                    {children}
                    
                    <div className="px-4 pb-4">
                        {addPanel !== "closed" ? (
                            <div className="mt-2 p-5 border-2 border-blue-100 dark:border-slate-700 rounded-none bg-white dark:bg-slate-900 flex flex-col gap-4 shadow-xl shadow-blue-500/5">
                                {addPanel === "pickType" && (
                                    <>
                                        <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">
                                            New curriculum item
                                        </p>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setAddPanel("lectureForm")}
                                                className="flex-1 flex items-center gap-2 px-4 py-3 rounded-none border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/30 transition-all group"
                                            >
                                                <Video className="w-4 h-4 text-blue-500" />
                                                <span className="text-xs font-bold">Lecture</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setAddPanel("quizForm")}
                                                className="flex-1 flex items-center gap-2 px-4 py-3 rounded-none border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/30 transition-all group"
                                            >
                                                <HelpCircle className="w-4 h-4 text-blue-500" />
                                                <span className="text-xs font-bold">Quiz</span>
                                            </button>
                                        </div>
                                        <div className="flex justify-end">
                                            <button
                                                type="button"
                                                onClick={resetAddPanel}
                                                className="text-[10px] font-black text-slate-400 hover:text-red-500 px-3 py-1 uppercase tracking-tighter"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </>
                                )}

                                {addPanel === "lectureForm" && (
                                    <div className="space-y-4 animate-in slide-in-from-left-2 duration-300">
                                        <button type="button" onClick={() => setAddPanel("pickType")} className="flex items-center gap-1 text-[10px] font-black text-blue-400 hover:text-blue-600 uppercase tracking-tighter"><ArrowLeft className="w-3 h-3" /> Back</button>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lecture Title</label>
                                            <input autoFocus className="w-full bg-slate-50 dark:bg-slate-800 border-b-2 border-blue-100 focus:border-blue-600 px-3 py-2 outline-none font-bold text-sm" placeholder="e.g. Introduction" value={lectureTitle} onChange={(e) => setLectureTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && void handleAddLecture()} />
                                        </div>
                                        <div className="flex justify-end gap-3">
                                            <button type="button" onClick={resetAddPanel} className="text-[10px] font-black text-slate-400 px-3 py-1 uppercase tracking-tighter">Cancel</button>
                                            <button type="button" onClick={() => void handleAddLecture()} className="bg-blue-600 text-white px-6 py-2 rounded-none text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all">Add Lecture</button>
                                        </div>
                                    </div>
                                )}

                                {addPanel === "quizForm" && (
                                    <div className="space-y-4 animate-in slide-in-from-left-2 duration-300">
                                        <button type="button" onClick={() => setAddPanel("pickType")} className="flex items-center gap-1 text-[10px] font-black text-blue-400 hover:text-blue-600 uppercase tracking-tighter"><ArrowLeft className="w-3 h-3" /> Back</button>
                                        <div className="space-y-3">
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quiz Title</label>
                                                <input autoFocus className="w-full bg-slate-50 dark:bg-slate-800 border-b-2 border-blue-100 focus:border-blue-600 px-3 py-2 outline-none font-bold text-sm" placeholder="e.g. Chapter 1 Check" value={quizTitle} onChange={(e) => quizTitle(e.target.value)} />
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Description</label>
                                                <textarea className="w-full min-h-[80px] bg-slate-50 dark:bg-slate-800 border-b-2 border-blue-100 focus:border-blue-600 px-3 py-2 outline-none font-medium text-sm resize-none" placeholder="What will students learn?" value={quizDescription} onChange={(e) => setQuizDescription(e.target.value)} />
                                            </div>
                                        </div>
                                        <div className="flex justify-end gap-3">
                                            <button type="button" onClick={resetAddPanel} className="text-[10px] font-black text-slate-400 px-3 py-1 uppercase tracking-tighter">Cancel</button>
                                            <button type="button" onClick={() => void handleAddQuiz()} className="bg-blue-600 text-white px-6 py-2 rounded-none text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all">Add Quiz</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setAddPanel("pickType")}
                                className="flex items-center gap-2 px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-none text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all group mt-4"
                            >
                                <PlusCircle className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Add Content</span>
                            </button>
                        )}
                    </div>
                </div>
            )}

		</div>
	);
};

export default CurriculumChapter;
