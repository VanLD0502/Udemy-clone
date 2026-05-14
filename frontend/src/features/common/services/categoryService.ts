import api from "@/shared/lib/axios";
import type {
	AdminCategory,
	AdminCategoryPagedResponse,
	BaseCategory,
} from "@/features/common/types/category";

export const categoryService = {
	fetchCategories: async (): Promise<BaseCategory[]> => {
		var respone = await api.get("/categories");
		return respone.data;
	},

	fetchSubCategories: async (categoryId: string): Promise<BaseCategory[]> => {
		var respone = await api.get(`/categories/${categoryId}/subcategories`);
		return respone.data;
	},

	// Admin methods
	fetchAdminCategories: async (
		page: number,
		pageSize: number,
		isActive?: boolean,
		searchTerm?: string
	): Promise<AdminCategoryPagedResponse> => {
		const response = await api.get("/admin/categories", {
			params: { page, pageSize, isActive, searchTerm },
		});
		return response.data;
	},

	createCategory: async (data: any): Promise<number> => {
		const response = await api.post("/admin/categories", data);
		return response.data;
	},

	updateCategory: async (id: number, data: any): Promise<boolean> => {
		const response = await api.put(`/admin/categories/${id}`, data);
		return response.data;
	},

	acceptCategory: async (id: number): Promise<boolean> => {
		const response = await api.patch(`/admin/categories/${id}/accept`);
		return response.data;
	},

	removeCategory: async (id: number): Promise<boolean> => {
		const response = await api.delete(`/admin/categories/${id}/remove`);
		return response.data;
	},
};
