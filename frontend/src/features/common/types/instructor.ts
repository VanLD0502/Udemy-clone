import type { Course } from "./course";

export interface InstructorProfile {
	id: number;
	fullName: string;
	headLine?: string;
	bio?: string;
	avatarUrl?: string;
	facebookUrl?: string;
	linkedinUrl?: string;
	tikTokUrl?: string;
	instagramUrl?: string;
	websiteUrl?: string;

	// Statistics
	totalStudents: number;
	totalReviews: number;
	averageRating: number;
	totalCourses: number;

	// Recent Courses
	courses: Course[];
}
