export interface Category extends BaseCategory {
	subCategories: BaseCategory[];
}

export interface BaseCategory {
	id: string;
	name: string;
	slug: string;
	description?: string;
}

export interface AdminCategory extends BaseCategory {
	isActive: boolean;
	iconUrl?: string;
	createdBy?: number;
	createdAt: string;
	updatedAt: string;
	parentCategoryId?: number;
	subCategories: AdminCategory[];
}

export interface AdminCategoryPagedResponse {
	items: AdminCategory[];
	totalCount: number;
	pageNumber: number;
	pageSize: number;
	totalPages: number;
}
