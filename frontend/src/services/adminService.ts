import api from "@/lib/axios";

import { CourseStatus } from "@/types/course";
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

export const adminService = {
	getCourses: async (params: AdminCourseListParams) => {
		const response = await api.get(`/admin/courses`, {
			params,
			withCredentials: true,
		});
		return response.data;
	},
	getReviewingCourses: async (params: AdminCourseListParams) => {
		const response = await api.get(`/admin/courses/reviewing`, {
			params,
			withCredentials: true,
		});
		return response.data;
	},
	getReviewSession: async (
		courseId: number,
	): Promise<CourseReviewSession> => {
		const response = await api.get(`/courses/${courseId}/review-session`, {
			withCredentials: true,
		});
		return response.data;
	},
	startReviewSession: async (
		courseId: number,
	): Promise<CourseReviewSession> => {
		const response = await api.post(
			`/courses/${courseId}/review-session/start`,
			{},
			{ withCredentials: true },
		);
		return response.data;
	},
	requestReviewAuthorization: async (
		courseId: number,
		message: string,
	): Promise<string> => {
		const response = await api.post(
			`/courses/${courseId}/review-session/request-authorization`,
			{ message },
			{ withCredentials: true },
		);
		return response.data;
	},
	respondToReviewAuthorization: async (
		courseId: number,
		accept: boolean,
	): Promise<string> => {
		const response = await api.post(
			`/courses/${courseId}/review-session/respond-authorization`,
			{ accept },
			{ withCredentials: true },
		);
		return response.data;
	},

	approveCourse: async (courseId: number) => {
		const response = await api.patch(
			`/courses/${courseId}/accept`,
			{},
			{ withCredentials: true },
		);
		return response.data;
	},

	rejectCourse: async (courseId: number, feedback?: string) => {
		const response = await api.patch(
			`/courses/${courseId}/reject`,
			{ feedback },
			{ withCredentials: true },
		);
		return response.data;
	},

	getCourseReviewDetail: async (
		courseId: number,
	): Promise<AdminCourseReviewDetail> => {
		const response = await api.get(`/courses/${courseId}/review-detail`, {
			withCredentials: true,
		});
		return response.data;
	},
};
