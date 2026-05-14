import React from "react";
import { CourseStatus } from "@/features/common/types/course";
import { ReviewStatus } from "@/features/admin";

export const STATUS_LABELS: Record<CourseStatus, string> = {
    [CourseStatus.Draft]: "Draft",
    [CourseStatus.PendingReview]: "Pending Review",
    [CourseStatus.Published]: "Published",
    [CourseStatus.Archived]: "Archived",
    [CourseStatus.Rejected]: "Rejected",
    [CourseStatus.Reviewing]: "Reviewing",
};

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
    [ReviewStatus.Reviewing]: "Reviewing",
    [ReviewStatus.Accepted]: "Accepted",
    [ReviewStatus.Rejected]: "Rejected",
};

export const StatusBadge = ({ status }: { status: CourseStatus }) => {
	const config = {
		[CourseStatus.Draft]:
			"bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400",
		[CourseStatus.PendingReview]:
			"bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
		[CourseStatus.Published]:
			"bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
		[CourseStatus.Archived]:
			"bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
		[CourseStatus.Rejected]:
			"bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400",
		[CourseStatus.Reviewing]:
			"bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400",
	};

	return (
		<span
			className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase transition-colors ${config[status]}`}
		>
			{STATUS_LABELS[status]}
		</span>
	);
};

export const ReviewStatusBadge = ({ status }: { status: ReviewStatus }) => {
	const config = {
		[ReviewStatus.Accepted]:
			"bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
		[ReviewStatus.Rejected]:
			"bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400",
		[ReviewStatus.Reviewing]:
			"bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400",
	};

	return (
		<span
			className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase transition-colors ${config[status]}`}
		>
			{REVIEW_STATUS_LABELS[status]}
		</span>
	);
};
