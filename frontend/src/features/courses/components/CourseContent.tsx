import { useMemo, useState, useEffect } from "react";
import { Plus, Minus, X } from "lucide-react";
import {
	buildCurriculumTree,
	type Chapter,
	type Lecture,
	type Quiz,
	type FlatCurriculumItem,
	CurriculumItemClass,
} from "@/features/common/types/course";
import { cn } from "@/shared/lib/utils";

function formatDurationSeconds(totalSeconds: number): string {
	if (
		totalSeconds == null ||
		!Number.isFinite(totalSeconds) ||
		totalSeconds < 0
	) {
		return "0:00";
	}
	const s = Math.floor(totalSeconds % 60);
	const m = Math.floor((totalSeconds / 60) % 60);
	const h = Math.floor(totalSeconds / 3600);
	if (h > 0) {
		return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
	}
	return `${m}:${String(s).padStart(2, "0")}`;
}

function chapterStats(chapter: Chapter): {
	lectureCount: number;
	durationSec: number;
} {
	let lectureCount = 0;
	let durationSec = 0;
	for (const child of chapter.children) {
		if (child.class === CurriculumItemClass.LECTURE) {
			lectureCount += 1;
			durationSec += (child as Lecture).asset?.timeEstimation ?? 0;
		}
		if (child.class === CurriculumItemClass.QUIZ) {
			const q = child as Quiz;
			durationSec += (q.durationInMinutes ?? 0) * 60;
		}
	}
	return { lectureCount, durationSec };
}

type CourseContentProps = {
	flatItems: FlatCurriculumItem[];
	loading: boolean;
	activeLectureId: number;
	onSelectLecture: (lectureId: number) => void;
	onSelectQuiz?: (quizId: number) => void;
	onToggleTheater?: () => void;
	showCloseButton?: boolean;
};

