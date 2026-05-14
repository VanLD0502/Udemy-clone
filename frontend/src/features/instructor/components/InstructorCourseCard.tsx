import React from "react";
import {
	Star,
	PencilLine,
	Users,
	MessageSquareWarning,
	Hourglass,
	Undo2,
	LockKeyhole,
	ExternalLink,
} from "lucide-react";
import type { CourseViewData } from "@/features/common/types/course";
import { CourseStatus } from "@/features/common/types/course";
import defaultCourseThumbnail from "@/assets/defaultCourseIcon.jpg";
import { StatusBadge } from "@/shared/components/utils/StatusBadge";
import { ConfirmDialog } from "@/shared/components/ui/confirm-dialog";
import { courseService } from "@/features/courses/service";
import { toast } from "sonner";
import { getMediaUrl } from "@/shared/lib/mediaUtils";
interface InstructorCourseCardProps {
	course: CourseViewData;
	onEdit?: (id: string) => void;
	onRefresh?: () => void;
}

const InstructorCourseCard: React.FC<InstructorCourseCardProps> = ({
	course,
	onEdit,
	onRefresh,
}) => {
	const [isCanceling, setIsCanceling] = React.useState(false);
	const [isOpenCancelDialog, setIsOpenCancelDialog] = React.useState(false);
	const {
		title,
		thumbnailKey, // Backend returns thumbnailKey
		rating,
		studentCount,
		progress,
	} = course;

	const renderBottomSection = () => {
		switch (course.status) {
			case CourseStatus.Published:
				return (
					<div className="flex items-center gap-6 text-sm text-slate-500">
						<div className="flex items-center gap-1.5">
							<Users size={14} />{" "}
							{studentCount?.toLocaleString() || "0"} students
						</div>
						<div className="flex items-center gap-1 text-amber-500">
							<Star size={14} fill="currentColor" />{" "}
							{rating?.toFixed(1) || "0.0"}
						</div>
					</div>
				);
			case CourseStatus.PendingReview:
			case CourseStatus.Reviewing:
				return (
					<div className="flex items-center gap-2 text-sm text-violet-600 dark:text-violet-400 font-medium">
						<Hourglass size={16} className="animate-pulse" />
						<span>Under review... We'll notify you soon</span>
					</div>
				);
			case CourseStatus.Rejected:
				return (
					<div className="max-w-xs mt-2">
						<div className="flex justify-between text-xs text-rose-600 mb-1 font-semibold">
							<span className="flex items-center gap-1">
								<MessageSquareWarning size={12} /> Needs
								Revision
							</span>
							<span>{progress ?? 0}%</span>
						</div>
						<div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
							<div
								className="bg-rose-500 h-full transition-all duration-500"
								style={{ width: `${progress ?? 0}%` }}
							></div>
						</div>
					</div>
				);
			default: // Draft or others
				return (
					<div className="max-w-xs mt-2">
						<div className="flex justify-between text-xs text-slate-500 mb-1">
							<span>Course Setup</span>
							<span>{progress ?? 0}% complete</span>
						</div>
						<div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
							<div
								className="bg-primary h-full transition-all duration-500"
								style={{ width: `${progress ?? 0}%` }}
							></div>
						</div>
					</div>
				);
		}
	};

	const handleCancelSubmission = async () => {
		setIsCanceling(true);
		try {
			await courseService.cancelSubmission(course.id);
			toast.success("Submission canceled. Course returned to Draft.");
			onRefresh?.();
		} catch (error) {
			console.error("Failed to cancel submission:", error);
			toast.error("Failed to cancel submission. Please try again.");
		} finally {
			setIsCanceling(false);
			setIsOpenCancelDialog(false);
		}
	};

	return (
		<div
			className={`group bg-white dark:bg-slate-900 rounded-xl border p-4 flex items-center gap-6 hover:shadow-md transition-all ${
				course.status !== CourseStatus.Published ? "opacity-85" : ""
			} border-slate-200 dark:border-slate-800`}
		>
			{/* Thumbnail */}
			<div
				className="relative w-32 shrink-0 h-18"
				style={{ aspectRatio: "16/9" }}
			>
				<img
					src={thumbnailKey ? getMediaUrl("images", thumbnailKey) : defaultCourseThumbnail}
					alt={title}
					className="w-full h-full object-cover rounded-lg border border-slate-100 dark:border-slate-800 shadow-sm"
				/>
			</div>

			{/* Content */}
			<div className="flex-1 min-w-0">
				<div className="flex items-center gap-2 mb-1.5">
					<h3 className="font-bold text-slate-900 dark:text-white truncate text-lg group-hover:text-primary transition-colors">
						{title}
					</h3>
					<StatusBadge status={course.status} />
				</div>

				{renderBottomSection()}
			</div>

			{/* Action */}
			<div className="flex items-center gap-1 p-0.5 bg-slate-50/80 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/50">
				{(course.status === CourseStatus.Draft ||
					course.status === CourseStatus.Rejected) && (
					<button
						onClick={() => onEdit?.(course.id)}
						className="p-1.5 text-slate-500 hover:text-primary hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all duration-300 hover:shadow-[0_0_10px_rgba(var(--primary-rgb),0.2)] hover:ring-1 hover:ring-primary/30 border border-transparent hover:border-primary/20 active:scale-90 group/btn"
						title="Edit Course"
					>
						<PencilLine
							size={16}
							className="group-hover/btn:rotate-12 transition-transform"
						/>
					</button>
				)}

				{course.status === CourseStatus.PendingReview && (
					<>
						<button
							onClick={() => setIsOpenCancelDialog(true)}
							className="p-1.5 text-slate-500 hover:text-rose-500 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all duration-300 hover:shadow-[0_0_10px_rgba(244,63,94,0.2)] hover:ring-1 hover:ring-rose-500/30 border border-transparent hover:border-rose-500/20 active:scale-90 group/btn"
							title="Cancel Submission"
						>
							<Undo2
								size={16}
								className="group-hover/btn:scale-110 transition-transform"
							/>
						</button>
						<ConfirmDialog
							isOpen={isOpenCancelDialog}
							onOpenChange={setIsOpenCancelDialog}
							title="Cancel Submission?"
							description="This will return your course to Draft status, allowing you to make more changes. You will need to submit it for review again later."
							onConfirm={handleCancelSubmission}
							isLoading={isCanceling}
							confirmText="Yes, Cancel Submission"
							cancelText="Go Back"
						/>
					</>
				)}

				{course.status === CourseStatus.Reviewing && (
					<div
						className="p-2 text-slate-400 bg-white/50 dark:bg-slate-700/30 rounded-lg border border-slate-100 dark:border-slate-800 cursor-not-allowed"
						title="Under review - Locked"
					>
						<LockKeyhole size={16} />
					</div>
				)}

				{course.status === CourseStatus.Published && (
					<div className="flex items-center gap-1">
						<button
							onClick={() => onEdit?.(course.id)}
							className="p-1.5 text-slate-500 hover:text-primary hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all duration-300 hover:shadow-[0_0_10px_rgba(var(--primary-rgb),0.2)] hover:ring-1 hover:ring-primary/30 border border-transparent hover:border-primary/20 active:scale-90 group/btn"
							title="Edit Course"
						>
							<PencilLine
								size={16}
								className="group-hover/btn:rotate-12 transition-transform"
							/>
						</button>
						<button
							onClick={() =>
								window.open(`/course/${course.id}`, "_blank")
							}
							className="p-1.5 text-slate-500 hover:text-blue-500 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all duration-300 hover:shadow-[0_0_10px_rgba(59,130,246,0.2)] hover:ring-1 hover:ring-blue-500/30 border border-transparent hover:border-blue-500/20 active:scale-90 group/btn"
							title="View Course"
						>
							<ExternalLink
								size={16}
								className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform"
							/>
						</button>
					</div>
				)}
			</div>
		</div>
	);
};

export default InstructorCourseCard;
