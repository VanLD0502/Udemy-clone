import { useState, useEffect } from "react";
import api from "@/shared/lib/axios";
import { toast } from "sonner";

interface Coupon {
	id: number;
	code: string;
	type: number; // 0: FixedPrice, 1: Percentage, 2: Free
	discountValue: number;
	expiryDate: string;
	usedCount: number;
	usageLimit: number;
	isActive: boolean;
}

const CouponList = ({ courseId }: { courseId: string }) => {
	const [activeTab, setActiveTab] = useState("active");
	const [coupons, setCoupons] = useState<Coupon[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	const fetchCoupons = async () => {
		setIsLoading(true);
		try {
			const res = await api.get<Coupon[]>(
				`/coupon/instructor?courseId=${courseId}`,
			);
			setCoupons(res.data);
		} catch (error) {
			console.error("Failed to fetch coupons", error);
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		fetchCoupons();
	}, [courseId]);

	// Lọc theo trạng thái. Udemy phân loại: Active, Scheduled, Expired
	const getFilteredCoupons = () => {
		const now = new Date();
		return coupons.filter((c) => {
			const expiry = new Date(c.expiryDate);
			const isExpired = expiry < now || !c.isActive;

			if (activeTab === "active") return !isExpired;
			if (activeTab === "expired") return isExpired;
			return true;
		});
	};

	const filteredCoupons = getFilteredCoupons();

	const getCouponTypeLabel = (type: number) => {
		switch (type) {
			case 0:
				return "Fixed Price";
			case 1:
				return "Percentage";
			case 2:
				return "Free";
			default:
				return "Unknown";
		}
	};

	return (
		<div className="bg-white dark:bg-[#1a222d] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden mt-8">
			{/* Header & Tabs */}
			<div className="px-8 pt-6 border-b border-slate-100 dark:border-slate-800">
				<h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
					Quản lý Coupon đã tạo
				</h3>
				<div className="flex gap-8">
					{["active", "expired"].map((tab) => (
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
				{isLoading ? (
					<div className="py-10 text-center text-slate-400">
						Đang tải...
					</div>
				) : filteredCoupons.length > 0 ? (
					<div className="grid gap-4">
						{filteredCoupons.map((coupon) => (
							<div
								key={coupon.id}
								className="group flex flex-col sm:flex-row items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 hover:border-primary/30 transition-all"
							>
								<div className="flex items-center gap-4 w-full sm:w-auto">
									<div
										className={`size-12 rounded-xl flex items-center justify-center font-black ${
											coupon.type === 2
												? "bg-emerald-100 text-emerald-600"
												: "bg-blue-100 text-blue-600"
										}`}
									>
										{coupon.type === 2
											? "F"
											: coupon.type === 1
												? "%"
												: "$"}
									</div>
									<div>
										<div className="flex items-center gap-2">
											<span className="font-mono font-bold text-slate-900 dark:text-white">
												{coupon.code}
											</span>
											<span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 font-bold uppercase">
												{coupon.type === 2
													? "100%"
													: coupon.type === 1
														? `${coupon.discountValue}%`
														: `$${coupon.discountValue}`}
											</span>
										</div>
										<div className="flex items-center gap-2 mt-1">
											<span className="text-[10px] text-slate-400 font-bold uppercase">
												{coupon.type}
											</span>
											<span className="text-[10px] text-slate-300">
												•
											</span>
											<p className="text-xs text-slate-500">
												Hết hạn:{" "}
												{new Date(
													coupon.expiryDate,
												).toLocaleDateString()}
											</p>
										</div>
									</div>
								</div>

								<div className="flex items-center gap-8 mt-4 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
									<div className="text-right">
										<p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">
											Đã dùng
										</p>
										<p className="text-sm font-black text-slate-700 dark:text-slate-200">
											{coupon.usedCount}
											{coupon.usageLimit > 0 && (
												<span className="text-slate-400 font-normal ml-1">
													/ {coupon.usageLimit}
												</span>
											)}
										</p>
									</div>
									<button
										onClick={() => {
											navigator.clipboard.writeText(
												coupon.code,
											);
											toast.success("Đã sao chép mã!");
										}}
										className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-primary"
									>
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

export default CouponList;
