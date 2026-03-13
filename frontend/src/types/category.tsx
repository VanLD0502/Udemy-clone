export interface Category extends BaseCategory {
	subCategories: BaseCategory[];
}

export interface BaseCategory {
	id: string;
	name: string;
	slug: string;
}
