import React, { useRef, useState } from "react";
import { Label } from "@/shared/components/ui/label";
import { Dialog, DialogContent } from "@/shared/components/ui/dialog"; // Dùng Dialog từ shadcn components
import { Button } from "@/shared/components/ui/button";
import {
	DialogClose,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/shared/components/ui/dialog";
import { Camera } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { Input } from "@/shared/components/ui/input";
import { useAuthStore } from "@/features/auth/store";
import { toast } from "sonner";
import axios from "@/shared/lib/axios";
import { cn } from "@/shared/lib/utils";
import api from "@/shared/lib/axios";

const AvatarPreviewDialog = () => {
	const { user, setUser, accessToken } = useAuthStore();
	const [open, setOpen] = useState(false);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const getInitials = (name: string) => {
		if (!name) return "??";
		return name
			.split(" ")
			.map((n) => n[0])
			.join("")
			.toUpperCase()
			.substring(0, 2);
	};

	const [avartarPreview, setAvatarPreview] = useState(
		user?.avatarUrl || "/sun.png"
	);
	const [avartar, setAvatar] = useState(user?.avatarUrl || "/sun.png");
	const [loading, setLoading] = useState(false);
	const [selectedFile, setSelectedFile] = useState<File | null>(null);

	const handleImageClick = () => {
		fileInputRef.current?.click();
	};

	const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (file) {
			setSelectedFile(file);
			const imageUrl = URL.createObjectURL(file);
			setAvatarPreview(imageUrl);

			// --- BƯỚC QUAN TRỌNG: Mở dialog ngay sau khi chọn file ---
			setOpen(true);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!selectedFile) return;
		if (loading) return; // Ngăn chặn submit khi đang tải lên

		// Gửi IFormFile lên server ở đây
		const formData = new FormData();
		formData.append("avatar", selectedFile);

		setLoading(true);
		try {
			const res = await api.post("/user/me/avatars", formData, {
				headers: {
					"Content-Type": "multipart/form-data",
					Authorization: `Bearer ${accessToken}`,
				},
			});

			setUser({
				...user!,
				avatarUrl: res.data.avatarUrl,
			});

			setAvatar(res.data.avatarUrl);
			toast.success("Cập nhật ảnh đại diện thành công!");
		} catch (err) {
			console.error("Error uploading avatar ", err);
			toast.error("Có lỗi xảy ra khi tải ảnh lên. Vui lòng thử lại.");
		}

		setLoading(false);
		// Thực hiện fetch/axios tại đây, sau đó:
		setOpen(false); // Đóng dialog khi hoàn tất
	};

	return (
		<>
			{/* Vùng hiển thị Avatar để click */}
			<div
				className="relative group cursor-pointer w-fit"
				onClick={handleImageClick}
			>
				<input
					type="file"
					ref={fileInputRef}
					className="hidden"
					accept="image/*"
					onChange={handleFileChange}
				/>

				<Avatar className="h-32 w-32 rounded-full border-4 border-white shadow-lg ring-2 ring-slate-100 transition-transform duration-500 group-hover:scale-105 overflow-hidden">
					<AvatarImage
						src={user?.avatarUrl || undefined}
						className="object-cover"
						alt="Avatar"
					/>
					<AvatarFallback className="bg-slate-200 text-slate-500 font-bold text-2xl flex items-center justify-center w-full h-full">
						{getInitials(user?.fullName || "")}
					</AvatarFallback>
				</Avatar>

				<div className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full bg-rose-500 text-white shadow-md border-2 border-white transition-all hover:bg-rose-600">
					<Camera size={16} />
				</div>
			</div>

			{/* Dialog không cần Trigger, điều khiển bằng state 'open' */}
			<Dialog open={open} onOpenChange={setOpen}>
				<DialogContent className="sm:max-w-[425px]">
					<form onSubmit={handleSubmit}>
						<DialogHeader>
							<DialogTitle>Xem trước ảnh đại diện</DialogTitle>
							<DialogDescription>
								Bạn có muốn sử dụng hình ảnh này làm ảnh đại
								diện mới không?
							</DialogDescription>
						</DialogHeader>

						<div className="flex flex-col items-center justify-center py-6 gap-4">
							{/* Hiển thị lại ảnh vừa chọn để user xác nhận */}
							<div className="h-40 w-40 rounded-full border-4 border-rose-100 overflow-hidden shadow-inner">
								<img
									src={avartarPreview}
									alt="Preview"
									className="h-full w-full object-cover"
								/>
							</div>
						</div>

						<DialogFooter>
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setOpen(false);
									setAvatarPreview(
										useAuthStore().user?.avatarUrl ||
											"/sun.png"
									); // Reset nếu hủy (tùy chọn)
								}}
							>
								Hủy
							</Button>
							<Button
								type="submit"
								className={cn(
									"bg-rose-500 hover:bg-rose-600",
									loading &&
										"opacity-50 cursor-not-allowed disabled"
								)}
							>
								Lưu thay đổi
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>
		</>
	);
};

export default AvatarPreviewDialog;
