import { categoryService } from "@/features/common";
import type { CategoryState } from "@/features/common/types/store";
import { create } from "zustand"; // Bỏ /react nếu dùng bản mới, create mặc định là hook

export const useCategoryStore = create<CategoryState>((set, get) => ({
	categories: [],
	subCategories: [], // Cần biến riêng để chứa danh mục con
	isFetchingCategories: false,
	isFetchingSubs: false,

	// Lấy danh mục chính (Cha)
	getCategories: async () => {
		if (get().categories.length > 0) return; // Tránh fetch lại nếu đã có data

		set({ isFetchingCategories: true });
		try {
			const data = await categoryService.fetchCategories();
			set({ categories: data });
		} catch (error) {
			console.error("Lỗi khi fetch categories:", error);
		} finally {
			set({ isFetchingCategories: false });
		}
	},

	// Lấy danh mục phụ (Con) - Fix lỗi ghi đè categories
	getSubCategories: async (categoryId: string) => {
		if (!categoryId) return;

		set({ isFetchingSubs: true });
		try {
			const data = await categoryService.fetchSubCategories(categoryId);
			set({ subCategories: data });
		} catch (error) {
			console.error("Lỗi khi fetch subcategories:", error);
			set({ subCategories: [] });
		} finally {
			set({ isFetchingSubs: false });
		}
	},

	// Hàm bổ sung: Reset sub-categories khi cần
	clearSubCategories: () => set({ subCategories: [] }),
}));
