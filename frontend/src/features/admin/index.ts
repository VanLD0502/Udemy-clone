/**
 * Admin feature module — public API barrel.
 */
export { adminService } from "./service";
export {
	CourseStatus,
	ReviewStatus,
	type AdminCourseListParams,
	type AdminReviewListParams,
	type AdminCourseReviewDetail,
	type CourseReviewSession,
} from "./types";
export {
	useReviewStore,
	parseStructuredFeedback,
	toCamelCaseTag,
	type NoteCategory,
	type StructuredFeedbackItem,
	type StructuredFeedback,
	type FeedbackNote,
	type FullFeedbackData,
} from "./store";
