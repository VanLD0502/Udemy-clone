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

export enum CurriculumItemClass {
	CHAPTER = "chapter",
	LECTURE = "lecture",
	QUIZ = "quiz",
}

// Các thuộc tính chung từ CurriculumItem (C#)
interface BaseItem {
	id: number;
	courseId: number;
	title: string;
	description: string;
	class: CurriculumItemClass;
}

export interface Chapter extends BaseItem {
	type: CurriculumItemClass.CHAPTER;
	children: Array<Lecture | Quiz>; // Đây là mảng con sau khi build tree
}

export interface Lecture extends BaseItem {
	type: CurriculumItemClass.LECTURE;
	isPreview: boolean;
	isDownloadable: boolean;
	duration: number;
	asset: Asset;
	resources: Asset[];
}

export interface Quiz extends BaseItem {
	type: CurriculumItemClass.QUIZ;
	durationInMinutes: number;
	passPercent: number;
	numberOfQuestions: number;
	isPreview: boolean;
}

export const buildCurriculumTree = (
	flatItems: FlatCurriculumItem[],
): Chapter[] => {
	const roots: Chapter[] = [];
	let lastChapter: Chapter | null = null;

	flatItems.forEach((item) => {
		if (item.class === CurriculumItemClass.CHAPTER) {
			// Khi gặp Chapter, tạo node mới và đặt làm "đại ca" hiện tại
			lastChapter = {
				...item,
				type: CurriculumItemClass.CHAPTER,
				children: [],
			} as Chapter;
			roots.push(lastChapter);
		} else {
			// Nếu là bài học/quiz, nhét vào Chapter vừa đi qua
			if (lastChapter) {
				lastChapter.children.push(item as Lecture | Quiz);
			}
		}
	});
	return roots;
};

// Type tổng hợp để nhận dữ liệu thô từ BE
export type FlatCurriculumItem = BaseItem & Partial<Lecture> & Partial<Quiz>;

export interface Asset {
	id: string;
	key: string;
	title: string;
	status: "Processing" | "Success" | "Failed";
	errorReason?: string;
	createdAt: string;
	assetType: "video" | "file" | "other";
	timeEstimation: number;
}
