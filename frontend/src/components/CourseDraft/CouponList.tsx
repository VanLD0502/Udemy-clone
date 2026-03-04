import React, { useState, useMemo } from "react";
import CreateCouponModal from "./CreateCouponModal";

// --- DỮ LIỆU MẪU CHO COUPON LIST ---
const MOCK_COUPONS = [
	{
		id: 1,
		code: "WELCOME_2024",
		type: "Paid",
		discount: "50%",
		status: "active",
		expires: "2024-12-31",
		used: 45,
		limit: 100,
	},
	{
		id: 2,
		code: "FREE_FOR_FRIENDS",
		type: "Free",
		discount: "100%",
		status: "scheduled",
		expires: "2024-05-01",
		used: 0,
		limit: 50,
	},
	{
		id: 3,
		code: "BLACK_FRIDAY_OLD",
		type: "Paid",
		discount: "80%",
		status: "expired",
		expires: "2023-11-30",
		used: 200,
		limit: 200,
	},
];

const CouponList = () => {
	const [activeTab, setActiveTab] = useState("active");

	const filteredCoupons = MOCK_COUPONS.filter((c) => c.status === activeTab);

	return (
		<div className="bg-white dark:bg-[#1a222d] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
			{/* Header & Tabs */}
			<div className="px-8 pt-6 border-b border-slate-100 dark:border-slate-800">
				<h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
					Quản lý Coupon đã tạo
				</h3>
				<div className="flex gap-8">
					{["active", "scheduled", "expired"].map((tab) => (
						<button
							key={tab}
							onClick={() => setActiveTab(tab)}
							className={`pb-4 text-sm font-bold capitalize transition-all relative ${
								activeTab === tab
									? "text-primary"
									: "text-slate-400 hover:text-slate-600"
							}`}
						>
							{tab}
							{activeTab === tab && (
								<div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary animate-in fade-in zoom-in-50" />
							)}
						</button>
					))}
				</div>
			</div>

			{/* List Content */}
			<div className="p-4 sm:p-8">
				{filteredCoupons.length > 0 ? (
					<div className="grid gap-4">
						{filteredCoupons.map((coupon) => (
							<div
								key={coupon.id}
								className="group flex flex-col sm:flex-row items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 hover:border-primary/30 transition-all"
							>
								<div className="flex items-center gap-4 w-full sm:w-auto">
									<div
										className={`size-12 rounded-xl flex items-center justify-center font-black ${
											coupon.type === "Free"
												? "bg-emerald-100 text-emerald-600"
												: "bg-blue-100 text-blue-600"
										}`}
									>
										{coupon.type === "Free" ? "F" : "%"}
									</div>
									<div>
										<div className="flex items-center gap-2">
											<span className="font-mono font-bold text-slate-900 dark:text-white">
												{coupon.code}
											</span>
											<span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 font-bold uppercase">
												{coupon.discount}
											</span>
										</div>
										<p className="text-xs text-slate-500 mt-1">
											Hết hạn: {coupon.expires}
										</p>
									</div>
								</div>

								<div className="flex items-center gap-8 mt-4 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
									<div className="text-right">
										<p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">
											Đã dùng
										</p>
										<p className="text-sm font-black text-slate-700 dark:text-slate-200">
											{coupon.used} / {coupon.limit}
										</p>
									</div>
									<button className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-primary">
										<span className="material-symbols-outlined">
											content_copy
										</span>
									</button>
								</div>
							</div>
						))}
					</div>
				) : (
					<div className="py-10 text-center flex flex-col items-center">
						<span className="material-symbols-outlined text-4xl text-slate-200 mb-2">
							confirmation_number
						</span>
						<p className="text-slate-400 text-sm">
							Không có coupon nào trong mục này.
						</p>
					</div>
				)}
			</div>
		</div>
	);
};

// --- MAIN COMPONENT TÍCH HỢP ---
const CourseDraftPricing = () => {
	// ... (Giữ nguyên các State và Logic hiện tại của bạn) ...
	const [currencyKey, setCurrencyKey] = useState<string>("USD");
	const [selectedTierId, setSelectedTierId] = useState<string>("t3");
	const [isPaid, setIsPaid] = useState<boolean>(true);
	const [discount, setDiscount] = useState<number>(20);
	const [isOpenModal, setIsOpenModal] = useState<boolean>(false);

	// ... (Giữ nguyên các hàm formatPrice, v.v.) ...

	return (
		<>
			<main className="flex-1 flex justify-center md:px-3 bg-background-light dark:bg-background-dark min-h-screen">
				<div className="flex flex-col max-w-[960px] w-full gap-8">
					{/* Phần Title & Header (Cũ) */}
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
						{/* CỘT TRÁI & PHẢI HIỆN TẠI CỦA BẠN */}
						<div className="lg:col-span-8 flex flex-col gap-6">
							{/* ... Nội dung form pricing ... */}
							{/* Ở cuối cột trái, bạn có thể để Coupon List hoặc để full width bên dưới */}
						</div>

						<div className="lg:col-span-4 flex flex-col gap-6">
							{/* ... Nội dung Summary ... */}
						</div>
					</div>

					{/* --- COMPONENT MỚI THÊM VÀO ĐÂY (Dưới cùng) --- */}
					<div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
						<CouponList />
					</div>
				</div>
			</main>

			{isOpenModal && (
				<CreateCouponModal onClose={() => setIsOpenModal(false)} />
			)}
		</>
	);
};

export default CourseDraftPricing;
