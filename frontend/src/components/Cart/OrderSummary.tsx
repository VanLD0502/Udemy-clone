import React, { useState } from "react";
import { useCartStore } from "@/stores/useCartStore";
import { Tag, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

const OrderSummary = () => {
	const { items, applyCoupon, goToCheckout, originalTotalInfo, totalDiscountInfo, grandTotalInfo } = useCartStore();
	const [couponInput, setCouponInput] = useState("");
	const [isCheckingOut, setIsCheckingOut] = useState(false);
	const navigate = useNavigate();

	// Chỉ tính tổng cho các item được chọn
	const selectedItems = items.filter((item) => item.isSelected !== false);

	const handleApplyCoupon = (e: React.FormEvent) => {
		e.preventDefault();
		if (couponInput.trim()) {
			applyCoupon(couponInput);
		}
	};

	const handleCheckout = async () => {
		setIsCheckingOut(true);
		try {
			// Truyền globalCode từ store
			const success = await goToCheckout(useCartStore.getState().globalCode);
			if (success) {
				navigate("/checkout");
			}
		} finally {
			setIsCheckingOut(false);
		}
	};

	return (
		<div className="rounded-2xl bg-white dark:bg-slate-900 p-8 shadow-xl shadow-slate-100 dark:shadow-none border border-slate-100 dark:border-slate-800 sticky top-24">
			<h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">
				Order Summary
			</h2>

			<div className="space-y-4">
				<div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
					<p className="text-sm font-medium">
						Original Price
					</p>
					<p className="text-sm font-semibold">
						{originalTotalInfo?.formattedPrice || "--"}
					</p>
				</div>
				{totalDiscountInfo && totalDiscountInfo.amount > 0 && (
					<div className="flex items-center justify-between text-green-600">
						<p className="text-sm font-medium">Discounts</p>
						<p className="text-sm font-semibold">
							-{totalDiscountInfo.formattedPrice}
						</p>
					</div>
				)}

				<div className="flex items-center justify-between border-t border-slate-50 dark:border-slate-800 pt-5 mt-2">
					<p className="text-lg font-semibold text-slate-800 dark:text-white">
						Total
					</p>
					<p className="text-3xl font-bold text-primary tracking-tight">
						{grandTotalInfo?.formattedPrice || "--"}
					</p>
				</div>
			</div>


			<button
				onClick={handleCheckout}
				disabled={selectedItems.length === 0 || isCheckingOut}
				className="mt-8 w-full flex items-center justify-center rounded-2xl bg-primary px-6 py-4 text-md font-bold text-white shadow-lg shadow-primary/20 hover:bg-blue-700 hover:shadow-primary/30 transition-all active:scale-[0.98] disabled:bg-slate-300 disabled:shadow-none"
			>
				{isCheckingOut ? "Processing..." : "Go to Checkout"}
			</button>

			{/* Promotions Section - Moved below button */}
			<div className="mt-8 pt-6 border-t border-slate-50 dark:border-slate-800">
				<label
					className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3"
					htmlFor="promo"
				>
					Promotions
				</label>
				<form onSubmit={handleApplyCoupon} className="flex gap-2">
					<div className="relative flex-1">
						<Tag
							className="absolute left-3 top-[50%] -translate-y-[50%] text-slate-400 pointer-events-none"
							size={13}
						/>
						<input
							type="text"
							id="promo"
							value={couponInput}
							onChange={(e) => setCouponInput(e.target.value)}
							placeholder="Enter coupon"
							className="block w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-transparent focus:border-primary/20 rounded-xl text-sm font-medium outline-none transition-all placeholder:text-slate-400 text-slate-700 dark:text-slate-200"
						/>
					</div>
					<button
						type="submit"
						className="px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 dark:hover:bg-white transition-all active:scale-95 whitespace-nowrap"
					>
						Apply
					</button>
				</form>
			</div>

			<div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-bold text-slate-300 uppercase tracking-tight">
				<ShieldCheck size={14} className="text-emerald-500" />
				<span>30-Day Money-Back Guarantee</span>
			</div>
		</div>
	);
};

export default OrderSummary;
