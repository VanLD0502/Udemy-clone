export interface CreateBasicCourse {
	title: string;
	categoryId: string;
}

export interface CourseViewData {
	id: string;
	title: string;
	thumbnail: string;
	isPublished: boolean;
	studentCount?: number;
	rating?: number;
	category?: string;
	progress?: number;
}
