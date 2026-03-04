import React from "react";
import { ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import BaseDropdown from "../Auth/BaseDropDown";
const CART_MOCK_DATA = [
	{
		id: 1,
		title: "Complete Python Bootcamp: Go from zero to hero",
		instructor: "Dr. Angela Yu",
		price: 12.99,
		image: "https://img-c.udemycdn.com/course/240x135/567828_adb3_3.jpg",
	},
	{
		id: 2,
		title: "The Ultimate Web Design Course 2024",
		instructor: "Brad Traversy",
		price: 14.99,
		image: "https://img-c.udemycdn.com/course/240x135/762616_7693_3.jpg",
	},
];
const HeaderCart = () => {
	const cartCount = CART_MOCK_DATA.length;
	const totalPrice = CART_MOCK_DATA.reduce(
		(sum, item) => sum + item.price,
		0,
	);

	// 1. Phần Trigger (Cái nút hiển thị trên Header)
	const CartTrigger = (
		<div className="relative flex items-center justify-center size-10 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-primary rounded-xl transition-all">
			<ShoppingCart size={22} strokeWidth={2} />
			{cartCount > 0 && (
				<span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-primary text-white text-[10px] font-bold rounded-md border-2 border-white dark:border-slate-900 shadow-sm">
					{cartCount}
				</span>
			)}
		</div>
	);

	return (
		<BaseDropdown trigger={CartTrigger} className="w-80">
			{/* Header Dropdown */}
			<div className="p-4 border-b border-slate-100 dark:border-slate-800">
				<h3 className="font-bold text-slate-900 dark:text-white">
					Shopping Cart ({cartCount})
				</h3>
			</div>

			{/* List sản phẩm */}
			<div className="max-h-80 overflow-y-auto custom-scrollbar">
				{CART_MOCK_DATA.length > 0 ? (
					CART_MOCK_DATA.map((item) => (
						<Link
							key={item.id}
							to={`/course/${item.id}`}
							className="flex gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group border-b border-slate-50 dark:border-slate-800/50 last:border-0"
						>
							<img
								src={item.image}
								alt={item.title}
								className="size-16 rounded-md object-cover flex-shrink-0 shadow-sm"
							/>
							<div className="flex-1 min-w-0">
								<h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-primary transition-colors leading-tight">
									{item.title}
								</h4>
								<p className="text-[11px] text-slate-500 mt-1 truncate">
									{item.instructor}
								</p>
								<p className="text-sm font-bold text-primary mt-1">
									${item.price}
								</p>
							</div>
						</Link>
					))
				) : (
					<div className="p-8 text-center">
						<p className="text-slate-500 text-sm">
							Your cart is empty.
						</p>
						<Link
							to="/courses"
							className="text-primary font-bold text-sm mt-2 inline-block"
						>
							Keep shopping
						</Link>
					</div>
				)}
			</div>

			{/* Footer Dropdown */}
			{CART_MOCK_DATA.length > 0 && (
				<div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
					<div className="flex justify-between items-center mb-4">
						<span className="text-slate-600 dark:text-slate-400 font-medium text-sm">
							Total:
						</span>
						<span className="text-xl font-bold text-slate-900 dark:text-white">
							${totalPrice.toFixed(2)}
						</span>
					</div>
					<Link
						to="/cart"
						className="block w-full bg-primary hover:bg-primary/90 text-white text-center font-bold py-3 rounded-lg transition-all shadow-lg shadow-primary/20 active:scale-[0.98]"
					>
						Go to Cart
					</Link>
				</div>
			)}
		</BaseDropdown>
	);
};

export default HeaderCart;
