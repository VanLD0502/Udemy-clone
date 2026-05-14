import React, { useState } from "react";
import { Trash2, Heart, Star, StarHalf, ShoppingCart, Loader2 } from "lucide-react";
import type { CartItemResponse } from "@/features/common/types/cart";
import { useCartStore } from "@/features/cart/store";
import { Link } from "react-router-dom";
import { getMediaUrl } from "@/shared/lib/mediaUtils";

interface CartItemProps {
	item: CartItemResponse;
}

const CartItem: React.FC<CartItemProps> = ({ item }) => {
	const { removeItem, toggleSelection } = useCartStore();
	const [isProcessing, setIsProcessing] = useState(false);

	const handleToggle = async () => {
		setIsProcessing(true);
		try {
			// Nếu đang ở giỏ hàng (isSelected=true) -> Save for later (isSelected=false)
			// Nếu đang ở mua sau (isSelected=false) -> Move to cart (isSelected=true)
			await toggleSelection(item.id as number, !item.isSelected);
		} finally {
			setIsProcessing(false);
		}
	};

	const handleRemove = async () => {
		if (window.confirm("Are you sure you want to remove this course?")) {
			setIsProcessing(true);
			try {
				await removeItem(item.id);
			} finally {
				setIsProcessing(false);
			}
		}
	};

	return (
		<div className="flex flex-col sm:flex-row gap-4 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all hover:shadow-md group items-start sm:items-stretch">
			{/* Thumbnail */}
			<Link
				to={`/course/${item.slug}`}
				className="w-24 sm:w-32 h-16 sm:h-20 flex-shrink-0 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden border border-slate-100 dark:border-slate-800"
			>
				<img
					className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
					src={item.thumbnail ? getMediaUrl("images", item.thumbnail) : "https://via.placeholder.com/150"}
					alt={item.title}
				/>
			</Link>

			{/* Info */}
			<div className="flex flex-1 flex-col justify-between w-full">
				<div className="flex justify-between items-start gap-3">
					<div className="flex-1 min-w-0">
						<Link to={`/course/${item.slug}`}>
							<h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-tight hover:text-primary transition-colors truncate">
								{item.title}
							</h3>
						</Link>
						<p className="text-[11px] text-slate-500 mt-0.5 font-medium italic">
							By {item.instructorName || "Instructor"}
						</p>

						{/* Rating Mock - Smaller */}
						{item.isSelected && (
							<div className="flex items-center mt-1 gap-1 text-[10px]">
								<span className="text-amber-500 font-bold">4.8</span>
								<div className="flex text-amber-500">
									<Star size={10} fill="currentColor" />
									<Star size={10} fill="currentColor" />
									<Star size={10} fill="currentColor" />
									<Star size={10} fill="currentColor" />
								</div>
								<span className="text-slate-400">(1.2k)</span>
							</div>
						)}
					</div>

					<div className="text-right flex-shrink-0">
						<p className="text-base font-bold text-primary">
							{item.discountedPriceInfo.formattedPrice}
						</p>
						{item.discount > 0 && (
							<p className="text-[11px] text-slate-400 line-through font-medium">
								{item.basePriceInfo.formattedPrice}
							</p>
						)}
					</div>
				</div>

				{/* Actions - Compact */}
				<div className="flex items-center gap-4 mt-2 pt-2 border-t border-slate-50 dark:border-slate-800/50">
					<button
						onClick={handleRemove}
						disabled={isProcessing}
						className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 hover:text-red-500 transition-colors disabled:opacity-50"
					>
						{isProcessing ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
						Remove
					</button>
					
					<button 
						onClick={handleToggle}
						disabled={isProcessing}
						className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 hover:text-primary transition-colors disabled:opacity-50"
					>
						{isProcessing ? (
							<Loader2 size={12} className="animate-spin" />
						) : item.isSelected ? (
							<Heart size={12} />
						) : (
							<ShoppingCart size={12} />
						)}
						{item.isSelected ? "Save for later" : "Move to cart"}
					</button>
				</div>
			</div>
		</div>
	);
};

export default CartItem;
