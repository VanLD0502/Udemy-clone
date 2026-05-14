import React, { useEffect } from "react";
import { ShoppingCart, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import BaseDropdown from "@/features/auth/components/BaseDropDown";
import { useCartStore } from "@/features/cart/store";
import { getMediaUrl } from "@/shared/lib/mediaUtils";

const HeaderCart = () => {
	const { items, fetchCart, removeItem, allItemsTotalInfo } = useCartStore();

	useEffect(() => {
		fetchCart();
	}, [fetchCart]);

	const cartCount = items.length;

	// 1. Phần Trigger (Nút giỏ hàng)
	const CartTrigger = (
		<div className="relative flex items-center justify-center size-10 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-primary rounded-xl transition-all cursor-pointer">
			<ShoppingCart size={20} strokeWidth={2} />
			{cartCount > 0 && (
				<span className="absolute top-1 right-1 flex items-center justify-center h-4 min-w-[16px] px-1 bg-primary text-white text-[9px] font-bold rounded-full border-2 border-white dark:border-slate-900 shadow-sm">
					{cartCount}
				</span>
			)}
		</div>
	);

	return (
		<BaseDropdown
			trigger={CartTrigger}
			className="w-80 shadow-2xl border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden"
		>
			{/* Header Dropdown */}
			<div className="p-4 bg-white dark:bg-slate-900 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
				<h3 className="font-bold text-slate-900 dark:text-white text-sm">
					Shopping Cart
				</h3>
				<span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
					{cartCount} items
				</span>
			</div>

			{/* List sản phẩm */}
			<div className="max-h-72 overflow-y-auto custom-scrollbar bg-white dark:bg-slate-900">
				{items.length > 0 ? (
					items.map((item) => (
						<div
							key={item.id}
							className="group flex gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-50 dark:border-slate-800/80 last:border-0"
						>
							<Link
								to={`/course/${item.slug}`}
								className="shrink-0"
							>
								<img
									src={item.thumbnail ? getMediaUrl("images", item.thumbnail) : "https://via.placeholder.com/150"}
									alt={item.title}
									className="size-12 rounded-lg object-cover shadow-sm border border-slate-100 dark:border-slate-800"
								/>
							</Link>
							<div className="flex-1 min-w-0">
								<Link to={`/course/${item.slug}`}>
									<h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-primary transition-colors leading-tight mb-1">
										{item.title}
									</h4>
								</Link>
								<div className="flex items-center justify-between">
									<div className="flex flex-col">
										<span className="text-[14px] font-bold text-primary">
											{item.discountedPriceInfo.formattedPrice}
										</span>
										{item.discount > 0 && (
											<span className="text-[10px] text-slate-400 line-through">
												{item.basePriceInfo.formattedPrice}
											</span>
										)}
									</div>
									<button
										onClick={(e) => {
											e.preventDefault();
											removeItem(item.id);
										}}
										className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all opacity-0 group-hover:opacity-100"
									>
										<Trash2 size={14} />
									</button>
								</div>
							</div>
						</div>
					))
				) : (
					<div className="py-10 px-6 text-center">
						<div className="size-12 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
							<ShoppingCart
								size={20}
								className="text-slate-300"
							/>
						</div>
						<p className="text-slate-500 text-xs mb-4">
							Your cart is empty.
						</p>
						<Link
							to="/"
							className="text-white bg-primary text-xs font-bold py-2 px-4 rounded-lg shadow-lg shadow-primary/20 inline-block active:scale-95 transition-all"
						>
							Explore Courses
						</Link>
					</div>
				)}
			</div>

			{/* Footer Dropdown */}
			{items.length > 0 && (
				<div className="p-4 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800">
					<div className="flex justify-between items-center mb-4">
						<span className="text-slate-500 dark:text-slate-400 font-medium text-xs uppercase tracking-wider">
							Total:
						</span>
						<span className="text-lg font-black text-slate-900 dark:text-white">
							{allItemsTotalInfo?.formattedPrice || "--"}
						</span>
					</div>
					<Link
						to="/cart"
						className="block w-full bg-primary hover:bg-primary/90 text-white text-center text-xs font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary/30 active:scale-[0.97]"
					>
						Go to Cart
					</Link>
				</div>
			)}
		</BaseDropdown>
	);
};

export default HeaderCart;
