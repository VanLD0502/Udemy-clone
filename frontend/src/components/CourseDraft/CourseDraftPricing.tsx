import React, { useState, useMemo } from "react";
import CreateCouponModal from "./CreateCouponModal";
import CouponList from "./CouponList";
import CourseDraftHeader from "./CourseDraftHeader";

// --- LOGIC DATA ---
interface PriceTier {
	id: string;
	label: string;
	usd: number;
}

interface CurrencyDetails {
	rate: number;
	name: string;
	locale: string;
}

const PRICE_TIERS: PriceTier[] = [
	{ id: "t1", label: "Tier 1", usd: 19.99 },
	{ id: "t2", label: "Tier 2", usd: 29.99 },
	{ id: "t3", label: "Tier 3", usd: 49.99 },
	{ id: "t4", label: "Tier 4", usd: 79.99 },
	{ id: "t5", label: "Tier 5", usd: 99.99 },
];

const CURRENCY_CONFIG: Record<string, CurrencyDetails> = {
	USD: { rate: 1, name: "US Dollar", locale: "en-US" },
	VND: { rate: 25000, name: "Việt Nam Đồng", locale: "vi-VN" },
};

const CourseDraftPricing = () => {
	const [currencyKey, setCurrencyKey] = useState<string>("USD");
	const [selectedTierId, setSelectedTierId] = useState<string>("t3");
	const [isPaid, setIsPaid] = useState<boolean>(true);
	const [discount, setDiscount] = useState<number>(20);

	const [isOpenModal, setIsOpenModal] = useState<boolean>(false);

	const currentCurrency = CURRENCY_CONFIG[currencyKey];

	// Tạo danh sách Tier quy đổi
	const convertedTiers = useMemo(() => {
		return PRICE_TIERS.map((tier) => ({
			...tier,
			convertedValue: tier.usd * currentCurrency.rate,
			formatted: new Intl.NumberFormat(currentCurrency.locale, {
				style: "currency",
				currency: currencyKey,
			}).format(tier.usd * currentCurrency.rate),
		}));
	}, [currencyKey, currentCurrency]);

	const activeTier =
		convertedTiers.find((t) => t.id === selectedTierId) ||
		convertedTiers[0];

	// Tính toán Summary
	const basePrice = isPaid ? activeTier.convertedValue : 0;
	const actualDiscount = isPaid ? discount : 0; // Nếu Free thì discount luôn là 0
	const discountAmount = (basePrice * actualDiscount) / 100;
	const finalPrice = basePrice - discountAmount;
	const instructorRevenue = finalPrice * 0.9;

	const formatPrice = (val: number) => {
		if (!isPaid) return currencyKey === "VND" ? "0 ₫" : "$0.00";
		return new Intl.NumberFormat(currentCurrency.locale, {
			style: "currency",
			currency: currencyKey,
		}).format(val);
	};

	return (
		<>
			<main className="flex-1 flex justify-center py-10 px-4 md:px-10 bg-background-light dark:bg-background-dark min-h-screen">
				<div className="flex flex-col max-w-[960px] w-full gap-8">
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
						{/* CỘT TRÁI: THIẾT LẬP */}
						<div className="lg:col-span-12 flex flex-col gap-6">
							{/* <div className="flex flex-col gap-2 mb-2">
								<h1 className="text-3xl font-bold text-slate-900 dark:text-white">
									Pricing & Promotions
								</h1>
								<p className="text-slate-500 dark:text-slate-400">
									Thiết lập giá và các chương trình ưu đãi.
								</p>
							</div> */}
							<CourseDraftHeader
								title="Pricing & Promotions"
								description="Thiết lập giá và các chương trình ưu đãi."
							/>

							<div className="bg-white dark:bg-[#1a222d] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-8 flex flex-col gap-8 transition-all">
								{/* Lựa chọn loại khóa học */}
								<div className="flex flex-col gap-4">
									<label className="text-base font-semibold text-slate-900 dark:text-white">
										Course Type
									</label>
									<div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded-lg flex w-full max-w-sm">
										<button
											onClick={() => setIsPaid(false)}
											className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${!isPaid ? "bg-white dark:bg-slate-700 text-primary shadow-sm" : "text-slate-500"}`}
										>
											{" "}
											Free{" "}
										</button>
										<button
											onClick={() => setIsPaid(true)}
											className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${isPaid ? "bg-white dark:bg-slate-700 text-primary shadow-sm" : "text-slate-500"}`}
										>
											{" "}
											Paid{" "}
										</button>
									</div>
								</div>

								{/* Chỉ hiện khi là PAID */}
								{isPaid ? (
									<>
										<div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-2 duration-300">
											<div className="flex flex-col gap-2">
												<label className="text-sm font-medium text-slate-700 dark:text-slate-300">
													Currency
												</label>
												<select
													value={currencyKey}
													onChange={(e) =>
														setCurrencyKey(
															e.target.value,
														)
													}
													className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-3 px-4 text-slate-900 dark:text-white outline-none focus:ring-1 focus:ring-primary"
												>
													{Object.keys(
														CURRENCY_CONFIG,
													).map((key) => (
														<option
															key={key}
															value={key}
														>
															{key} -{" "}
															{
																CURRENCY_CONFIG[
																	key
																].name
															}
														</option>
													))}
												</select>
											</div>

											<div className="flex flex-col gap-2">
												<label className="text-sm font-medium text-slate-700 dark:text-slate-300">
													Base Price (Tier)
												</label>
												<select
													value={selectedTierId}
													onChange={(e) =>
														setSelectedTierId(
															e.target.value,
														)
													}
													className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-3 px-4 text-slate-900 dark:text-white outline-none font-bold text-primary"
												>
													{convertedTiers.map(
														(tier) => (
															<option
																key={tier.id}
																value={tier.id}
															>
																{tier.label} (
																{tier.formatted}
																)
															</option>
														),
													)}
												</select>
											</div>
										</div>

										<div className="h-px bg-slate-100 dark:bg-slate-700/50"></div>

										<div className="flex flex-col gap-4">
											<h3 className="text-lg font-bold text-slate-900 dark:text-white">
												Coupons
											</h3>

											<div
												className={`p-6 rounded-xl border ${
													!isPaid
														? "bg-slate-50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800"
														: "bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-700"
												} transition-all`}
											>
												<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
													<div className="flex flex-col gap-1">
														<span className="text-base font-bold text-slate-900 dark:text-white">
															{!isPaid
																? "0 coupons available"
																: "3 coupons available"}
														</span>
														<p className="text-sm text-slate-500 dark:text-slate-400">
															{!isPaid
																? "You cannot create coupons for a free course"
																: "You can create up to 3 coupons per month for this course."}
														</p>
													</div>

													<button
														disabled={!isPaid}
														className={`px-6 py-2.5 rounded-lg font-bold transition-all whitespace-nowrap
                                                    ${
														!isPaid
															? "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
															: "bg-primary text-white shadow-md shadow-primary/20 hover:bg-blue-600 active:scale-95"
													}
                                                
                                                `}
														onClick={() =>
															setIsOpenModal(true)
														}
													>
														Create coupon
													</button>
												</div>
											</div>

											{isPaid && (
												<p className="text-[13px] text-slate-400 italic px-1">
													Note: You have updated the
													coupon system. New limits
													apply to free coupons.
												</p>
											)}
										</div>

										<CouponList />
									</>
								) : (
									// Hiển thị thông báo nhẹ nhàng khi chọn Free
									<div className="p-6 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl text-center bg-slate-50 dark:bg-slate-800/30">
										<span className="material-symbols-outlined text-4xl text-slate-400 mb-2">
											volunteer_activism
										</span>
										<p className="text-slate-500 dark:text-slate-400 text-sm italic">
											Khóa học miễn phí không hỗ trợ các
											tính năng giảm giá và tiền tệ.{" "}
											<br />
											Tất cả học viên đều có thể tham gia
											mà không cần thanh toán.
										</p>
									</div>
								)}
							</div>
						</div>

						{/* CỘT PHẢI: TÓM TẮT (SUMMARY) */}
						{/* <div className="lg:col-span-4 flex flex-col gap-6">
							<div className="bg-white dark:bg-[#1a222d] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sticky top-24 shadow-sm">
								<h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
									<span className="material-symbols-outlined text-primary">
										analytics
									</span>{" "}
									Revenue Summary
								</h3>
								<div className="flex flex-col gap-4">
									<div className="flex justify-between items-center text-sm text-slate-600 dark:text-slate-300">
										<span>List Price</span>
										<span className="font-medium">
											{!isPaid
												? "FREE"
												: formatPrice(basePrice)}
										</span>
									</div>

									{isPaid && (
										<div className="flex justify-between items-center text-sm text-slate-600 dark:text-slate-300">
											<span>Discount ({discount}%)</span>
											<span className="text-red-500 font-medium">
												-{formatPrice(discountAmount)}
											</span>
										</div>
									)}

									<div className="h-px bg-slate-100 dark:bg-slate-700 my-1"></div>

									<div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
										<div className="flex flex-col gap-1">
											<span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
												{isPaid
													? "Est. Instructor Revenue"
													: "Public Status"}
											</span>
											<span
												className={`text-3xl font-bold ${isPaid ? "text-primary" : "text-green-500"}`}
											>
												{isPaid
													? formatPrice(
															instructorRevenue,
														)
													: "Free Access"}
											</span>
											<span className="text-xs text-slate-400">
												{isPaid
													? "per sale"
													: "Unrestricted"}
											</span>
										</div>
									</div>
								</div>
							</div>
						</div> */}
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
