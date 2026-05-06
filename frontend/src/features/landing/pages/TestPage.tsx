import React from "react";

const TestPage = () => {
	return (
		<div className="bg-white font-sans text-slate-900 antialiased min-h-screen">
			{/* Navbar - Giữ nguyên style từ file thiết kế */}
			<nav className="bg-white fixed top-0 w-full z-50 border-b border-slate-200 shadow-sm h-16 flex items-center justify-between px-6">
				<div className="flex items-center gap-8">
					<span className="text-2xl font-bold text-blue-700">
						EduFlow
					</span>
					<div className="hidden md:flex items-center space-x-6 text-sm font-medium text-slate-600">
						<a href="#" className="hover:text-blue-700">
							Categories
						</a>
						<a href="#" className="hover:text-blue-700">
							My Learning
						</a>
						<a href="#" className="hover:text-blue-700">
							Teach
						</a>
					</div>
				</div>
				<div className="flex items-center gap-4">
					<div className="flex items-center space-x-4 text-slate-600">
						<button className="hover:text-blue-700">
							<span className="material-symbols-outlined">
								shopping_cart
							</span>
						</button>
						<button className="hover:text-blue-700">
							<span className="material-symbols-outlined">
								notifications
							</span>
						</button>
					</div>
					<div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden border border-slate-200">
						<img
							src="/api/placeholder/32/32"
							alt="Avatar"
							className="w-full h-full object-cover"
						/>
					</div>
				</div>
			</nav>

			<main className="pt-24 pb-16 max-w-6xl mx-auto px-6">
				<h1 className="text-3xl font-bold mb-8">Checkout</h1>

				<div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
					{/* Cột trái: Phương thức thanh toán & Chi tiết đơn hàng */}
					<div className="lg:col-span-2 space-y-10">
						{/* Payment Methods Section */}
						<section>
							<h2 className="text-xl font-bold mb-6">
								Payment Methods
							</h2>
							<div className="space-y-3">
								{[
									"PayPal",
									"Stripe (Credit/Debit Card)",
									"VNPAY",
								].map((method, index) => (
									<label
										key={method}
										className="relative flex items-center p-4 border rounded-lg cursor-pointer hover:bg-slate-50 border-slate-200"
									>
										<input
											type="radio"
											name="payment"
											defaultChecked={index === 0}
											className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-slate-300"
										/>
										<div className="ml-4 flex items-center justify-between w-full">
											<span className="font-medium text-slate-900">
												{method}
											</span>
											<div className="h-6 w-12 bg-slate-100 rounded flex items-center justify-center">
												<div className="w-8 h-4 bg-slate-300 rounded-sm"></div>
											</div>
										</div>
									</label>
								))}
							</div>
						</section>

						{/* Order Details Section */}
						<section>
							<h2 className="text-xl font-bold mb-6">
								Order Details
							</h2>
							<div className="divide-y divide-slate-100 border-t border-slate-100">
								<CourseItem
									title="The Complete 2024 Web Development Bootcamp"
									author="Dr. Angela Yu"
									price={12.99}
									originalPrice={84.99}
								/>
								<CourseItem
									title="100 Days of Code: The Complete Python Pro Bootcamp"
									author="Dr. Angela Yu"
									price={14.99}
									originalPrice={84.99}
								/>
							</div>
						</section>
					</div>

					{/* Cột phải: Tổng kết đơn hàng */}
					<div className="lg:col-span-1">
						<div className="sticky top-24 space-y-6">
							<div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
								<h2 className="text-lg font-bold mb-6">
									Order Summary
								</h2>
								<div className="space-y-4 text-sm text-slate-600">
									<div className="flex justify-between">
										<span>Original Price</span>
										<span>$169.98</span>
									</div>
									<div className="flex justify-between">
										<span>Discounts</span>
										<span>-$142.00</span>
									</div>
									<div className="pt-4 border-t border-slate-100 flex justify-between items-baseline">
										<span className="font-bold text-slate-900">
											Total
										</span>
										<span className="text-3xl font-extrabold text-blue-700">
											$27.98
										</span>
									</div>
								</div>

								<button className="w-full bg-blue-700 text-white font-bold py-4 rounded-lg mt-6 hover:bg-blue-800 transition-all shadow-lg shadow-blue-100">
									Complete Payment
								</button>

								<div className="mt-6 text-center text-xs text-slate-400 flex items-center justify-center gap-1">
									<span className="material-symbols-outlined text-sm">
										lock
									</span>
									Secure Connection
								</div>
							</div>

							{/* Mã giảm giá */}
							<div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
								<div className="flex items-center gap-2 mb-3">
									<span className="material-symbols-outlined text-slate-400 text-sm">
										sell
									</span>
									<span className="font-bold text-sm">
										Apply Coupon
									</span>
								</div>
								<div className="flex gap-2">
									<input
										type="text"
										placeholder="Enter coupon"
										className="flex-grow border border-slate-300 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
									/>
									<button className="bg-slate-900 text-white px-4 py-2 rounded text-sm font-bold hover:bg-slate-800">
										Apply
									</button>
								</div>
							</div>
						</div>
					</div>
				</div>
			</main>
		</div>
	);
};

// Sub-component cho từng khóa học
const CourseItem = ({
	title,
	author,
	price,
	originalPrice,
}: {
	title: string;
	author: string;
	price: number;
	originalPrice: number;
}) => (
	<div className="py-6 flex gap-4">
		<div className="w-24 h-16 bg-slate-200 rounded overflow-hidden flex-shrink-0">
			<img
				src="/api/placeholder/96/64"
				alt={title}
				className="w-full h-full object-cover"
			/>
		</div>
		<div className="flex-grow">
			<h3 className="font-bold text-slate-900 leading-snug">{title}</h3>
			<p className="text-xs text-slate-500 mt-1">By {author}</p>
		</div>
		<div className="text-right">
			<p className="font-bold text-slate-900">${price}</p>
			<p className="text-xs text-slate-400 line-through">
				${originalPrice}
			</p>
		</div>
	</div>
);

export default TestPage;
