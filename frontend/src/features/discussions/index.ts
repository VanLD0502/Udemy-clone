/**
 * Discussion feature module — public API barrel.
 * Import from '@/features/discussions' instead of reaching into internals.
 */
export { discussionService } from "./service";
export type {
	DiscussionDto,
	DiscussionDetailDto,
	GetDiscussionsQuery,
	CreateDiscussionCommand,
} from "./types";
