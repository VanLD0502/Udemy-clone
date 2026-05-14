import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import CourseEditHeader from "../components/Utils/CourseEditHeader";
import CreateCouponModal from "../components/Promotions/CreateCouponModal";
import CouponList from "../components/Promotions/CouponList";
import api from "@/shared/lib/axios";
import { Info, AlertCircle } from "lucide-react";

const CourseEditPromotionPage = () => {
	const { courseId = "" } = useParams();
	const [isOpenModal, setIsOpenModal] = useState<boolean>(false);
	const [couponRefreshKey, setCouponRefreshKey] = useState(0);
	const [courseInfo, setCourseInfo] = useState<{
		isPaid: boolean;
		priceTierId: number | null;
		status: number;
	} | null>(null);
	const [couponsThisMonth, setCouponsThisMonth] = useState(0);
	const [isLoading, setIsLoading] = useState(true);

	const fetchData = useCallback(async () => {
		setIsLoading(true);
		try {
			const courseRes = await api.get(
				`/courses/${courseId}?fields[course]=isPaid,priceTierId,status,isPublished,videoLength,reviewFeedback`,
			);
			setCourseInfo(courseRes.data);

			const couponRes = await api.get(
				`/coupon/instructor?courseId=${courseId}`,
			);
			const coupons = couponRes.data || [];

			const now = new Date();
			const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
			const count = coupons.filter(
				(c: any) => new Date(c.createdAt) >= startOfMonth,
			).length;

			setCouponsThisMonth(count);
		} catch (error) {
			console.error("Lỗi khi tải dữ liệu:", error);
		} finally {
			setIsLoading(false);
		}
	}, [courseId]);

	useEffect(() => {
		fetchData();
	}, [fetchData, couponRefreshKey]);

	const isLimitReached = couponsThisMonth >= 3;

	if (isLoading) return null;

	return (
		<>
			<main className="flex-1 min-h-screen bg-[#fcfcfd] dark:bg-[#020617] pb-20 custom-scrollbar">
				<div className="flex flex-col max-w-5xl mx-auto pt-12">
					<CourseEditHeader
						title="Promotions"
						description="Quản lý mã giảm giá và các chương trình ưu đãi cho khóa học."
					/>

					<div className="flex flex-col gap-6">
						{/* Advice Banner - Shorter, cleaner */}
						<div className="p-4 bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800/50 rounded-lg flex gap-3 items-center">
							<Info
								size={18}
								className="text-indigo-600 dark:text-indigo-400 shrink-0"
							/>
							<p className="text-sm text-indigo-700 dark:text-indigo-300">
								<strong>Lời khuyên:</strong> Hãy tạo mã giảm giá
								khi khóa học đã ở trạng thái Published để thu
								hút học viên ngay lập tức.
							</p>
						</div>

						<div className="bg-white dark:bg-[#1a222d] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-8 flex flex-col gap-8 transition-all">
							<div className="flex flex-col gap-6">
								<div className="flex flex-col gap-1">
									<h3 className="text-lg font-bold text-slate-900 dark:text-white">
										Coupons
									</h3>
									<p className="text-sm text-slate-500 dark:text-slate-400">
										Mỗi tháng bạn có thể tạo tối đa 3 mã
										giảm giá cho mỗi khóa học.
									</p>
								</div>

								<div
									className={`p-6 rounded-lg border ${
										!courseInfo?.isPaid
											? "bg-slate-50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800"
											: isLimitReached
												? "bg-orange-50 dark:bg-orange-900/10 border-orange-100 dark:border-orange-800/50"
												: "bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-700"
									} transition-all`}
								>
									<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
										<div className="flex flex-col gap-1">
											<span
												className={`text-base font-bold ${isLimitReached ? "text-orange-700 dark:text-orange-400" : "text-slate-900 dark:text-white"}`}
											>
												{!courseInfo?.isPaid
													? "0 mã hiện hữu"
													: `${3 - couponsThisMonth} lượt tạo mã còn lại trong tháng`}
											</span>
											<p className="text-sm text-slate-500 dark:text-slate-400">
												{!courseInfo?.isPaid
													? "Khóa học miễn phí không thể tạo coupon."
													: isLimitReached
														? "Bạn đã dùng hết 3 lượt tạo mã của tháng này."
														: "Bạn còn " +
															(3 -
																couponsThisMonth) +
															" lượt tạo mã giảm giá."}
											</p>
										</div>

										<button
											disabled={
												!courseInfo?.isPaid ||
												isLimitReached
											}
											className={`px-6 py-2.5 rounded-lg font-bold transition-all whitespace-nowrap flex items-center gap-2
                                                ${
													!courseInfo?.isPaid ||
													isLimitReached
														? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-200 dark:border-slate-700"
														: "bg-primary text-white shadow-sm hover:bg-primary/90 active:scale-95"
												}
                                            `}
											onClick={() => setIsOpenModal(true)}
										>
											{isLimitReached && (
												<AlertCircle size={16} />
											)}
											Create coupon
										</button>
									</div>
								</div>
							</div>

							<div className="pt-4 border-t border-slate-100 dark:border-slate-800">
								<CouponList
									key={couponRefreshKey}
									courseId={courseId}
								/>
							</div>
						</div>
					</div>
				</div>
			</main>
			{isOpenModal && courseInfo && (
				<CreateCouponModal
					courseId={courseId}
					currentPriceTierId={courseInfo.priceTierId}
					onClose={() => setIsOpenModal(false)}
					onSuccess={() => {
						setCouponRefreshKey((prev) => prev + 1);
						fetchData();
					}}
				/>
			)}
		</>
	);
};

export default CourseEditPromotionPage;
