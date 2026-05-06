import React, { useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import { ChartPie, User, Camera, Mail, MapPin } from "lucide-react";
import AvatarPreviewDialog from "@/features/user/components/AvatarPreviewDialog";
import { useAuthStore } from "@/stores/useAuthStore";

const Profile = () => {
	// Tạo ref để kích hoạt input file khi bấm vào nút camera
	const user = useAuthStore((state) => state.user)!;
	return (
		<div className="min-h-screen bg-slate-50 p-2 md:p-10">
			{/* Grid Layout Container: Chia 12 cột */}
			<div className="mx-auto max-w-8xl grid grid-cols-12 gap-6">
				{/* === CỘT TRÁI: THÔNG TIN (Chiếm 3/12 cột ở màn hình lớn) === */}
				<div className="col-span-12 md:col-span-3">
					<div className="sticky top-10 flex flex-col items-center bg-white rounded-2xl shadow-lg border border-slate-100 p-6 overflow-hidden">
						{/* --- Avatar & Camera Section --- */}
						<AvatarPreviewDialog />
						{/* --- User Info --- */}
						<div className="mt-5 text-center w-full">
							<h2 className="text-xl font-bold text-slate-800">
								{user.fullName}
							</h2>
							<p className="text-sm font-medium text-rose-500 mt-1 bg-rose-50 inline-block px-3 py-1 rounded-full">
								Sư tử ngọt ngào 🦁
							</p>

							<div className="mt-4 flex flex-col gap-2 text-sm text-slate-500">
								<div className="flex items-center justify-center gap-2">
									<MapPin size={14} /> <span>Hà Nội, VN</span>
								</div>
							</div>
						</div>

						{/* --- Divider --- */}
						<div className="my-6 w-full border-t border-slate-100"></div>

						{/* --- Stats Section --- */}
						<div className="w-full space-y-4">
							{/* Follow Stats */}
							<div className="flex justify-between items-center text-sm">
								<div className="flex items-center gap-2 text-slate-600">
									<div className="p-2 bg-blue-50 text-blue-500 rounded-lg">
										<User size={18} />
									</div>
									<span className="font-medium">
										Người theo dõi
									</span>
								</div>
								<span className="font-bold text-slate-800">
									1.2k
								</span>
							</div>

							<div className="flex justify-between items-center text-sm">
								<div className="flex items-center gap-2 text-slate-600">
									<div className="p-2 bg-indigo-50 text-indigo-500 rounded-lg">
										<User size={18} />
									</div>
									<span className="font-medium">
										Đang theo dõi
									</span>
								</div>
								<span className="font-bold text-slate-800">
									45
								</span>
							</div>

							{/* Deck Stats */}
							<div className="flex justify-between items-center text-sm">
								<div className="flex items-center gap-2 text-slate-600">
									<div className="p-2 bg-orange-50 text-orange-500 rounded-lg">
										<ChartPie size={18} />
									</div>
									<span className="font-medium">
										Bộ đề đã làm
									</span>
								</div>
								<span className="font-bold text-slate-800">
									12
								</span>
							</div>
						</div>

						{/* --- Action Button (Ví dụ) --- */}
						<button className="mt-6 w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition-all hover:bg-rose-600 hover:shadow-lg hover:shadow-rose-200">
							Chỉnh sửa thông tin
						</button>
					</div>
				</div>

				{/* === CỘT PHẢI: NỘI DUNG CHÍNH (Chiếm 9/12 cột - Chưa làm gì) === */}
				<div className="col-span-12 md:col-span-9">
					<div className="h-full min-h-[500px] rounded-2xl border-2 border-dashed border-slate-200 bg-white/50 p-10 flex items-center justify-center text-slate-400">
						<div className="text-center">
							<p className="text-lg">
								Khu vực nội dung chính (9 cột)
							</p>
							<p className="text-sm">
								Nơi hiển thị các bài viết, biểu đồ chi tiết...
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Profile;
