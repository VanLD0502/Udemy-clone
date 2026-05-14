import type { Category, BaseCategory } from "./category";
import type { CreateBasicCourse } from "./course";
import type { User } from "./user";

export interface AuthState {
	accessToken: string;
	user: User | null;
	setAccessToken: (token: string) => void;
	clearState: () => void;
	fetchMe: () => Promise<void>;
	login: (username: string, password: string) => Promise<void>;
	logout: () => Promise<void>;
	setUser: (user: User) => void;
}

export interface CategoryState {
	categories: BaseCategory[];
	getCategories: () => Promise<void>;
	getSubCategories: (categoryId: string) => Promise<void>;
	subCategories: BaseCategory[];
	isFetchingCategories: boolean;
	isFetchingSubs: boolean;
	clearSubCategories: () => void;
}

export interface CourseState {
	courseCreateData: CreateBasicCourse;
	updateCourseCreateData: (newData: Partial<CreateBasicCourse>) => void;
	totalSteps: number;
}

export interface CourseDraftState {}
