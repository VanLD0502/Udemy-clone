import { useState } from "react";
import CourseHeader from "../Utils/CourseHeader";
import CreateCouponModal from "../Promotions/CreateCouponModal";
import CouponList from "../Promotions/CouponList";

const CoursePromotion = () => {
	const [isOpenModal, setIsOpenModal] = useState<boolean>(false);
	const isPaid = true;
	return (
		<>
			<main className="flex-1 min-h-screen bg-[#fcfcfd] dark:bg-[#020617] pb-20 custom-scrollbar">
				<div className="flex flex-col max-w-5xl mx-auto pt-12">
					<div className="grid grid-cols-1 lg:grid-cols-12 items-start">
						{/* CỘT TRÁI: THIẾT LẬP */}
						<div className="lg:col-span-12 flex flex-col">
							<CourseHeader
								title="Promotions"
								description="Mã khuyễn mãi giúp tăng doanh thu và thu hút học viên"
							/>

							<div className="bg-white dark:bg-[#1a222d] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-8 flex flex-col gap-8 transition-all">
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
											Note: You have updated the coupon
											system. New limits apply to free
											coupons.
										</p>
									)}
								</div>

								<CouponList />
							</div>
						</div>
					</div>
				</div>
			</main>
			{isOpenModal && (
				<CreateCouponModal onClose={() => setIsOpenModal(false)} />
			)}
		</>
	);
};

export default CoursePromotion;
