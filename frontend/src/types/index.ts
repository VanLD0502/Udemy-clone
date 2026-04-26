export * from "./auth";
export * from "./cart";
export * from "./category";
export * from "./course";
export * from "./courseDraft";
export * from "./data";
export * from "./exam";
export { type CourseData as RecommendCourseData, type ExamData as RecommendExamData } from "./recommendProps";
export * from "./store";
export * from "./user";

// Re-export common DTOs from root types if we decide to keep them there, 
// OR just move them here. Let's move the common ones here.
export interface PriceResponseDto {
	amount: number;
	currencyCode: string;
	symbol: string;
	formattedPrice: string;
}

export interface Instructor {
	id: number;
	fullName: string;
	avatarUrl?: string;
	headLine?: string;
	bio?: string;
	websiteUrl?: string;
	facebookUrl?: string;
	linkedinUrl?: string;
	youtubeUrl?: string;
}

export interface Course {
	id: number;
	instructorId: number;
	title: string;
	subtitle?: string;
	slug: string;
	description?: string;
	thumbnailKey?: string;
	thumbnailUrl?: string;
	categoryId?: number;
	subCategoryId?: number;
	level: string;
	priceTierId?: number;
	language?: string;
	requirements?: string;
	whatYouWillLearn?: string;
	whoIsCourseFor?: string;
	reviewFeedback?: string;
	status: import("./course").CourseStatus;
	isPaid?: boolean;
	videoLength?: number;

	// Relationships
	instructor: Instructor;
	priceTier?: { id: number; price: number };
	
	// UI/Metadata
	students?: number;
	reviewCount?: number;
	rating?: number;
	isEnrolled?: boolean;
	isOwner?: boolean;
	priceInfo: PriceResponseDto;
	
	// Backend Projections
	instructorName?: string;
}
