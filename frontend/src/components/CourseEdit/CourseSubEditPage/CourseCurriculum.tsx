import { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PlusSquare, Loader2, Eye, GripVertical } from "lucide-react";
import api from "@/lib/axios";
import CourseEditHeader from "../Utils/CourseEditHeader";
import {
	type Chapter,
	type FlatCurriculumItem,
} from "@/types/course";
import CurriculumChapter, {
	type NewLessonKind,
} from "../Curriculum/CurriculumChapter";
import CurriculumLesson from "../Curriculum/CurriculumLesson";
import { toast } from "sonner";
import { CurriculumProvider } from "@/contexts/curriculumContext";
import { useFormStore } from "@/stores/useFormStore";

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
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableCurriculumItem } from "../Curriculum/SortableCurriculumItem";
import { cn } from "@/lib/utils";

const CourseCurriculum = () => {
	const { courseId = "" } = useParams();
	const navigate = useNavigate();
	const [curriculumItems, setCurriculumItems] = useState<FlatCurriculumItem[]>([]);
	const [loading, setLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
	const [isAddingChapter, setIsAddingChapter] = useState(false);
	const [newChapterTitle, setNewChapterTitle] = useState("");
    const [collapsedChapterIds, setCollapsedChapterIds] = useState<Set<number>>(new Set());
	const { setCustomAction } = useFormStore();

    // DnD State
    const [activeId, setActiveId] = useState<string | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

	useEffect(() => {
		if (loading) return;
		const firstLecture = curriculumItems.find((item) => item.class === "lecture");
		if (firstLecture == undefined) return;
		setCustomAction({
			label: "Preview",
			onClick: () => window.open(`/courses/${courseId}/preview/lecture/${firstLecture.id}`, "_blank"),
			icon: Eye,
		});
		return () => setCustomAction(null);
	}, [courseId, setCustomAction, loading, curriculumItems]);

	const uploadCurriculumOrder = async (items: FlatCurriculumItem[]) => {
        setIsSyncing(true);
		try {
			const requestData = items.map((item) => ({ id: item.id, class: item.class }));
			await api.put(`/courses/${courseId}/instructor-curriculum-items`, requestData);
            return true;
		} catch (error: any) {
			toast.error(error.response?.data?.message || "Failed to sync curriculum.");
            return false;
		} finally {
            setIsSyncing(false);
        }
	};

	useEffect(() => {
		const fetchCurriculum = async () => {
			try {
				const response = await api.get(`/courses/${courseId}/curriculum-items`);
                const items = response.data || [];
				setCurriculumItems(items);
                // Default all chapters to collapsed
                const chapters = items.filter((i: any) => i.class === 'chapter').map((i: any) => i.id);
                setCollapsedChapterIds(new Set(chapters));
			} catch (error) {
				if ((error as any).response?.status === 403) navigate("/forbidden");
			} finally {
				setLoading(false);
			}
		};
		fetchCurriculum();
	}, [courseId]);

	const handleAddChapter = async () => {
		if (!newChapterTitle.trim()) return;
		try {
			const response = await api.post(`/courses/${courseId}/chapters`, { title: newChapterTitle });
			const updatedItems = [...curriculumItems, { ...response.data, class: "chapter" }];
			setCurriculumItems(updatedItems as FlatCurriculumItem[]);
            uploadCurriculumOrder(updatedItems as FlatCurriculumItem[]);
			setNewChapterTitle("");
			setIsAddingChapter(false);
		} catch (e) { console.error(e); }
	};

    const handleAddLesson = async (kind: NewLessonKind, title: string, description?: string) => {
        try {
            let newItem: any;
            if (kind === "lecture") {
                const res = await api.post(`/courses/${courseId}/lectures`, { title });
                newItem = { ...res.data, class: "lecture" };
            } else {
                const res = await api.post("/quiz", { courseId: parseInt(courseId), title, description: description || "" });
                newItem = { id: res.data.data, title, description: description || "", class: "quiz", courseId: parseInt(courseId) };
            }
            const updatedItems = [...curriculumItems, newItem];
            setCurriculumItems(updatedItems as FlatCurriculumItem[]);
            uploadCurriculumOrder(updatedItems as FlatCurriculumItem[]);
            toast.success("Lesson added!");
        } catch (error) { toast.error("Failed to add lesson."); }
    };

    const toggleChapter = (chapterId: number) => {
        setCollapsedChapterIds(prev => {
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

        const activeIndex = curriculumItems.findIndex(i => `${i.class}-${i.id}` === active.id);
        const overIndex = curriculumItems.findIndex(i => `${i.class}-${i.id}` === over.id);
        
        if (activeIndex === -1 || overIndex === -1) return;

        const activeItem = curriculumItems[activeIndex];
        const overItem = curriculumItems[overIndex];

        // NEW RULES:
        // 1. Chapters only swap with Chapters
        // 2. Lessons (Lecture/Quiz) swap with any other Lesson
        const isLesson = (item: FlatCurriculumItem) => item.class === 'lecture' || item.class === 'quiz';
        
        const activeIsChapter = activeItem.class === 'chapter';
        const overIsChapter = overItem.class === 'chapter';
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
                if (item.class === 'chapter') {
                    if (currentGroup.length > 0) groups.push(currentGroup);
                    currentGroup = [item];
                } else {
                    currentGroup.push(item);
                }
            }
            if (currentGroup.length > 0) groups.push(currentGroup);

            const activeGroupIndex = groups.findIndex(g => `${g[0].class}-${g[0].id}` === active.id);
            const overGroupIndex = groups.findIndex(g => `${g[0].class}-${g[0].id}` === over.id);

            if (activeGroupIndex === -1 || overGroupIndex === -1) return;
            
            newOrder = arrayMove(groups, activeGroupIndex, overGroupIndex).flat();
        } else {
            // Reordering Lessons: Simple swap in the flat list (Works across chapters!)
            newOrder = arrayMove(curriculumItems, activeIndex, overIndex);
            
            if (newOrder[0].class !== 'chapter') {
                toast.error("Curriculum must start with a chapter!");
                return;
            }
        }

        // Check if order actually changed
        const isSame = newOrder.every((item, idx) => 
            item.id === curriculumItems[idx].id && item.class === curriculumItems[idx].class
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

	if (loading) return <div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-[#0b1120]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

	return (
		<CurriculumProvider items={curriculumItems} actions={{ 
            onReplaceAsset: () => {}, 
            onRemoveAsset: async (lectureId: number, assetId: number) => {
                try {
                    await api.delete(`/courses/${courseId}/lectures/${lectureId}/remove-asset/${assetId}`);
                    setCurriculumItems(prev => prev.map(item => item.id === lectureId && item.class === "lecture" ? { ...item, asset: null } : item));
                    toast.success("Asset removed.");
                } catch (error) { toast.error("Error."); }
            }
        }}>
			<main className="flex-1 overflow-y-auto pt-12 bg-slate-50 dark:bg-[#0b1120] pb-20">
				<div className="max-w-5xl mx-auto flex flex-col">
					<CourseEditHeader title="Course Curriculum" description="Drag headers to reorder chapters or lessons. Strict same-type sorting enabled." />

					<div className="flex flex-col gap-0 relative">
                        {isSyncing && <div className="absolute -top-10 right-0 flex items-center gap-2 text-xs font-bold text-blue-500 animate-pulse"><Loader2 size={14} className="animate-spin" /> SYNCING...</div>}

                        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                            <SortableContext items={curriculumItems.map(i => `${i.class}-${i.id}`)} strategy={verticalListSortingStrategy}>
                                <div className="flex flex-col">
                                    {(() => {
                                        let chapterOrder = 0;
                                        let lessonOrder = 0;
                                        let currentChapterCollapsed = false;

                                        return curriculumItems.map((item, index) => {
                                            const itemId = `${item.class}-${item.id}`;
                                            const isLastOverall = index === curriculumItems.length - 1;
                                            const isNextItemChapter = !isLastOverall && curriculumItems[index + 1].class === 'chapter';
                                            
                                            if (item.class === 'chapter') {
                                                chapterOrder++;
                                                lessonOrder = 0;
                                                currentChapterCollapsed = collapsedChapterIds.has(item.id);
                                                
                                                return (
                                                    <SortableCurriculumItem 
                                                        key={itemId}
                                                        id={itemId} 
                                                        className={cn(
                                                            "mb-0 border-x-2 border-t-2 border-slate-200 dark:border-slate-800 rounded-none",
                                                            (currentChapterCollapsed || isLastOverall || isNextItemChapter) ? "border-b-2 mb-8 shadow-sm" : ""
                                                        )}
                                                    >
                                                        <CurriculumChapter
                                                            chapter={item as any}
                                                            onAddLesson={handleAddLesson}
                                                            order={chapterOrder}
                                                            isExpanded={!currentChapterCollapsed}
                                                            onToggle={() => toggleChapter(item.id)}
                                                        />
                                                    </SortableCurriculumItem>
                                                );
                                            } else {
                                                lessonOrder++;
                                                if (currentChapterCollapsed) return null;

                                                return (
                                                    <SortableCurriculumItem 
                                                        key={itemId} 
                                                        id={itemId} 
                                                        className={cn(
                                                            "mb-0 border-x-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 rounded-none",
                                                            (isLastOverall || isNextItemChapter) ? "border-b-2 mb-8 shadow-md" : "border-b border-slate-100 dark:border-slate-800"
                                                        )}
                                                    >
                                                        <CurriculumLesson
                                                            lecture={item as any}
                                                            order={lessonOrder}
                                                            lessonKind={item.class as any}
                                                        />
                                                    </SortableCurriculumItem>
                                                );
                                            }
                                        });
                                    })()}
                                </div>
                            </SortableContext>

                            <DragOverlay>
                                {activeId && (
                                    <div className="opacity-95 shadow-2xl scale-100 pointer-events-none bg-white dark:bg-slate-900 border-2 border-blue-500 p-4 rounded-none font-bold flex items-center gap-3">
                                        <GripVertical className="text-blue-500" />
                                        <span className="text-xs uppercase tracking-widest text-slate-400">
                                            {activeId.startsWith('chapter') ? "Section" : "Lesson"}
                                        </span>
                                        <span className="text-sm">{curriculumItems.find(i => `${i.class}-${i.id}` === activeId)?.title}</span>
                                    </div>
                                )}
                            </DragOverlay>
                        </DndContext>

						{isAddingChapter ? (
							<div className="bg-white dark:bg-slate-900 border-2 border-primary rounded-none p-6 flex flex-col gap-4 shadow-lg animate-in slide-in-from-bottom-2 mt-4">
								<input autoFocus className="w-full bg-transparent border border-slate-200 dark:border-slate-700 rounded-none px-4 py-3 outline-none focus:ring-2 focus:ring-primary" placeholder="New Chapter Title" value={newChapterTitle} onChange={(e) => setNewChapterTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" ? handleAddChapter() : e.key === "Escape" && setIsAddingChapter(false)} />
								<div className="flex justify-end gap-3">
									<button onClick={() => setIsAddingChapter(false)} className="px-6 py-2 text-slate-500 font-bold uppercase text-xs tracking-widest">Cancel</button>
									<button onClick={handleAddChapter} className="px-6 py-2 rounded-none font-bold text-white bg-primary hover:bg-primary/90 transition-all uppercase text-xs tracking-widest">Save Chapter</button>
								</div>
							</div>
						) : (
							<button onClick={() => setIsAddingChapter(true)} className="flex items-center justify-center gap-2 w-full py-5 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-none text-slate-500 font-bold hover:border-primary hover:text-primary transition-all group mt-4 uppercase text-xs tracking-widest"><PlusSquare className="w-6 h-6 group-hover:scale-110 transition-transform" /><span>Add New Chapter</span></button>
						)}
					</div>
				</div>
			</main>
		</CurriculumProvider>
	);
};

export default CourseCurriculum;
