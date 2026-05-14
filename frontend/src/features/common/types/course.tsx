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
	instagramUrl?: string;
	tikTokUrl?: string;

	// Statistics
	totalStudents?: number;
	totalReviews?: number;
	averageRating?: number;
	totalCourses?: number;

	// Recent Courses
	courses?: Course[];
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
	status: CourseStatus;
	isPaid?: boolean;
	videoLength?: number;

	// Relationships
	instructor: Instructor;
	priceTier?: { id: number; price: number };
	category?: { id: number; name: string };
	subCategory?: { id: number; name: string };

	// UI/Metadata
	students?: number;
	reviewCount?: number;
	rating?: number;
	updatedAt?: string;
	isEnrolled?: boolean;
	isOwner?: boolean;
	priceInfo: PriceResponseDto;
	discountPriceInfo?: PriceResponseDto;
	discountPercent?: number;
	maintenanceStartTime?: string | null;

	// Backend Projections
	instructorName?: string;
	promoVideoAssetId?: number | null;
	promoVideoAsset?: Asset;
}

export interface CreateBasicCourse {
	title: string;
	categoryId: string;
}

export interface CourseViewData {
	id: string;
	title: string;
	thumbnailKey: string;
	isPublished: boolean;
	status: CourseStatus;
	studentCount?: number;
	rating?: number;
	category?: string;
	progress?: number;
}

export enum CourseStatus {
	Draft = "Draft",
	PendingReview = "PendingReview",
	Published = "Published",
	Archived = "Archived",
	Rejected = "Rejected",
	Reviewing = "Reviewing",
}

export enum CourseLevel {
	Beginner = "Beginner",
	Intermediate = "Intermediate",
	Advanced = "Advanced",
	AllLevels = "AllLevels",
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
	isPendingUpdate: boolean;
	isDeleted: boolean;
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
	asset: Asset | null;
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

	// Xử lý các mục "mồ côi" (nằm trước chapter đầu tiên)
	const orphans: Array<Lecture | Quiz> = [];

	flatItems.forEach((item) => {
		if (item.class === CurriculumItemClass.CHAPTER) {
			lastChapter = {
				...item,
				type: CurriculumItemClass.CHAPTER,
				children: [],
			} as Chapter;
			roots.push(lastChapter);
		} else {
			if (lastChapter) {
				lastChapter.children.push(item as Lecture | Quiz);
			} else {
				orphans.push(item as Lecture | Quiz);
			}
		}
	});

	// Nếu có phần tử mồ côi, nhét chúng vào một Chapter ảo ở đầu
	if (orphans.length > 0) {
		const defaultChapter: Chapter = {
			id: -1, // Dummy ID
			courseId: flatItems[0]?.courseId || 0,
			title: "Bài giảng chưa phân mục",
			description:
				"Các bài giảng này cần được đưa vào một chương cụ thể.",
			class: CurriculumItemClass.CHAPTER,
			type: CurriculumItemClass.CHAPTER,
			children: orphans,
		} as Chapter;
		roots.unshift(defaultChapter);
	}

	return roots;
};

// Type tổng hợp để nhận dữ liệu thô từ BE
export type FlatCurriculumItem = BaseItem & Partial<Lecture> & Partial<Quiz>;

export interface Asset {
	id: number;
	key: string;
	title: string;
	status: "Processing" | "Success" | "Failed";
	errorReason?: string;
	createdAt: string;
	assetType: "video" | "file" | "other";
	timeEstimation: number;
}

export interface Enrollment {
	id: number;
	courseId: number;
	courseTitle: string;
	courseSlug: string;
	instructorName: string;
	thumbnailUrl: string;
	enrolledAt: string;
	progress?: number; // Optional FE-only progress for now
}
