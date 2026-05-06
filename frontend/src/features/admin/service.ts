/**
 * Admin API service.
 * Pure API calls only — types imported from ./types.
 */
import api from "@/shared/lib/axios";
import type {
	AdminCourseListParams,
	AdminCourseReviewDetail,
	CourseReviewSession,
} from "./types";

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
