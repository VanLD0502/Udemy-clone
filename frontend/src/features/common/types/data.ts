export interface BaseContent {
	id: string;
	thumbnailUrl: string;
	title: string;
	author: string;
}

export interface CourseData extends BaseContent {
	rating: number;
	reviewCount: number;
	price: number;
	level: string;
}

export interface QuizData extends BaseContent {
	questionCount: number;
	durationMinutes: number;
	// participantCount: number;
}
