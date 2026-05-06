import { useState, useEffect, useRef } from "react";
import CourseInstructor from "@/features/courses/components/CourseInstructor";
import CourseWillLearn from "@/features/courses/components/CourseWillLearn";
import CourseVideoModal from "@/features/courses/components/CourseVideoModal";
import { Button } from "@/shared/components/ui/button";
import { Eye, Save, Loader2 } from "lucide-react";
import { ReviewPreviewModal } from "./ReviewPreviewModal";
import { useReviewStore } from "@/stores/useReviewStore";
import { FeedbackNoteCard } from "./FeedbackNoteCard";
import { ReviewHoverTarget } from "./ReviewHoverTarget";
import { AdminCourseDescription } from "./AdminCourseDescription";
import AdminCourseSidebarCard from "./AdminCourseSidebarCard";
import CourseContent from "@/features/courses/components/CourseContent";
import api from "@/lib/axios";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import type { FlatCurriculumItem } from "@/types/course";
import {
	adminService,
	ReviewStatus,
	type AdminCourseReviewDetail,
} from "@/services/adminService";

const AdminReviewDetail = () => {
	const { courseId } = useParams();
	const [showPreview, setShowPreview] = useState<string | null>(null);
	const {
		notes,
		addNote,
		removeNote,
		updateNoteContent,
		setNotes,
		reviewStatus,
		isLocked,
	} = useReviewStore();

	const [flatItems, setFlatItems] = useState<FlatCurriculumItem[]>([]);
	const [courseDetail, setCourseDetail] =
		useState<AdminCourseReviewDetail | null>(null);
	const [loading, setLoading] = useState(true);

	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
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

	const handleTag = (label: string) => {
		const id = addNote(label);
		// Scroll to the note card
		setTimeout(() => {
			const el = document.getElementById(`note-${id}`);
			if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
		}, 100);
	};

	const parseList = (json: string | undefined): string[] => {
		try {
			return json ? JSON.parse(json) : [];
		} catch {
			return [];
		}
	};

	const learningPoints = parseList(courseDetail?.whatYouWillLearn);
	const requirements = parseList(courseDetail?.requirements);

	useEffect(() => {
		if (!courseId) {
			setLoading(false);
			return;
		}
		let cancelled = false;
		(async () => {
			try {
				const [curriculumRes, detailRes] = await Promise.all([
					api.get(`/courses/${courseId}/curriculum-items`),
					adminService.getCourseReviewDetail(Number(courseId)),
				]);
				if (!cancelled) {
					setFlatItems(curriculumRes.data ?? []);
					setCourseDetail(detailRes);
					if (detailRes?.savedFeedback) {
						try {
							const parsed = JSON.parse(detailRes.savedFeedback);
							if (Array.isArray(parsed)) {
								setNotes(parsed);
							}
						} catch(e) {
							console.error("Failed to parse saved feedback", e);
						}
					}
				}
			} catch (e) {
				console.error(e);
				if (!cancelled) {
					setFlatItems([]);
					setCourseDetail(null);
				}
			} finally {
				if (!cancelled) setLoading(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [courseId]);

	return (
		<div className="flex flex-col lg:flex-row h-full min-h-[calc(100vh-64px)] bg-slate-50 dark:bg-slate-950">
			{/* Left Column: Read-only Course Content */}
			<div className="flex-1 overflow-y-auto w-full min-w-0">
				<div className="relative">
					<AdminCourseDescription
						title={
							courseDetail?.title ??
							"100 Days of Code: The Complete Python Pro Bootcamp"
						}
						subtitle={
							courseDetail?.subtitle ??
							"Master Python by building practical projects."
						}
						instructorName={
							courseDetail?.instructorName ?? "John Doe"
						}
						lastUpdated={courseDetail?.lastUpdated ?? "11/2023"}
						language={courseDetail?.language ?? "English"}
						categoryName={courseDetail?.categoryName ?? ""}
						subCategoryName={courseDetail?.subCategoryName ?? ""}
						onTag={handleTag}
					/>
				</div>

				<div className="w-full px-4 md:px-8 py-10 flex flex-col lg:flex-row gap-8 items-start">
					{/* Left sub-column: Objectives, Req, Desc, Instructor */}
					<div className="flex-1 flex flex-col gap-10 min-w-0">
						<ReviewHoverTarget
							label="What you'll learn"
							onTag={handleTag}
						>
							<div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 object-contain overflow-hidden">
								<CourseWillLearn items={learningPoints} />
							</div>
						</ReviewHoverTarget>

						<ReviewHoverTarget
							label="Course Requirements"
							onTag={handleTag}
						>
							<div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
								<h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">
									Requirements
								</h3>
								<ul className="list-disc pl-5 space-y-2 text-slate-700 dark:text-slate-300">
									{requirements.length > 0 ? (
										requirements.map((req, i) => (
											<li key={i}>{req}</li>
										))
									) : (
										<li>No requirements specified.</li>
									)}
								</ul>
							</div>
						</ReviewHoverTarget>

						<ReviewHoverTarget
							label="Course Description"
							onTag={handleTag}
						>
							<div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
								<h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">
									Description
								</h3>
								<div 
									className="text-slate-700 dark:text-slate-300 space-y-4 prose prose-slate dark:prose-invert max-w-none"
									dangerouslySetInnerHTML={{ 
										__html: courseDetail?.description || "<p>No description provided.</p>" 
									}}
								/>
							</div>
						</ReviewHoverTarget>
					</div>

					{/* Right sub-column: Sidebar Cards Stack */}
					<div className="w-full lg:w-[350px] shrink-0 sticky top-4 flex flex-col gap-6">
						<AdminCourseSidebarCard
							onClickVideo={(url) => setShowPreview(url)}
							thumbnailUrl={courseDetail?.thumbnailUrl ?? ""}
							promoVideoUrl={
								courseDetail?.promoVideoUrl ??
								"https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8"
							}
							priceText={courseDetail?.priceText ?? "$0.00"}
							onTag={handleTag}
						/>
					</div>
				</div>

				{/* Full-width section (Instructor) */}
				<div className="w-full px-4 md:px-8 pb-10 flex flex-col gap-10">
					<div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 flex flex-col overflow-hidden">
						<CourseInstructor
							name={courseDetail?.instructorName ?? "John Doe"}
							headline={
								courseDetail?.instructorHeadline ??
								"Senior Software Engineer & Instructor"
							}
							avatarUrl={courseDetail?.instructorAvatarUrl ?? ""}
							bio={
								courseDetail?.instructorBio ??
								"Experienced instructor focused on practical learning."
							}
							showStats={false}
						/>
					</div>
				</div>
			</div>

			{/* Right Column: Feedback Sidebar */}
			<div className="w-full lg:w-[400px] shrink-0 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.02)]">
				<div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex items-start justify-between gap-4">
					<div>
						<h3 className="font-semibold text-slate-800 dark:text-slate-200">
							General Feedback
						</h3>
						<p className="text-xs text-slate-500 mt-1">
							Note formatting issues, bad thumbnails, or
							inappropriate text here.
						</p>
					</div>
					<div className="flex gap-2">
						<Button
							variant="outline"
							size="sm"
							className="shrink-0 h-8 text-xs font-medium"
							onClick={() => setIsPreviewOpen(true)}
						>
							<Eye size={14} className="mr-1.5" />
							Preview
						</Button>
						<Button
							size="sm"
							className="shrink-0 h-8 text-xs font-medium bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200"
							onClick={handleSaveDraft}
							disabled={isSaving || reviewStatus !== ReviewStatus.Reviewing || isLocked}
						>
							{isSaving ? <Loader2 size={14} className="animate-spin mr-1.5" /> : <Save size={14} className="mr-1.5" />}
							Save
						</Button>
					</div>
				</div>

				<div className="flex-1 overflow-y-auto px-4 py-6 space-y-4 custom-scrollbar">
					{notes.filter(n => n.category !== "curriculum").length === 0 ? (
						<div className="flex flex-col items-center justify-center py-20 text-slate-400">
							<div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-full mb-4">
								<Save size={24} />
							</div>
							<p className="text-sm">No notes added to this section.</p>
						</div>
					) : (
						notes
							.filter(n => n.category !== "curriculum")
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

			{showPreview && (
				<CourseVideoModal
					src={showPreview}
					onClose={() => setShowPreview(null)}
				/>
			)}

			<ReviewPreviewModal
				isOpen={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>
		</div>
	);
};

export default AdminReviewDetail;
