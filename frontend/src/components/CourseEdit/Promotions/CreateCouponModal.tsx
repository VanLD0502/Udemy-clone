import { useState, useEffect } from "react";

const CreateCouponModal = ({ onClose }: { onClose: () => void }) => {
	const [isPaid, setIsPaid] = useState(true);
	const [discount, setDiscount] = useState(20);
	const [couponCode, setCouponCode] = useState("");
	const [limitUsers, setLimitUsers] = useState(1000);
	const [hasLimit, setHasLimit] = useState(true);

	// Tự tạo mã khi mở Modal
	useEffect(() => {
		setCouponCode(
			"SALE_" + Math.random().toString(36).substring(2, 7).toUpperCase(),
		);
	}, []);

	// Khi bật Free thì ép Discount về 0 (hoặc 100 tùy logic hiển thị của bạn, ở đây để 0 cho đúng nghĩa Free)
	const togglePricing = (paid: boolean) => {
		setIsPaid(paid);
		if (!paid) setDiscount(0);
		else setDiscount(20);
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
			<div className="bg-white dark:bg-[#1a222d] w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
				{/* Header */}
				<div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
					<div>
						<h2 className="text-xl font-black text-slate-900 dark:text-white">
							Quick Coupon
						</h2>
						<p className="text-xs text-slate-500 font-medium uppercase tracking-wider mt-1">
							Thiết lập mã giảm giá nhanh
						</p>
					</div>
					<button
						onClick={onClose}
						className="size-10 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-all"
					>
						<span className="material-symbols-outlined">close</span>
					</button>
				</div>

				<div className="p-8 space-y-8">
					{/* Switch: Free vs Paid */}
					<div className="space-y-3">
						<label className="text-xs font-black text-slate-400 uppercase tracking-widest">
							Loại ưu đãi
						</label>
						<div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl flex relative">
							<button
								onClick={() => togglePricing(false)}
								className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all z-10 ${!isPaid ? "text-primary bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500"}`}
							>
								Free Access
							</button>
							<button
								onClick={() => togglePricing(true)}
								className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all z-10 ${isPaid ? "text-primary bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500"}`}
							>
								Paid Discount
							</button>
						</div>
					</div>

					{/* Coupon Code & Discount Row */}
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<label className="text-xs font-black text-slate-400 uppercase">
								Mã Coupon
							</label>
							<input
								type="text"
								value={couponCode}
								onChange={(e) =>
									setCouponCode(e.target.value.toUpperCase())
								}
								className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border-none font-mono font-bold text-primary outline-none ring-2 ring-transparent focus:ring-primary/20 transition-all"
							/>
						</div>
						<div className="space-y-2">
							<label className="text-xs font-black text-slate-400 uppercase">
								Giảm giá (%)
							</label>
							<input
								type="number"
								disabled={!isPaid}
								value={discount}
								onChange={(e) =>
									setDiscount(Number(e.target.value))
								}
								className={`w-full p-4 rounded-xl font-bold outline-none transition-all ${!isPaid ? "bg-slate-200 dark:bg-slate-800 text-slate-400 opacity-50" : "bg-slate-50 dark:bg-slate-900 text-primary ring-2 ring-transparent focus:ring-primary/20"}`}
							/>
						</div>
					</div>

					{/* Limit Users Control */}
					<div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
						<div className="flex items-center justify-between">
							<div className="flex flex-col">
								<span className="font-bold text-slate-900 dark:text-white">
									Giới hạn số lượng
								</span>
								<span className="text-xs text-slate-500 italic">
									Số lượng người tối đa có thể dùng mã
								</span>
							</div>
							<button
								onClick={() => setHasLimit(!hasLimit)}
								className={`relative w-12 h-6 rounded-full transition-colors ${hasLimit ? "bg-primary" : "bg-slate-300 dark:bg-slate-700"}`}
							>
								<div
									className={`absolute top-1 size-4 bg-white rounded-full transition-all ${hasLimit ? "left-7" : "left-1"}`}
								/>
							</button>
						</div>

						{hasLimit && (
							<div className="flex items-center bg-slate-50 dark:bg-slate-900 p-2 rounded-xl border border-slate-100 dark:border-slate-800 animate-in fade-in slide-in-from-top-2">
								<button
									onClick={() =>
										setLimitUsers((prev) =>
											Math.max(1, prev - 10),
										)
									}
									className="size-10 flex items-center justify-center hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all text-slate-500"
								>
									<span className="material-symbols-outlined">
										remove
									</span>
								</button>
								<input
									type="number"
									value={limitUsers}
									onChange={(e) =>
										setLimitUsers(Number(e.target.value))
									}
									className="flex-1 bg-transparent text-center font-black text-lg outline-none"
								/>
								<button
									onClick={() =>
										setLimitUsers((prev) => prev + 10)
									}
									className="size-10 flex items-center justify-center hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all text-slate-500"
								>
									<span className="material-symbols-outlined">
										add
									</span>
								</button>
							</div>
						)}
					</div>

					{/* Expiration Notification */}
					<div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 flex gap-3">
						<span className="material-symbols-outlined text-amber-500 text-xl">
							event_upcoming
						</span>
						<p className="text-[13px] leading-relaxed text-amber-700 dark:text-amber-400 font-medium">
							<strong>Lưu ý:</strong> Coupon này sẽ tự động hết
							hạn sau <strong>7 ngày</strong> kể từ lúc tạo nếu
							bạn không tiến hành Publish khóa học.
						</p>
					</div>
				</div>

				{/* Footer */}
				<div className="px-8 py-6 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
					<button
						onClick={onClose}
						className="px-6 py-3 font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
					>
						Hủy
					</button>
					<button
						onClick={onClose}
						className="px-8 py-3 bg-primary text-white font-black rounded-xl shadow-lg shadow-primary/25 hover:-translate-y-0.5 active:scale-95 transition-all"
					>
						Tạo Coupon
					</button>
				</div>
			</div>
		</div>
	);
};

export default CreateCouponModal;
