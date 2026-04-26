import { useMemo, useState, useEffect } from "react";
import { ChevronDown, PlayCircle, Loader2, X, HelpCircle } from "lucide-react";
import {
	buildCurriculumTree,
	type Chapter,
	type Lecture,
	type Quiz,
	type FlatCurriculumItem,
	CurriculumItemClass,
} from "@/types/course";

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

function formatTotalCourseLength(totalSeconds: number): string {
	if (!totalSeconds || totalSeconds < 60) {
		return `${Math.max(0, Math.round(totalSeconds || 0))}s`;
	}
	const h = Math.floor(totalSeconds / 3600);
	const m = Math.floor((totalSeconds % 3600) / 60);
	if (h > 0) return `${h}h ${m}m`;
	return `${m} min`;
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

function totalCourseStats(chapters: Chapter[]): {
	sections: number;
	durationSec: number;
} {
	let durationSec = 0;
	for (const ch of chapters) {
		durationSec += chapterStats(ch).durationSec;
	}
	return { sections: chapters.length, durationSec };
}

type CourseContentProps = {
	flatItems: FlatCurriculumItem[];
	loading: boolean;
	activeLectureId: number;
	onSelectLecture: (lectureId: number) => void;
	onSelectQuiz?: (quizId: number) => void;
	onClose?: () => void;
};

const CourseContent: React.FC<CourseContentProps> = ({
	flatItems,
	loading,
	activeLectureId,
	onSelectLecture,
	onSelectQuiz,
	onClose,
}) => {
	const chapters = useMemo(() => buildCurriculumTree(flatItems), [flatItems]);

	// Initialize all chapters as open by default
	const [openChapterIds, setOpenChapterIds] = useState<number[]>(() => 
		chapters.map((c) => c.id)
	);

	// Reset open chapters if the course changes
	useEffect(() => {
		setOpenChapterIds(chapters.map((c) => c.id));
	}, [chapters]);

	const summary = useMemo(() => totalCourseStats(chapters), [chapters]);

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
				<Loader2 className="h-8 w-8 animate-spin text-primary" />
			</div>
		);
	}

	return (
		<div className="w-full max-w-none">
			<div className="mb-4 flex items-center justify-end px-2 pt-3">
				<div className="flex items-center gap-4">
					<button
						type="button"
						onClick={isAllExpanded ? collapseAll : expandAll}
						className="text-sm font-bold text-primary transition-colors hover:text-primary-dark"
					>
						{isAllExpanded ? "Collapse all" : "Expand all"}
					</button>
					{onClose && (
						<button
							type="button"
							onClick={onClose}
							className="rounded-full p-1 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
						>
							<X
								size={24}
								className="text-slate-500 dark:text-slate-400"
							/>
						</button>
					)}
				</div>
			</div>

			<div className="divide-y divide-slate-200 overflow-hidden dark:divide-slate-700">
				{chapters.map((chapter) => {
					const isOpen = openChapterIds.includes(chapter.id);
					const { lectureCount, durationSec } = chapterStats(chapter);

					return (
						<div
							key={chapter.id}
							className="bg-slate-50 dark:bg-slate-900/40"
						>
							<button
								type="button"
								onClick={() => toggleChapter(chapter.id)}
								className="flex w-full cursor-pointer items-center justify-between p-4 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80"
							>
								<div className="flex min-w-0 items-center gap-3">
									<ChevronDown
										size={20}
										className={`shrink-0 text-slate-500 transition-transform duration-300 dark:text-slate-400 ${isOpen ? "rotate-180" : ""}`}
									/>
									<span className="truncate font-bold text-slate-900 dark:text-white">
										{chapter.title}
									</span>
								</div>
								<span className="ml-2 hidden shrink-0 text-sm text-slate-600 dark:text-slate-400 sm:block">
									{lectureCount} lectures •{" "}
									{formatDurationSeconds(durationSec)}
								</span>
							</button>

							<div
								className={`overflow-hidden bg-white transition-all duration-300 ease-in-out dark:bg-[#111418] ${
									isOpen
										? "max-h-[2000px] border-t border-slate-200 dark:border-slate-700"
										: "max-h-0"
								}`}
							>
								<div className="py-2">
									{chapter.children.map((child) => {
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
													className={`group/item flex cursor-pointer items-center justify-between px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
														isActive
															? "bg-primary/10 dark:bg-primary/20"
															: ""
													}`}
													onClick={() =>
														onSelectLecture(lec.id)
													}
												>
													<div className="flex min-w-0 items-center gap-3">
														<PlayCircle
															size={18}
															className="shrink-0 text-slate-400 group-hover/item:text-primary dark:text-slate-500"
														/>
														<span
															className={`truncate text-sm ${
																lec.isPreview
																	? "font-medium text-primary underline"
																	: "text-slate-700 dark:text-slate-300"
															}`}
														>
															{lec.title}
														</span>
													</div>
													<div className="flex shrink-0 items-center gap-4">
														{lec.isPreview && (
															<span className="rounded-none bg-primary/10 px-2 py-0.5 text-[10px] font-extrabold uppercase text-primary">
																Preview
															</span>
														)}
														<span className="text-sm text-slate-500 dark:text-slate-400">
															{formatDurationSeconds(
																lec.asset
																	?.timeEstimation ??
																	0,
															)}
														</span>
													</div>
												</div>
											);
										}
										if (
											child.class ===
											CurriculumItemClass.QUIZ
										) {
											const q = child as Quiz;
											return (
												<div
													key={q.id}
													className="group/item flex cursor-pointer items-center justify-between px-4 py-3 hover:bg-violet-50 dark:hover:bg-violet-900/10 transition-all"
													onClick={() =>
														onSelectQuiz?.(q.id)
													}
												>
													<div className="flex min-w-0 items-center gap-3">
														<HelpCircle
															size={18}
															className="shrink-0 text-violet-400 group-hover/item:text-violet-600 dark:text-violet-500"
														/>
														<span className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">
															Quiz: {q.title}
														</span>
													</div>
													<span className="text-sm text-slate-500 dark:text-slate-400">
														{q.durationInMinutes ??
															0}{" "}
														min
													</span>
												</div>
											);
										}
										return null;
									})}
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
