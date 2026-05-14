import { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
	PlusSquare,
	Loader2,
	Eye,
	GripVertical,
	Calendar,
	Lock,
	Link,
	ExternalLink,
	ShieldAlert,
} from "lucide-react";
import api from "@/shared/lib/axios";
import CourseEditHeader from "../components/Utils/CourseEditHeader";
import { type Chapter, type FlatCurriculumItem } from "@/features/common/types/course";
import CurriculumChapter, {
	type NewLessonKind,
} from "../components/Curriculum/CurriculumChapter";
import CurriculumLesson from "../components/Curriculum/CurriculumLesson";
import CurriculumAddContent from "../components/Curriculum/CurriculumAddContent";
import { toast } from "sonner";
import { CurriculumProvider } from "@/shared/contexts/curriculumContext";
import { useFormStore } from "@/features/common";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

// Dnd Kit Imports
import {
	DndContext,
	closestCenter,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
	DragOverlay,
	type DragStartEvent,
	type DragEndEvent,
} from "@dnd-kit/core";
import {
	arrayMove,
	SortableContext,
	sortableKeyboardCoordinates,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableCurriculumItem } from "../components/Curriculum/SortableCurriculumItem";
import { cn } from "@/shared/lib/utils";
import React from "react";

const CourseCurriculumPage = () => {
	const { courseId = "" } = useParams();
	const navigate = useNavigate();
	const [curriculumItems, setCurriculumItems] = useState<
		FlatCurriculumItem[]
	>([]);
	const [loading, setLoading] = useState(true);
	const [isSyncing, setIsSyncing] = useState(false);
	const [isAddingChapter, setIsAddingChapter] = useState(false);
	const [newChapterTitle, setNewChapterTitle] = useState("");
	const [collapsedChapterIds, setCollapsedChapterIds] = useState<Set<number>>(
		new Set(),
	);
	const { setCustomAction } = useFormStore();
	const [course, setCourse] = useState<any>(null);

	// Maintenance State
	const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
	const [maintenanceDate, setMaintenanceDate] = useState("");
	const [maintenanceTime, setMaintenanceTime] = useState("00:00");
	const [isScheduling, setIsScheduling] = useState(false);

	const isMaintenanceScheduled = useMemo(() => {
		return !!course?.maintenanceStartTime;
	}, [course]);

	// DnD State
	const [activeId, setActiveId] = useState<string | null>(null);

	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		}),
	);

	useEffect(() => {
		if (loading) return;
		const firstLecture = curriculumItems.find(
			(item) => item.class === "lecture",
		);
		if (firstLecture == undefined) return;
		setCustomAction({
			label: "Preview",
			onClick: () =>
				window.open(
					`/courses/${courseId}/preview/lecture/${firstLecture.id}`,
					"_blank",
				),
			icon: Eye,
		});
		return () => setCustomAction(null);
	}, [courseId, setCustomAction, loading, curriculumItems]);

	const uploadCurriculumOrder = async (items: FlatCurriculumItem[]) => {
		setIsSyncing(true);
		try {
			const requestData = items.map((item) => ({
				id: item.id,
				class: item.class,
			}));
			await api.put(
				`/courses/${courseId}/instructor-curriculum-items`,
				requestData,
			);
			return true;
		} catch (error: any) {
			toast.error(
				error.response?.data?.message || "Failed to sync curriculum.",
			);
			return false;
		} finally {
			setIsSyncing(false);
		}
	};

	const expandAll = () => {
		setCollapsedChapterIds(new Set());
	};

	const collapseAll = () => {
		const allChapterIds = curriculumItems
			.filter((i) => i.class === "chapter")
			.map((i) => i.id);
		setCollapsedChapterIds(new Set(allChapterIds));
	};

	useEffect(() => {
		const fetchData = async () => {
			try {
				const [curriculumRes, courseRes] = await Promise.allSettled([
					api.get(`/courses/${courseId}/curriculum-items`),
					api.get(`/courses/${courseId}`),
				]);

				if (curriculumRes.status === "fulfilled") {
					setCurriculumItems(curriculumRes.value.data || []);
				} else {
					console.error(
						"Failed to fetch curriculum:",
						curriculumRes.reason,
					);
					if (curriculumRes.reason.response?.status === 403)
						navigate("/forbidden");
				}

				if (courseRes.status === "fulfilled") {
					setCourse(courseRes.value.data);
				} else {
					console.error(
						"Failed to fetch course details:",
						courseRes.reason,
					);
				}

				// Default all chapters to collapsed if we have items
				if (curriculumRes.status === "fulfilled") {
					const items = curriculumRes.value.data || [];
					const chapters = items
						.filter((i: any) => i.class === "chapter")
						.map((i: any) => i.id);
					setCollapsedChapterIds(new Set(chapters));
				}
			} catch (error) {
				console.error("Unexpected error during fetch:", error);
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, [courseId, navigate]);

	const handleAddChapter = async () => {
		if (!newChapterTitle.trim()) return;
		try {
			const response = await api.post(`/courses/${courseId}/chapters`, {
				title: newChapterTitle,
			});
			const updatedItems = [
				...curriculumItems,
				{ ...response.data, class: "chapter" },
			];
			setCurriculumItems(updatedItems as FlatCurriculumItem[]);
			uploadCurriculumOrder(updatedItems as FlatCurriculumItem[]);
			setNewChapterTitle("");
			setIsAddingChapter(false);
		} catch (e) {
			console.error(e);
		}
	};

	const handleAddLesson = async (
		kind: NewLessonKind,
		title: string,
		description?: string,
	) => {
		try {
			let newItem: any;
			if (kind === "lecture") {
				const res = await api.post(`/courses/${courseId}/lectures`, {
					title,
				});
				newItem = { ...res.data, class: "lecture" };
			} else {
				const res = await api.post("/quiz", {
					courseId: parseInt(courseId),
					title,
					description: description || "",
				});
				newItem = {
					id: res.data.data,
					title,
					description: description || "",
					class: "quiz",
					courseId: parseInt(courseId),
				};
			}
			const updatedItems = [...curriculumItems, newItem];
			setCurriculumItems(updatedItems as FlatCurriculumItem[]);
			uploadCurriculumOrder(updatedItems as FlatCurriculumItem[]);
			toast.success("Lesson added!");
		} catch (error) {
			toast.error("Failed to add lesson.");
		}
	};

	const toggleChapter = (chapterId: number) => {
		setCollapsedChapterIds((prev) => {
			const next = new Set(prev);
			if (next.has(chapterId)) next.delete(chapterId);
			else next.add(chapterId);
			return next;
		});
	};

	const handleDragStart = (event: DragStartEvent) => {
		setActiveId(event.active.id as string);
	};

	const handleDragEnd = async (event: DragEndEvent) => {
		const { active, over } = event;
		setActiveId(null);
		if (!over || active.id === over.id) return;

		const activeIndex = curriculumItems.findIndex(
			(i) => `${i.class}-${i.id}` === active.id,
		);
		const overIndex = curriculumItems.findIndex(
			(i) => `${i.class}-${i.id}` === over.id,
		);

		if (activeIndex === -1 || overIndex === -1) return;

		const activeItem = curriculumItems[activeIndex];
		const overItem = curriculumItems[overIndex];

		// NEW RULES:
		// 1. Chapters only swap with Chapters
		// 2. Lessons (Lecture/Quiz) swap with any other Lesson
		const isLesson = (item: FlatCurriculumItem) =>
			item.class === "lecture" || item.class === "quiz";

		const activeIsChapter = activeItem.class === "chapter";
		const overIsChapter = overItem.class === "chapter";
		const activeIsLesson = isLesson(activeItem);
		const overIsLesson = isLesson(overItem);

		// Prevent mixing Chapter and Lesson moves
		if (activeIsChapter && !overIsChapter) return;
		if (activeIsLesson && overIsChapter) {
			// Special case: if dragging lesson over a chapter, we COULD allow it to move to top of that chapter
			// But to keep it simple and strict as per user request, we'll return
			return;
		}

		let newOrder: FlatCurriculumItem[];

		if (activeIsChapter) {
			// Reordering Chapters: Move the whole group (chapter + its lessons)
			const groups: FlatCurriculumItem[][] = [];
			let currentGroup: FlatCurriculumItem[] = [];

			for (const item of curriculumItems) {
				if (item.class === "chapter") {
					if (currentGroup.length > 0) groups.push(currentGroup);
					currentGroup = [item];
				} else {
					currentGroup.push(item);
				}
			}
			if (currentGroup.length > 0) groups.push(currentGroup);

			const activeGroupIndex = groups.findIndex(
				(g) => `${g[0].class}-${g[0].id}` === active.id,
			);
			const overGroupIndex = groups.findIndex(
				(g) => `${g[0].class}-${g[0].id}` === over.id,
			);

			if (activeGroupIndex === -1 || overGroupIndex === -1) return;

			newOrder = arrayMove(
				groups,
				activeGroupIndex,
				overGroupIndex,
			).flat();
		} else {
			// Reordering Lessons: Simple swap in the flat list (Works across chapters!)
			newOrder = arrayMove(curriculumItems, activeIndex, overIndex);

			if (newOrder[0].class !== "chapter") {
				toast.error("Curriculum must start with a chapter!");
				return;
			}
		}

		// Check if order actually changed
		const isSame = newOrder.every(
			(item, idx) =>
				item.id === curriculumItems[idx].id &&
				item.class === curriculumItems[idx].class,
		);
		if (isSame) return;

		// Optimistic UI update
		setCurriculumItems(newOrder);

		const success = await uploadCurriculumOrder(newOrder);
		if (!success) {
			toast.error("Failed to sync with server. Please refresh.");
		} else {
			toast.success("Position updated!");
		}
	};

	const handleScheduleMaintenance = async () => {
		if (!maintenanceDate || !maintenanceTime) {
			toast.error("Vui lòng chọn ngày và giờ.");
			return;
		}

		const startDateTime = new Date(`${maintenanceDate}T${maintenanceTime}`);
		if (startDateTime < new Date(Date.now() + 12 * 60 * 60 * 1000)) {
			toast.error("Thời gian bắt đầu phải cách hiện tại ít nhất 12 giờ.");
			return;
		}

		setIsScheduling(true);
		try {
			await api.post(`/courses/${courseId}/schedule-curriculum-update`, {
				startTime: startDateTime,
			});
			toast.success("Đã lập lịch bảo trì thành công!");
			setCourse((prev: any) => ({
				...prev,
				maintenanceStartTime: startDateTime,
			}));
			setIsMaintenanceModalOpen(false);
		} catch (error: any) {
			toast.error(error.response?.data || "Lỗi khi lập lịch.");
		} finally {
			setIsScheduling(false);
		}
	};

	if (loading)
		return (
			<div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-[#0b1120]">
				<Loader2 className="h-8 w-8 animate-spin text-primary" />
			</div>
		);

	return (
		<CurriculumProvider
			items={curriculumItems}
			actions={{
				onReplaceAsset: (lectureId: number, asset: any) => {
					setCurriculumItems((prev) =>
						prev.map((item) =>
							item.id === lectureId && item.class === "lecture"
								? { ...item, asset: asset }
								: item,
						),
					);
				},
				onRemoveAsset: async (lectureId: number, assetId: number) => {
					try {
						await api.delete(
							`/courses/${courseId}/lectures/${lectureId}/remove-asset/${assetId}`,
						);
						setCurriculumItems((prev) =>
							prev.map((item) =>
								item.id === lectureId &&
								item.class === "lecture"
									? { ...item, asset: null }
									: item,
							),
						);
						toast.success("Asset removed.");
					} catch (error) {
						toast.error("Error.");
					}
				},
			}}
		>
			<main className="flex-1 overflow-y-auto pt-12 bg-slate-50 dark:bg-[#0b1120] pb-20">
				<div className="max-w-5xl mx-auto flex flex-col">
					{!isMaintenanceScheduled && (
						<div className="flex items-center justify-between mb-8">
							<CourseEditHeader
								title="Course Curriculum"
								description="Kéo thả bài học để thay đổi thứ tự chương hoặc bài học."
							/>
							<div className="flex items-center gap-3">
								<Button
									variant="outline"
									size="sm"
									onClick={expandAll}
									className="text-[10px] h-8 rounded-none border-slate-200 dark:border-slate-800 font-bold uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
								>
									Expand All
								</Button>
								<Button
									variant="outline"
									size="sm"
									onClick={collapseAll}
									className="text-[10px] h-8 rounded-none border-slate-200 dark:border-slate-800 font-bold uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
								>
									Collapse All
								</Button>
								<Dialog
									open={isMaintenanceModalOpen}
									onOpenChange={setIsMaintenanceModalOpen}
								>
									<DialogTrigger asChild>
										<Button
											variant="outline"
											size="sm"
											className="text-[10px] h-8 rounded-none border-amber-200 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-500 font-bold uppercase tracking-widest hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-all"
										>
											<Calendar
												size={14}
												className="mr-1.5"
											/>
											Lập lịch cập nhật
										</Button>
									</DialogTrigger>
									<DialogContent className="rounded-none border-2 border-slate-900 dark:border-slate-800 shadow-2xl p-0 overflow-hidden">
										<div className="bg-slate-900 dark:bg-slate-800 p-6 text-white">
											<DialogHeader>
												<DialogTitle className="font-lexend font-black text-2xl uppercase tracking-tighter text-white">
													Lập lịch cập nhật giáo trình
												</DialogTitle>
												<DialogDescription className="font-inter text-slate-400 py-2">
													Chọn thời gian bắt đầu quá
													trình cập nhật. Hệ thống sẽ
													phong ấn giáo trình để chuẩn
													bị nội dung.
												</DialogDescription>
											</DialogHeader>
										</div>
										<div className="p-8 space-y-8">
											<div className="space-y-6">
												<div className="grid grid-cols-4 items-center gap-4">
													<label className="text-right text-[10px] font-bold uppercase tracking-widest text-slate-400">
														Ngày bắt đầu
													</label>
													<input
														type="date"
														value={maintenanceDate}
														onChange={(e) =>
															setMaintenanceDate(
																e.target.value,
															)
														}
														className="col-span-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 outline-none focus:border-primary transition-colors font-mono text-sm"
													/>
												</div>
												<div className="grid grid-cols-4 items-center gap-4">
													<label className="text-right text-[10px] font-bold uppercase tracking-widest text-slate-400">
														Giờ bắt đầu
													</label>
													<input
														type="time"
														value={maintenanceTime}
														onChange={(e) =>
															setMaintenanceTime(
																e.target.value,
															)
														}
														className="col-span-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 outline-none focus:border-primary transition-colors font-mono text-sm"
													/>
												</div>
											</div>

											<div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20 p-4 rounded-lg flex gap-3 items-start">
												<ShieldAlert
													className="text-amber-500 shrink-0 mt-0.5"
													size={18}
												/>
												<div className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed font-medium">
													Lưu ý: Sau khi xác nhận,
													giáo trình sẽ bị phong ấn.
													Học viên sẽ được thông báo
													về thời gian nâng cấp dự
													kiến.
												</div>
											</div>
										</div>
										<DialogFooter className="p-8 pt-0">
											<Button
												onClick={
													handleScheduleMaintenance
												}
												disabled={isScheduling}
												className="w-full h-14 bg-primary text-white font-black uppercase tracking-widest hover:scale-[1.01] active:scale-[0.99] transition-all shadow-lg shadow-primary/20"
											>
												{isScheduling ? (
													<Loader2 className="animate-spin size-5" />
												) : (
													"Xác nhận Phong ấn & Gửi thông báo"
												)}
											</Button>
										</DialogFooter>
									</DialogContent>
								</Dialog>
							</div>
						</div>
					)}

					<div className="flex flex-col gap-0 relative">
						{isMaintenanceScheduled ? (
							<div className="relative mb-20 py-20 px-6 bg-slate-100/50 dark:bg-slate-900/50 border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-md overflow-hidden flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-700">
								{/* Sealed Background Effect */}
								<div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none">
									<div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:20px_20px]" />
								</div>

								{/* The Chains Effect */}
								<div className="relative mb-12 group">
									<div className="absolute inset-0 bg-amber-500/20 blur-3xl rounded-full scale-150 animate-pulse" />

									{/* Visual Chains (Animated Icons) */}
									<Link
										className="absolute -left-12 top-0 size-16 text-slate-400/40 rotate-45 animate-bounce"
										style={{ animationDelay: "0.1s" }}
									/>
									<Link
										className="absolute -right-12 top-0 size-16 text-slate-400/40 -rotate-45 animate-bounce"
										style={{ animationDelay: "0.3s" }}
									/>
									<Link
										className="absolute left-0 -top-12 size-16 text-slate-400/40 rotate-12 animate-bounce"
										style={{ animationDelay: "0.5s" }}
									/>

									{/* Central Mythic Lock */}
									<div className="relative bg-white dark:bg-slate-900 p-8 rounded-full border-4 border-amber-500 shadow-[0_0_50px_rgba(245,158,11,0.3)] group-hover:scale-110 transition-transform duration-500">
										<Lock className="size-16 text-amber-500 fill-amber-500/10" />
									</div>
								</div>

								{/* Message Section */}
								<div className="max-w-2xl flex flex-col items-center space-y-6 relative z-10">
									<div className="flex items-center justify-center gap-2 text-amber-600 dark:text-amber-500 font-lexend font-black tracking-widest text-sm uppercase">
										<ShieldAlert size={18} />
										CURRICULUM SEALED
									</div>

									<h2 className="text-3xl font-bold text-slate-900 dark:text-white font-lexend leading-tight">
										Giáo trình đã được chốt và phong ấn để
										chuẩn bị cho quá trình thay đổi
									</h2>

									<p className="text-slate-500 dark:text-slate-400 font-inter leading-relaxed text-sm">
										Hiện tại nội dung giáo trình không thể
										chỉnh sửa để đảm bảo tính cam kết và
										nhất quán cho học viên đã đăng ký. Bạn
										vẫn có quyền kiểm tra lại toàn bộ bản
										nháp nội dung tại mục
										<button
											onClick={() => {
												const firstLecture =
													curriculumItems.find(
														(item) =>
															item.class ===
															"lecture",
													);
												if (firstLecture) {
													window.open(
														`/courses/${courseId}/preview/lecture/${firstLecture.id}`,
														"_blank",
													);
												}
											}}
											className="inline-flex items-center gap-1 mx-2 text-primary font-bold hover:underline group/link"
										>
											Preview
											<ExternalLink
												size={12}
												className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform"
											/>
										</button>
										của hệ thống.
									</p>

									<div className="pt-10 grid grid-cols-2 gap-12 w-full max-w-lg mx-auto relative">
										{/* Connecting Line Decoration */}
										<div className="absolute top-[65%] left-1/2 -translate-x-1/2 w-8 h-[1.5px] bg-slate-200 dark:bg-slate-800 hidden md:block" />
										
										<div className="flex flex-col items-center gap-3">
											<div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
												Bắt đầu phong ấn
											</div>
											<div className="px-5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 font-bold font-lexend text-[13px] shadow-sm">
												{new Date(
													course?.maintenanceStartTime,
												).toLocaleString("vi-VN", {
													day: "2-digit",
													month: "2-digit",
													year: "numeric",
													hour: "2-digit",
													minute: "2-digit",
												})}
											</div>
										</div>

										<div className="flex flex-col items-center gap-3">
											<div className="text-[10px] font-bold text-amber-500 uppercase tracking-[0.2em]">
												Dự kiến hoàn tất
											</div>
											<div className="px-5 py-2.5 bg-amber-500/5 border border-amber-500/20 rounded-xl text-amber-600 dark:text-amber-500 font-bold font-lexend text-[13px] shadow-[0_0_15px_rgba(245,158,11,0.1)] animate-pulse">
												{new Date(
													new Date(
														course?.maintenanceStartTime,
													).getTime() +
														24 * 60 * 60 * 1000,
												).toLocaleString("vi-VN", {
													day: "2-digit",
													month: "2-digit",
													year: "numeric",
													hour: "2-digit",
													minute: "2-digit",
												})}
											</div>
										</div>
									</div>
								</div>
							</div>
						) : (
							<>
								{isSyncing && (
									<div className="absolute -top-10 right-0 flex items-center gap-2 text-xs font-bold text-blue-500 animate-pulse">
										<Loader2
											size={14}
											className="animate-spin"
										/>{" "}
										SYNCING...
									</div>
								)}

								<DndContext
									sensors={sensors}
									collisionDetection={closestCenter}
									onDragStart={handleDragStart}
									onDragEnd={handleDragEnd}
								>
									<SortableContext
										items={curriculumItems.map(
											(i) => `${i.class}-${i.id}`,
										)}
										strategy={verticalListSortingStrategy}
									>
										<div className="flex flex-col">
											{(() => {
												let chapterOrder = 0;
												const itemsToRender: React.ReactNode[] =
													[];

												for (
													let i = 0;
													i < curriculumItems.length;
													i++
												) {
													const item =
														curriculumItems[i];
													const itemId = `${item.class}-${item.id}`;

													if (
														item.class === "chapter"
													) {
														chapterOrder++;
														const currentChapterId =
															item.id;
														const isCollapsed =
															collapsedChapterIds.has(
																currentChapterId,
															);

														// Find lessons for this chapter
														const lessons: FlatCurriculumItem[] =
															[];
														let j = i + 1;
														while (
															j <
																curriculumItems.length &&
															curriculumItems[j]
																.class !==
																"chapter"
														) {
															lessons.push(
																curriculumItems[
																	j
																],
															);
															j++;
														}

														itemsToRender.push(
															<SortableCurriculumItem
																key={itemId}
																id={itemId}
																className={cn(
																	"mb-8 border-2 border-slate-200 dark:border-slate-800 rounded-none shadow-sm",
																	isCollapsed
																		? ""
																		: "bg-slate-50/10",
																)}
															>
																<CurriculumChapter
																	chapter={
																		item as any
																	}
																	onAddLesson={
																		handleAddLesson
																	}
																	order={
																		chapterOrder
																	}
																	isExpanded={
																		!isCollapsed
																	}
																	onToggle={() =>
																		toggleChapter(
																			currentChapterId,
																		)
																	}
																>
																	{!isCollapsed &&
																		lessons.length >
																			0 && (
																			<div className="flex flex-col">
																				{lessons.map(
																					(
																						lesson,
																						lIdx,
																					) => {
																						const lessonId = `${lesson.class}-${lesson.id}`;
																						return (
																							<SortableCurriculumItem
																								key={
																									lessonId
																								}
																								id={
																									lessonId
																								}
																								indent
																								className="border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 rounded-none"
																							>
																								<CurriculumLesson
																									lecture={
																										lesson as any
																									}
																									order={
																										lIdx +
																										1
																									}
																									lessonKind={
																										lesson.class as any
																									}
																								/>
																							</SortableCurriculumItem>
																						);
																					},
																				)}
																			</div>
																		)}
																</CurriculumChapter>
															</SortableCurriculumItem>,
														);

														// Skip the lessons we just handled
														i = j - 1;
													}
												}
												return itemsToRender;
											})()}
										</div>
									</SortableContext>

									<DragOverlay>
										{activeId && (
											<div className="opacity-95 shadow-2xl scale-100 pointer-events-none bg-white dark:bg-slate-900 border-2 border-blue-500 p-4 rounded-none font-bold flex items-center gap-3">
												<GripVertical className="text-blue-500" />
												<span className="text-xs uppercase tracking-widest text-slate-400">
													{activeId.startsWith(
														"chapter",
													)
														? "Section"
														: "Lesson"}
												</span>
												<span className="text-sm">
													{
														curriculumItems.find(
															(i) =>
																`${i.class}-${i.id}` ===
																activeId,
														)?.title
													}
												</span>
											</div>
										)}
									</DragOverlay>
								</DndContext>

								{isAddingChapter ? (
									<div className="bg-white dark:bg-slate-900 border-2 border-primary rounded-none p-6 flex flex-col gap-4 shadow-lg animate-in slide-in-from-bottom-2 mt-4">
										<input
											autoFocus
											className="w-full bg-transparent border border-slate-200 dark:border-slate-700 rounded-none px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
											placeholder="New Chapter Title"
											value={newChapterTitle}
											onChange={(e) =>
												setNewChapterTitle(
													e.target.value,
												)
											}
											onKeyDown={(e) =>
												e.key === "Enter"
													? handleAddChapter()
													: e.key === "Escape" &&
														setIsAddingChapter(
															false,
														)
											}
										/>
										<div className="flex justify-end gap-3">
											<button
												onClick={() =>
													setIsAddingChapter(false)
												}
												className="px-6 py-2 text-slate-500 font-bold uppercase text-xs tracking-widest"
											>
												Cancel
											</button>
											<button
												onClick={handleAddChapter}
												className="px-6 py-2 rounded-none font-bold text-white bg-primary hover:bg-primary/90 transition-all uppercase text-xs tracking-widest"
											>
												Save Chapter
											</button>
										</div>
									</div>
								) : (
									<button
										onClick={() => setIsAddingChapter(true)}
										className="flex items-center justify-center gap-2 w-full py-5 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-none text-slate-500 font-bold hover:border-primary hover:text-primary transition-all group mt-4 uppercase text-xs tracking-widest"
									>
										<PlusSquare className="w-6 h-6 group-hover:scale-110 transition-transform" />
										<span>Add New Chapter</span>
									</button>
								)}
							</>
						)}
					</div>
				</div>
			</main>
		</CurriculumProvider>
	);
};

export default CourseCurriculumPage;
