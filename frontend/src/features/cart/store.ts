/**
 * Cart feature — Zustand store.
 */
import { create } from "zustand";
import api from "@/shared/lib/axios";
import type { CartResponse, CartItemResponse } from "@/features/common/types/cart";
import { toast } from "sonner";
import type { PriceResponseDto } from "@/features/common/types";

interface CartState {
	items: CartItemResponse[];
	globalCode: string;
	globalDiscount: number;
	isLoading: boolean;

	// Localization info
	originalTotalInfo?: PriceResponseDto;
	totalDiscountInfo?: PriceResponseDto;
	grandTotalInfo?: PriceResponseDto;
	allItemsTotalInfo?: PriceResponseDto;

	// Actions
	fetchCart: () => Promise<void>;
	addToCart: (courseId: number, couponCode?: string) => Promise<void>;
	removeItem: (cartItemId: number) => Promise<void>;
	toggleSelection: (cartItemId: number, isSelected: boolean) => Promise<void>;
	applyCoupon: (code: string) => Promise<void>;
	goToCheckout: (
		globalCode?: string,
		courseId?: number,
		courseCouponCode?: string,
	) => Promise<boolean>;

}

export const useCartStore = create<CartState>((set, get) => ({
	items: [],
	globalCode: "",
	globalDiscount: 0,
	isLoading: false,

	fetchCart: async (couponCode?: string) => {
		set({ isLoading: true });
		try {
			const response = await api.get<CartResponse>("/Cart", {
				params: { couponCode },
			});

			const newCode = response.data.globalCode;

			set({
				items: response.data.items || [],
				globalCode: newCode,
				globalDiscount: response.data.globalDiscount,
				originalTotalInfo: response.data.originalTotalInfo,
				totalDiscountInfo: response.data.totalDiscountInfo,
				grandTotalInfo: response.data.grandTotalInfo,
				allItemsTotalInfo: response.data.allItemsTotalInfo,
			});

			if (couponCode) {
				if (
					newCode &&
					newCode.toLowerCase() === couponCode.trim().toLowerCase()
				) {
					toast.success(`Đã áp dụng mã: ${newCode}`);
				} else if (newCode) {
					toast.info(
						`Hệ thống đã tự động chọn mã ưu đãi tốt nhất cho bạn: ${newCode}`,
					);
				} else {
					toast.error("Mã giảm giá không hợp lệ hoặc đã hết hạn.");
				}
			}
		} catch (error) {
			console.error("Failed to fetch cart:", error);
		} finally {
			set({ isLoading: false });
		}
	},

	addToCart: async (courseId: number, couponCode?: string) => {
		try {
			await api.post("/Cart", { courseId, couponCode });
			toast.success("Added to cart successfully");
			await get().fetchCart();
		} catch (error: any) {
			toast.error(error.response?.data || "Failed to add to cart");
		}
	},

	removeItem: async (cartItemId: number) => {
		try {
			await api.delete(`/Cart/${cartItemId}`);
			toast.success("Item removed");
			await get().fetchCart();
		} catch (error) {
			toast.error("Failed to remove item");
		}
	},

	toggleSelection: async (cartItemId: number, isSelected: boolean) => {
		try {
			await api.patch("/Cart/toggle-selection", {
				cartItemId,
				isSelected,
			});
			set((state) => ({
				items: state.items.map((item) =>
					item.id === cartItemId ? { ...item, isSelected } : item,
				),
			}));
			await get().fetchCart();
		} catch (error) {
			toast.error("Failed to update selection");
		}
	},

	applyCoupon: async (code: string) => {
		await get().fetchCart(code);
	},
	goToCheckout: async (
		globalCode: string = "",
		courseId: number = 0,
		courseCouponCode: string = "",
	) => {
		try {
			await api.post("/Checkout/go-to-checkout", {
				courseId: courseId,
				globalCode: globalCode,
				courseCouponCode: courseCouponCode,
			});
			return true;
		} catch (error: any) {
			toast.error(error.response?.data || "Checkout validation failed");
			return false;
		}
	},

}));
