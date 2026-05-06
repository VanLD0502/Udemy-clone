/**
 * Discussion feature type definitions.
 * Extracted from services/discussionService.ts to separate concerns.
 */

export interface DiscussionDto {
	id: number;
	courseId: number;
	lectureId: number | null;
	lectureName: string | null;
	userId: number;
	userFullName: string;
	userAvatarUrl: string;
	title: string | null;
	content: string;
	isInstructorResponse: boolean;
	upvoteCount: number;
	replyCount: number;
	createdAt: string;
	isUpvotedByMe: boolean;
	isFollowingMe: boolean;
}

export interface DiscussionDetailDto extends DiscussionDto {
	replies: DiscussionDto[];
}

export interface GetDiscussionsQuery {
	lectureId?: number | null;
	searchTerm?: string;
	filterByAskedByMe?: boolean;
	filterByFollowing?: boolean;
	filterByNoResponse?: boolean;
	sortBy?: "newest" | "oldest" | "popular";
	page?: number;
	pageSize?: number;
}

export interface CreateDiscussionCommand {
	lectureId?: number | null;
	parentId?: number | null;
	title?: string;
	content: string;
}
