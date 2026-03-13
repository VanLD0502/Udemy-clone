import api from "@/lib/axios";
import type { BaseCategory, Category } from "@/types/category";

export const categoryService = {
	fetchCategories: async (): Promise<BaseCategory[]> => {
		var respone = await api.get("/categories");
		return respone.data;
	},

	fetchSubCategories: async (categoryId: string): Promise<BaseCategory[]> => {
		var respone = await api.get(`/categories/${categoryId}/subcategories`);
		return respone.data;
	},
};
