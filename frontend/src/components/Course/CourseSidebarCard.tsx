import { X } from "lucide-react";
import React, { useState } from "react";

export interface CourseSidebarCardProps {
	onClick: (url: string) => void; // Nhận hàm onClick từ props
}
const CourseSidebarCard = ({ onClick }: CourseSidebarCardProps) => {
	const [showCouponInput, setShowCouponInput] = useState(false);
	// Quản lý mã coupon hiện tại
	const [couponCode, setCouponCode] = useState("");
	const [appliedCoupon, setAppliedCoupon] = useState("MT260302G1A"); // Mặc định như ảnh

	const handleApply = () => {
		if (couponCode.trim()) {
			setAppliedCoupon(couponCode);
			setCouponCode("");
			setShowCouponInput(false);
		}
	};
	return (
		<div className="lg:absolute lg:top-24 lg:right-0 lg:w-1/3 max-w-[380px] lg:mr-[max(2rem,calc((100vw-80rem)/2))] z-20 px-4 sm:px-0 mx-auto lg:mx-0 -mt-8 lg:mt-0">
			<div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-slate-200 sticky top-24 pb-10">
				{/* --- Phần Video Preview (đã được sửa) --- */}
				<div
					className="relative aspect-video group cursor-pointer overflow-hidden rounded-t-xl"
					onClick={() =>
						onClick(
							"https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
						)
					}
				>
					<img
						className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
						alt="Course Preview"
						src="https://lh3.googleusercontent.com/aida-public/AB6AXuBcwPRSxQLNSyLtewXFJ_CnwU0U35xDAoALUB17XQaLlIo8sI7ecXAlq2wXQfHTrQAA5YM_xdLvU19XjSumefab5atY0VjwkeUItTzk_ALSbDJtJ67hIvpRGy5X57o87JTVqFo42LKC7fFiP0SOMo9wQhxoKCzjlBafo5XK3gwGjjx1eeQ9j1gEluf0Xz4BTvxpDGL_W3u7MDcHs25Ytj_l_Yr1UStdpe2-HplOVEsw5-yRPDDfZVSnj-YwzhCtj69IJjOdyZZQbO8u"
					/>

					{/* Overlay tối nhẹ */}
					<div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300" />

					{/* Container nút Play */}
					<div className="absolute inset-0 flex items-center justify-center">
						{/* Vòng tròn trắng */}
						<div className="w-16 h-16 bg-white rounded-full shadow-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
							{/* Icon Play: Đã fix lỗi nghiêng và bo góc siêu mịn */}
							<svg
								viewBox="0 0 24 24"
								className="w-9 h-9 text-[#4d4d54] fill-current"
								style={{ transform: "translateX(2px)" }} // Đẩy nhẹ sang phải để bù trừ thị giác cho tam giác
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M18.89 10.513l-10.8-6.19a2.251 2.251 0 00-3.34 1.96v11.434a2.25 2.25 0 003.34 1.96l10.8-6.19a2.25 2.25 0 000-3.924z"
									strokeLinejoin="round"
									strokeLinecap="round"
								/>
							</svg>
						</div>
					</div>

					{/* Chữ Preview */}
					<div className="absolute bottom-4 w-full text-center text-white font-bold text-base drop-shadow-md pointer-events-none">
						Preview this course
					</div>
				</div>
				<div className="p-6">
					<div className="flex items-end gap-3 mb-4">
						<span className="text-3xl font-bold text-slate-900">
							$12.99
						</span>
						<span className="text-lg text-slate-500 line-through mb-1">
							$84.99
						</span>
						<span className="text-sm font-medium text-primary mb-1">
							85% off
						</span>
					</div>
					<div className="flex items-center gap-2 text-[#b32d0f] text-sm mb-6">
						<span className="material-symbols-outlined text-[18px]">
							alarm
						</span>
						<span className="font-bold">
							5 hours left at this price!
						</span>
					</div>
					<div className="flex flex-col gap-3 mb-4">
						<button className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-4 rounded-lg shadow-lg shadow-primary/30 transition-all active:scale-[0.98]">
							Add to cart
						</button>
						<button className="w-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-900 font-bold py-3 px-4 rounded-lg transition-colors">
							Buy now
						</button>
					</div>
					<p className="text-center text-xs text-slate-500 mb-6">
						30-Day Money-Back Guarantee
					</p>
					<div className="space-y-3">
						<h4 className="font-bold text-slate-900 text-sm">
							This course includes:
						</h4>
						<ul className="text-sm text-slate-600 space-y-2">
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px]">
									ondemand_video
								</span>
								<span>48.5 hours on-demand video</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px]">
									description
								</span>
								<span>14 articles</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px]">
									download
								</span>
								<span>22 downloadable resources</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px]">
									all_inclusive
								</span>
								<span>Full lifetime access</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px]">
									smartphone
								</span>
								<span>Access on mobile and TV</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="material-symbols-outlined text-[20px]">
									emoji_events
								</span>
								<span>Certificate of completion</span>
							</li>
						</ul>
					</div>
					<div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
						<button className="text-sm font-medium text-slate-900 underline">
							Share
						</button>
						<button className="text-sm font-medium text-slate-900 underline">
							Gift this course
						</button>
						<button
							className="text-sm font-medium text-slate-900 underline"
							onClick={() => setShowCouponInput(!showCouponInput)}
						>
							Apply Coupon
						</button>
					</div>
				</div>

				{/* 6. Coupon Section Logic */}

				{/* --- Section Coupon đã được sửa --- */}
				<div className="px-6 mt-4 space-y-4">
					{appliedCoupon && (
						<div className="border border-dashed border-slate-400 p-3 relative bg-slate-50/50 flex justify-between items-center">
							<div>
								<p className="text-slate-600 text-sm font-bold">
									<span className="uppercase">
										{appliedCoupon}
									</span>{" "}
									is applied
								</p>
								<p className="text-slate-500 text-xs">
									Udemy coupon
								</p>
							</div>
							<button
								onClick={() => setAppliedCoupon("")}
								className="text-slate-400 hover:text-red-500"
							>
								<X size={18} />
							</button>
						</div>
					)}

					{showCouponInput && (
						<div className="flex gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
							<input
								type="text"
								placeholder="Enter Coupon"
								className="flex-1 border border-slate-300 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors"
								value={couponCode}
								onChange={(e) => setCouponCode(e.target.value)}
							/>
							<button
								onClick={handleApply}
								className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-6 rounded-lg shadow-md shadow-primary/20 transition-all active:scale-[0.95] text-sm"
							>
								Apply
							</button>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default CourseSidebarCard;
