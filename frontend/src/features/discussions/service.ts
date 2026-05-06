/**
 * Discussion API service.
 * Pure API calls only — no type definitions here.
 */
import api from "@/shared/lib/axios";
import type {
	DiscussionDto,
	DiscussionDetailDto,
	GetDiscussionsQuery,
	CreateDiscussionCommand,
} from "./types";

export const discussionService = {
	getDiscussions: async (
		courseId: number,
		params: GetDiscussionsQuery,
	): Promise<DiscussionDto[]> => {
		const res = await api.get(`/courses/${courseId}/discussions`, { params });
		return res.data;
	},

	getDiscussionDetail: async (
		courseId: number,
		discussionId: number,
	): Promise<DiscussionDetailDto> => {
		const res = await api.get(
			`/courses/${courseId}/discussions/${discussionId}`,
		);
		return res.data;
	},

	createLectureDiscussion: async (
		courseId: number,
		lectureId: number,
		command: CreateDiscussionCommand,
	): Promise<DiscussionDto> => {
		const res = await api.post(
			`/courses/${courseId}/lectures/${lectureId}/discussions`,
			command,
		);
		return res.data;
	},

	createCourseDiscussion: async (
		courseId: number,
		command: CreateDiscussionCommand,
	): Promise<DiscussionDto> => {
		const res = await api.post(
			`/courses/${courseId}/discussions`,
			command,
		);
		return res.data;
	},

	toggleUpvote: async (
		courseId: number,
		discussionId: number,
	): Promise<void> => {
		const res = await api.post(
			`/courses/${courseId}/discussions/${discussionId}/upvote`,
		);
		return res.data;
	},

	toggleFollow: async (
		courseId: number,
		discussionId: number,
	): Promise<void> => {
		const res = await api.post(
			`/courses/${courseId}/discussions/${discussionId}/follow`,
		);
		return res.data;
	},
};
