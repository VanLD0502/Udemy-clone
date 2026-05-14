export interface BaseData {
	id: string | number;
	title: string;
	author: string;
	thumbnailUrl: string;
}

export interface CourseData extends BaseData {
	rating: number;
	reviewCount: number;
	price: number;
}

export interface ExamData extends BaseData {
	questionCount: number;
	durationMinutes: number;
	price?: number; // Nếu Quiz cũng có giá
}
