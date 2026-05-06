import { useEffect, useMemo, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import api from "@/lib/axios";
import {
	buildCurriculumTree,
	type FlatCurriculumItem,
	type Lecture,
	CurriculumItemClass,
} from "@/types/course";
import CourseContent from "@/features/courses/components/CourseContent";
import CourseViewMainLayout from "@/features/courses/components/CourseReview/CourseViewMainLayout";
import { useReviewStore } from "@/stores/useReviewStore";
import { Textarea } from "@/shared/components/ui/textarea";
import { ReviewHoverTarget } from "./ReviewHoverTarget";
import { AdminCourseDescription } from "./AdminCourseDescription";
import AdminCourseSidebarCard from "./AdminCourseSidebarCard";
import { ReviewStatus } from "@/services/adminService";
import { MessageSquareText, Save, Loader2 } from "lucide-react";
import { FeedbackNoteCard } from "./FeedbackNoteCard";
import { toast } from "sonner";

const VIDEO_ORIGIN = "http://localhost:9111";

function findFirstLectureId(flat: FlatCurriculumItem[]): string | undefined {
	const tree = buildCurriculumTree(flat);
	for (const ch of tree) {
		for (const c of ch.children) {
			if (c.class === CurriculumItemClass.LECTURE) {
				return String((c as Lecture).id);
			}
		}
	}
	return undefined;
}

const AdminReviewCurriculum = () => {
	const { courseId = "" } = useParams<{ courseId: string }>();
	const {
		notes,
		addNote,
		removeNote,
		updateNoteContent,
		reviewStatus,
		isLocked,
	} = useReviewStore();
	const [activeLectureId, setActiveLectureId] = useState<
		string | undefined
	>();
	const [isSaving, setIsSaving] = useState(false);

	const handleSaveDraft = async () => {
		if (!courseId) return;
		setIsSaving(true);
		try {
			const feedbackJson = JSON.stringify(notes);
			await api.put(`Admin/courses/${courseId}/review-feedback`, `"${feedbackJson.replace(/"/g, '\\"')}"`, {
				headers: { "Content-Type": "application/json" }
			});
			toast.success("Review draft saved successfully");
		} catch (error) {
			console.error("Failed to save draft:", error);
			toast.error("Failed to save draft");
		} finally {
			setIsSaving(false);
		}
	};
	const textareaRef = useRef<HTMLTextAreaElement>(null);

	const handleTag = (label: string) => {
		const id = addNote(label);
		// Scroll to the note card if it exists in the current view
		setTimeout(() => {
			const el = document.getElementById(`note-${id}`);
			if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
		}, 100);
	};

	const [loading, setLoading] = useState(true);
	const [flatItems, setFlatItems] = useState<FlatCurriculumItem[]>([]);

	useEffect(() => {
		if (!courseId) {
			setLoading(false);
			return;
		}
		let cancelled = false;
		(async () => {
			try {
				const res = await api.get(
					`/courses/${courseId}/curriculum-items`,
				);
				if (!cancelled) setFlatItems(res.data ?? []);
			} catch (e) {
				console.error(e);
				if (!cancelled) setFlatItems([]);
			} finally {
				if (!cancelled) setLoading(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [courseId]);

	const firstLectureId = useMemo(
		() => findFirstLectureId(flatItems),
		[flatItems],
	);

	// Default to first lecture if none selected
	useEffect(() => {
		if (loading || !courseId || !flatItems.length) return;
		if (!activeLectureId && firstLectureId) {
			setActiveLectureId(firstLectureId);
		}
	}, [loading, courseId, flatItems.length, activeLectureId, firstLectureId]);

	const masterUrl = activeLectureId
		? `${VIDEO_ORIGIN}/videos/${activeLectureId}/hls/master.m3u8`
		: "";

	const currentLecture = useMemo(() => {
		if (!activeLectureId) return null;
		const id = Number(activeLectureId);
		const item = flatItems.find(
			(i) =>
				i.class === CurriculumItemClass.LECTURE && Number(i.id) === id,
		);
		return (item as Lecture | undefined) ?? null;
	}, [flatItems, activeLectureId]);

	const handleSelectLecture = (id: number) => {
		setActiveLectureId(String(id));
	};

	return (
		<main className="flex h-full min-h-[calc(100vh-64px)] bg-slate-50 dark:bg-[#0b0e11] overflow-hidden">
			{/* Center: Video Player & Tabs */}
			<div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
				{currentLecture && (
					<ReviewHoverTarget
						label={`Lecture ${currentLecture.id}`}
						onTag={handleTag}
						className="flex-1"
					>
						<CourseViewMainLayout
							lecture={currentLecture}
							curriculumProps={{
								flatItems,
								loading,
								activeLectureId: Number(activeLectureId) || 0,
								onSelectLecture: handleSelectLecture,
							}}
						/>
					</ReviewHoverTarget>
				)}
			</div>

			{/* Right Sidebar: Unified Feedback Panel */}
			<div className="w-[400px] shrink-0 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]">
				<div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex items-center justify-between">
					<div className="flex items-center gap-2">
						<MessageSquareText size={18} className="text-primary" />
						<h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider">
							Curriculum Notes
						</h3>
					</div>
					<button
						onClick={handleSaveDraft}
						disabled={isSaving || reviewStatus !== ReviewStatus.Reviewing || isLocked}
						className="p-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg transition-all disabled:opacity-50"
						title="Save Draft"
					>
						{isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
					</button>
				</div>

				<div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
					{notes.filter(n => n.category === "curriculum").length === 0 ? (
						<div className="flex flex-col items-center justify-center py-20 text-slate-400">
							<div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-full mb-4">
								<Save size={24} />
							</div>
							<p className="text-sm">No curriculum notes added yet.</p>
						</div>
					) : (
						notes
							.filter(n => n.category === "curriculum")
							.map((note) => (
								<FeedbackNoteCard
									key={note.id}
									id={note.id}
									tag={note.tag}
									content={note.content}
									onUpdate={(val) => updateNoteContent(note.id, val)}
									onRemove={() => removeNote(note.id)}
									disabled={reviewStatus !== ReviewStatus.Reviewing || isLocked}
								/>
							))
					)}
				</div>
			</div>
		</main>
	);
};

export default AdminReviewCurriculum;
