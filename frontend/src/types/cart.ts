import type { PriceResponseDto } from "@/types";

export interface CartItemResponse {
	id: number;
	courseId: number;
	title: string;
	priceBeforeDiscount: number;
	discountedPrice: number;
	thumbnail: string;
	discount: number;
	couponCode?: string;
	isCouponValid: boolean;
	error?: string;
	instructorName?: string;
	slug: string;
	isSelected: boolean;
	basePriceInfo: PriceResponseDto;
	discountedPriceInfo: PriceResponseDto;
}

export interface CartResponse {
	globalCode: string;
	globalDiscount: number;
	items: CartItemResponse[];
	originalTotalInfo: PriceResponseDto;
	totalDiscountInfo: PriceResponseDto;
	grandTotalInfo: PriceResponseDto;
	allItemsTotalInfo: PriceResponseDto;
}
