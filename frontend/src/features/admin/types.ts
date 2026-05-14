/**
 * Admin feature type definitions.
 * Extracted from services/adminService.ts.
 */
import { CourseStatus } from "@/features/common/types/course";

export { CourseStatus };

export enum ReviewStatus {
	Reviewing = "Reviewing",
	Accepted = "Accepted",
	Rejected = "Rejected",
}

export interface AdminCourseListParams {
	page: number;
	pageSize: number;
	status?: CourseStatus;
	searchTerm?: string;
}

export interface AdminReviewListParams {
	page: number;
	pageSize: number;
	status?: ReviewStatus;
	searchTerm?: string;
}

export interface AdminCourseReviewDetail {
	id: number;
	title: string;
	subtitle: string;
	description: string;
	language: string;
	lastUpdated: string;
	instructorName: string;
	instructorHeadline: string;
	instructorBio: string;
	instructorAvatarUrl: string;
	thumbnailUrl: string;
	promoVideoUrl: string;
	priceText: string;
	requirements: string;
	whatYouWillLearn: string;
	categoryName: string;
	subCategoryName: string;
	savedFeedback?: string;
}

export interface CourseReviewSession {
	courseId: number;
	isReviewing: boolean;
	isCurrentAdminReviewer: boolean;
	reviewingAdminId?: number;
	reviewingAdminName?: string;
	reviewingAdminProfileUrl?: string;
	lockedAt?: string;
	status?: string;
}