const CourseContent: React.FC<CourseContentProps> = ({
	flatItems,
	loading,
	activeLectureId,
	onSelectLecture,
	onSelectQuiz,
	onToggleTheater,
	showCloseButton = true,
}) => {
	const chapters = useMemo(() => buildCurriculumTree(flatItems), [flatItems]);

	const [openChapterIds, setOpenChapterIds] = useState<number[]>(() =>
		chapters.map((c) => c.id),
	);

	useEffect(() => {
		const tree = buildCurriculumTree(flatItems);
		setOpenChapterIds(tree.map((c) => c.id));
	}, [flatItems]);

	const toggleChapter = (id: number): void => {
		setOpenChapterIds((prev) =>
			prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
		);
	};

	const expandAll = () => setOpenChapterIds(chapters.map((c) => c.id));
	const collapseAll = () => setOpenChapterIds([]);
	const isAllExpanded =
		chapters.length > 0 && openChapterIds.length === chapters.length;

	if (loading) {
		return (
			<div className="flex min-h-[200px] w-full items-center justify-center">
				<span className="material-symbols-outlined animate-spin text-primary text-3xl">
					sync
				</span>
			</div>
		);
	}

	return (
		<div className="w-full max-w-none flex flex-col h-full bg-white dark:bg-transparent overflow-hidden">
			{/* Header Area */}
			<div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#1c1d1f]">
				<h3 className="font-lexend text-sm font-bold text-slate-900 dark:text-white">
					Course content
				</h3>
				<div className="flex items-center gap-1">
					{/* Expand/Collapse All Icon */}
					<button
						type="button"
						onClick={isAllExpanded ? collapseAll : expandAll}
						title={isAllExpanded ? "Collapse all" : "Expand all"}
						className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 dark:text-white/60 transition-colors"
					>
						{isAllExpanded ? <Minus size={18} /> : <Plus size={18} />}
					</button>

					{/* Close Icon (Toggles Theater Mode) */}
					{showCloseButton && (
						<button
							onClick={onToggleTheater}
							className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 dark:text-white/60 transition-colors"
						>
							<X size={18} />
						</button>
					)}
				</div>
			</div>

			{/* Chapters List */}
			<div className="flex-1 overflow-y-auto no-scrollbar bg-white dark:bg-transparent">
				{chapters.map((chapter, index) => {
					const isOpen = openChapterIds.includes(chapter.id);
					const { lectureCount, durationSec } = chapterStats(chapter);

					return (
						<div
							key={chapter.id}
							className="border-b border-slate-100 dark:border-white/10"
						>
							<button
								type="button"
								onClick={() => toggleChapter(chapter.id)}
								className="flex w-full items-center justify-between px-4 py-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5 transition-colors list-none"
							>
								<div className="flex items-center gap-3">
									<div className="flex flex-col text-left">
										<h3 className="font-bold text-slate-900 dark:text-white font-lexend text-sm tracking-tight">
											Section {index + 1}: {chapter.title}
										</h3>
										<p className="text-[10px] text-slate-500 mt-0.5 font-medium uppercase">
											{lectureCount} Lessons •{" "}
											{Math.round(durationSec / 60)} min
										</p>
									</div>
								</div>
								<span
									className={cn(
										"material-symbols-outlined text-slate-400 transition-transform duration-300",
										isOpen ? "rotate-180" : "",
									)}
								>
									expand_more
								</span>
							</button>

							<div
								className={cn(
									"overflow-hidden bg-slate-50/30 dark:bg-white/5 transition-all duration-300 ease-in-out px-0",
									isOpen ? "max-h-[5000px]" : "max-h-0",
								)}
							>
								{chapter.children.map((child, lIdx) => {
									if (
										child.class ===
										CurriculumItemClass.LECTURE
									) {
										const lec = child as Lecture;
										const isActive =
											activeLectureId === lec.id;
										return (
											<div
												key={lec.id}
												className={cn(
													"flex items-center justify-between px-4 py-3 transition-all group/item cursor-pointer border-l-4",
													isActive
														? "bg-primary/5 border-primary"
														: "hover:bg-white dark:hover:bg-white/10 border-transparent",
												)}
												onClick={() =>
													onSelectLecture(lec.id)
												}
											>
												<div className="flex items-center gap-3">
													<span
														className={cn(
															"material-symbols-outlined text-xl transition-all",
															isActive
																? "text-primary"
																: "text-slate-400 group-hover/item:text-primary",
														)}
														style={{
															fontVariationSettings:
																isActive
																	? "'FILL' 1"
																	: "'FILL' 0",
														}}
													>
														play_circle
													</span>
													<div className="flex flex-col">
														<p
															className={cn(
																"text-xs font-medium leading-tight",
																isActive
																	? "text-primary font-bold"
																	: "text-slate-700 dark:text-slate-300 group-hover/item:text-slate-900 dark:group-hover/item:text-white",
															)}
														>
															{lIdx + 1}.{" "}
															{lec.title}
														</p>
														<p className="text-[10px] text-slate-500 font-medium mt-1">
															{formatDurationSeconds(
																lec.asset
																	?.timeEstimation ??
																	0,
															)}
														</p>
													</div>
												</div>
											</div>
										);
									}
									if (
										child.class === CurriculumItemClass.QUIZ
									) {
										const q = child as Quiz;
										return (
											<div
												key={q.id}
												className="flex items-center justify-between px-4 py-3 hover:bg-white dark:hover:bg-white/10 transition-all group/item cursor-pointer border-l-4 border-transparent"
												onClick={() =>
													onSelectQuiz?.(q.id)
												}
											>
												<div className="flex items-center gap-3">
													<span className="material-symbols-outlined text-xl text-slate-400 group-hover/item:text-primary">
														help
													</span>
													<div className="flex flex-col">
														<span className="text-xs font-medium text-slate-700 dark:text-slate-300">
															Quiz: {q.title}
														</span>
														<p className="text-[10px] text-slate-500 font-medium mt-1">
															{q.durationInMinutes ??
																0}{" "}
															min
														</p>
													</div>
												</div>
											</div>
										);
									}
									return null;
								})}
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
};

export default CourseContent;
