import {
	X,
	ShieldCheck,
	Share2,
	Gift,
	Ticket,
	Edit,
	PlayCircle,
	ShoppingCart as CartIcon,
} from "lucide-react";
import React, { useState } from "react";
import ReactPlayer from "react-player";
import type { Course } from "@/features/common/types";
import { getMediaUrl } from "@/shared/lib/mediaUtils";
import api from "@/shared/lib/axios";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

import { useCartStore } from "@/features/cart/store";
import { useAuthStore } from "@/features/auth/store";
import { formatPrice } from "@/shared/lib/utils";

export interface CourseSidebarCardProps {
	course: Course;
	onClick: (url: string) => void;
}

const CourseSidebarCard = ({ course, onClick }: CourseSidebarCardProps) => {
	const navigate = useNavigate();
	const { user } = useAuthStore();
	const { items, addToCart, goToCheckout } = useCartStore();

	const [showCouponInput, setShowCouponInput] = useState(false);
	const [couponCode, setCouponCode] = useState("");
	const [appliedCoupon, setAppliedCoupon] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [isAddingToCart, setIsAddingToCart] = useState(false);
	const [couponResult, setCouponResult] = useState<{
		originalPrice: number;
		discountedPrice: number;
		discountAmount: number;
		message: string;
	} | null>(null);

	// Phân quyền & Trạng thái
	const isAdmin = user?.role === "Admin";
	// Kết hợp cả flag từ BE và check thủ công tại FE để đảm bảo chính xác
	const isOwner =
		course.isOwner || (user && user.id === course.instructorId?.toString());
	const isEnrolled = course.isEnrolled;
	const isInCart = items.some((item) => item.courseId === course.id);

	const currencyCode = course.priceInfo?.currencyCode || "VND";

	// Ưu tiên: 1. Coupon người dùng nhập, 2. Chiến dịch Global từ BE, 3. Giá gốc
	const displayedPrice = couponResult
		? formatPrice(couponResult.discountedPrice, currencyCode)
		: course.discountPriceInfo
			? course.discountPriceInfo.formattedPrice
			: course.priceInfo?.formattedPrice || formatPrice(19.99, "USD");

	const originalPriceFormatted =
		course.priceInfo?.formattedPrice || formatPrice(19.99, "USD");
	const originalPriceAmount =
		course.priceInfo?.amount || course.priceTier?.price || 19.99;

	const isCampaignDiscount = !!course.discountPriceInfo && !couponResult;
	const isCouponDiscount = !!couponResult && couponResult.discountAmount > 0;
	const isDiscounted = isCampaignDiscount || isCouponDiscount;

	const discountPercent = isCouponDiscount
		? Math.round((couponResult!.discountAmount / originalPriceAmount) * 100)
		: isCampaignDiscount
			? (course.discountPercent ?? 0)
			: 0;

	const thumbnailUrl =
		course.thumbnailUrl ||
		(course.thumbnailKey
			? getMediaUrl("images", course.thumbnailKey)
			: "https://via.placeholder.com/800x450");

	const promoVideoUrl = course.promoVideoAssetId
		? `${import.meta.env.VITE_STORAGE_BASE_URL || "http://localhost:9111"}/videos/${course.promoVideoAssetId}/hls/master.m3u8`
		: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

	const handleApply = async () => {
		if (!couponCode.trim()) return;
		setIsLoading(true);
		try {
			const res = await api.post("/coupon/apply", {
				code: couponCode,
				courseId: course.id,
			});
			setCouponResult(res.data);
			setAppliedCoupon(couponCode);
			setCouponCode("");
			setShowCouponInput(false);
			toast.success(res.data.message || "Applied successfully!");
		} catch (error: any) {
			toast.error(error.response?.data?.message || "Invalid coupon");
		} finally {
			setIsLoading(false);
		}
	};

	const handleRemoveCoupon = () => {
		setAppliedCoupon("");
		setCouponResult(null);
		toast.info("Coupon removed");
	};

	const handleAddToCart = async () => {
		if (isInCart) {
			navigate("/cart");
			return;
		}
		setIsAddingToCart(true);
		try {
			await addToCart(course.id, appliedCoupon || undefined);
			toast.success("Added to cart!");
		} finally {
			setIsAddingToCart(false);
		}
	};

	const handleBuyNow = async () => {
		// Gọi goToCheckout với mode Direct và kèm coupon nếu có
		const success = await goToCheckout("", course.id, appliedCoupon);
		if (success) {
			const couponQuery = appliedCoupon ? `&coupon=${appliedCoupon}` : "";
			navigate(
				`/checkout?direct=true&courseId=${course.id}${couponQuery}`,
			);
		}
	};


	const handleEnrollNow = async () => {
		setIsAddingToCart(true);
		try {
			// Gọi trực tiếp API thanh toán với provider "Free"
			const response = await api.post("/Checkout", {
				listPrice: [0],
				providerKey: "Free",
				courseId: course.id,
				type: 1, // OrderType.Direct = 1
			});

			if (response.data && response.data.transactionId) {
				toast.success("Enrolled successfully!");
				// Chuyển hướng đến trang học tập sau 1 giây
				setTimeout(() => {
					navigate(`/courses/${course.id}/preview/lecture/0`);
				}, 1000);
			}
		} catch (error: any) {
			toast.error(error.response?.data || "Enrollment failed");
		} finally {
			setIsAddingToCart(false);
		}
	};

	const isFree = originalPriceAmount === 0 || course.priceTierId === 0;

	return (
		<div className="lg:absolute lg:top-24 lg:right-0 lg:w-1/3 max-w-[380px] lg:mr-[max(2rem,calc((100vw-80rem)/2))] z-20 px-4 sm:px-0 mx-auto lg:mx-0 -mt-8 lg:mt-0">
			<div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 sticky top-24 pb-8">
				{/* Preview Section */}
				<div
					className="relative aspect-video group cursor-pointer overflow-hidden rounded-t-xl bg-black"
					onClick={() => onClick(promoVideoUrl)}
				>
					<img
						className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
						src={thumbnailUrl}
						alt="Course Preview"
					/>
					<div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300" />
					<div className="absolute inset-0 flex items-center justify-center">
						<div className="size-16 bg-white rounded-full shadow-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
							<PlayCircle size={40} className="text-slate-800" />
						</div>
					</div>
					<div className="absolute bottom-4 w-full text-center text-white font-bold text-sm drop-shadow-md">
						Preview this course
					</div>
				</div>

				<div className="p-6">
					{/* Price only shows if not enrolled/admin/owner or specifically requested */}
					<div className="flex items-end gap-3 mb-4">
						<span className="text-3xl font-bold text-slate-900 dark:text-white">
							{isFree ? "Free" : displayedPrice}
						</span>
						{isDiscounted && !isFree && (
							<>
								<span className="text-lg text-slate-500 line-through mb-1">
									{originalPriceFormatted}
								</span>
								<span className="text-sm font-bold text-primary mb-1">
									{discountPercent}% off
								</span>
							</>
						)}
					</div>

					<div className="flex flex-col gap-3 mb-6">
						{/* Conditional Action Buttons */}
						{isAdmin ? (
							<div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg text-center">
								<p className="text-sm font-bold text-slate-500 italic">
									Viewing as Administrator
								</p>
							</div>
						) : isOwner ? (
							<button
								onClick={() =>
									navigate(
										`/instructor/course/${course.id}/manage`,
									)
								}
								className="w-full bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-slate-800 transition-all active:scale-95"
							>
								<Edit size={18} />
								Go to edit
							</button>
						) : isEnrolled ? (
							<button
								onClick={() =>
									navigate(
										`/courses/${course.id}/preview/lecture/0`,
									)
								}
								className="w-full bg-primary hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all active:scale-95"
							>
								<PlayCircle size={18} />
								Go to course
							</button>
						) : (
							<>
								<button
									onClick={handleAddToCart}
									disabled={isAddingToCart}
									className="w-full bg-primary hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all active:scale-95 disabled:opacity-50"
								>
									{isAddingToCart ? (
										<span className="animate-spin size-4 border-2 border-white/30 border-t-white rounded-full"></span>
									) : isInCart ? (
										<CartIcon size={18} />
									) : null}
									{isInCart
										? "Go to cart"
										: isAddingToCart
											? "Adding..."
											: "Add to cart"}
								</button>
								<button
									onClick={
										isFree ? handleEnrollNow : handleBuyNow
									}
									disabled={isAddingToCart}
									className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold py-3 px-4 rounded-lg transition-all active:scale-95 disabled:opacity-50"
								>
									{isFree ? "Enroll now" : "Buy now"}
								</button>
							</>
						)}
					</div>

					<div className="space-y-3 mb-6">
						<h4 className="font-bold text-slate-900 dark:text-white text-sm">
							This course includes:
						</h4>
						<ul className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px] text-slate-400">
									ondemand_video
								</span>
								<span>
									{course.videoLength || "20"} hours on-demand
									video
								</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px] text-slate-400">
									description
								</span>
								<span>14 articles</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px] text-slate-400">
									download
								</span>
								<span>22 downloadable resources</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px] text-slate-400">
									all_inclusive
								</span>
								<span>Full lifetime access</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px] text-slate-400">
									smartphone
								</span>
								<span>Access on mobile and TV</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px] text-slate-400">
									emoji_events
								</span>
								<span>Certificate of completion</span>
							</li>
						</ul>
					</div>

					{/* Admin Hides Social/Coupon */}
					{!isAdmin && (
						<div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
							<button className="flex items-center gap-2 text-base font-bold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors">
								<Share2 size={20} /> Share
							</button>
							<button className="flex items-center gap-2 text-base font-bold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors">
								<Gift size={20} /> Gift
							</button>
							<button
								onClick={() =>
									setShowCouponInput(!showCouponInput)
								}
								className="flex items-center gap-2 text-base font-bold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
							>
								<Ticket size={20} /> Coupon
							</button>
						</div>
					)}
				</div>

				{/* Coupon Input Area */}
				{!isAdmin && (appliedCoupon || showCouponInput) && (
					<div className="px-6 pb-4 space-y-3">
						{appliedCoupon && (
							<div className="flex items-center justify-between p-2.5 bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-900/20 rounded-lg">
								<p className="text-xs font-bold text-green-700 uppercase">
									"{appliedCoupon}" is applied
								</p>
								<button
									onClick={handleRemoveCoupon}
									className="text-slate-400 hover:text-red-500"
								>
									<X size={16} />
								</button>
							</div>
						)}
						{showCouponInput && (
							<div className="flex gap-2">
								<input
									type="text"
									placeholder="Enter code"
									className="flex-1 text-base px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
									value={couponCode}
									onChange={(e) =>
										setCouponCode(e.target.value)
									}
								/>
								<button
									onClick={handleApply}
									disabled={isLoading}
									className="bg-primary hover:bg-blue-700 text-white text-base font-bold px-6 py-2 rounded-lg disabled:opacity-50 transition-all shadow-lg shadow-primary/20"
								>
									Apply
								</button>
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
};

export default CourseSidebarCard;
