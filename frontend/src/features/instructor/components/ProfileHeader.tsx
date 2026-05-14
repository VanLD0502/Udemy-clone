import React, { useState, useRef, useEffect } from "react";
import { Camera } from "lucide-react";
import AvatarUploadModal, { type CropData } from "./AvatarUploadModal";
import { toast } from "sonner";
import api from "@/shared/lib/axios";
import axios from "axios";
import { getMediaUrl } from "@/shared/lib/mediaUtils";
import { useAuthStore } from "@/features/auth/store";

const ProfileHeader = ({ avatarUrl }: { avatarUrl: string | null }) => {
	const user = useAuthStore((state) => state.user);
	const [avatar, setAvatar] = useState(avatarUrl);

	const getInitials = (name: string) => {
		if (!name) return "??";
		return name
			.split(" ")
			.map((n) => n[0])
			.join("")
			.toUpperCase()
			.substring(0, 2);
	};

	const [key, setKey] = useState<string | null>(null); // URL từ MinIO
	const [isUploading, setIsUploading] = useState(false);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const handleSave = async (cropData: CropData) => {
		try {
			const response = await api.patch("/user/avatar", {
				imagePath: key,
				x: cropData.x,
				y: cropData.y,
				width: cropData.width,
				height: cropData.height,
			});

			const finalImageUrl = response.data;
			setAvatar(finalImageUrl);
			setKey(null);
		} catch (error) {
			toast.error("Failed to crop and save image. Please try again.");
		}
	};

	const uploadThumbnail = async (file: File): Promise<string> => {
		let key = "";
		setIsUploading(true);
		try {
			var response = await api.post("/assets/init", {
				bucketName: "avatars",
				contentType: file.type,
			});

			const { url, fields } = response.data;
			const formData = new FormData();
			Object.entries(fields).forEach(([key, value]) => {
				formData.append(key, value as string);
			});
			formData.append("file", file);

			await axios.post(url, formData);
			key = fields["key"] as string;
		} finally {
			setIsUploading(false);
			setIsUploading(false);
		}

		return key;
	};

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			const uploadedKey = await uploadThumbnail(file);
			setKey(uploadedKey);
		}
	};

	const handleDelete = () => {
		if (window.confirm("Bạn có chắc muốn xóa ảnh?")) {
			setAvatar(null);
			setKey(null);
		}
	};

	return (
		<div className="flex justify-center -mt-20 mb-10">
			{/* Root Container: Phải là relative để camera và lửa bám vào đây */}
			<div className="relative group w-40 h-40">
				{/* 1. Lớp hiệu ứng lửa (Nằm ngoài cùng, phía sau avatar) */}
				<div className="fire-ring">
					<div className="fire-particle"></div>
					<div className="fire-particle"></div>
					<div className="fire-particle"></div>
					<div className="fire-particle"></div>
				</div>

				{/* 2. Container chính của Avatar (Có overflow-hidden để bo tròn ảnh) */}
				<div
					className={`
                        relative z-10 w-full h-full rounded-full border-4 border-white dark:border-slate-900 
                        bg-white dark:bg-slate-800 overflow-hidden shadow-lg transition-all
                        ${isUploading ? "opacity-50 grayscale-[0.5] scale-95" : "group-hover:scale-[1.02]"}
                    `}
				>
					{avatar ? (
						<img
							src={avatar}
							alt="Main avatar"
							className={`w-full h-full object-cover transition-filter duration-300 ${isUploading ? "blur-[2px]" : ""}`}
						/>
					) : (
						<div className="size-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 font-bold text-4xl">
							{getInitials(user?.fullName || "")}
						</div>
					)}

					{isUploading && (
						<div className="absolute inset-0 z-20 flex items-center justify-center bg-black/10">
							<div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
						</div>
					)}
				</div>

				{/* 3. Nút Camera - Nằm ngoài container overflow-hidden để không bị cắt */}
				<button
					disabled={isUploading}
					onClick={() => fileInputRef.current?.click()}
					className={`
						absolute -bottom-1 -right-1 z-30 w-11 h-11 
						bg-white dark:bg-slate-800
						border-2 border-sky-100 dark:border-sky-900
						rounded-full flex items-center justify-center shadow-lg transition-all 
						${isUploading ? "opacity-50 cursor-not-allowed" : "hover:scale-110 active:scale-90 animate-bling"}
					`}
				>
					{/* Màu xanh biển nhạt 'sky-400' cực kỳ hợp với hiệu ứng lấp lánh */}
					<Camera
						size={22}
						strokeWidth={2.5}
						className="text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]"
					/>
				</button>

				<input
					type="file"
					ref={fileInputRef}
					className="hidden"
					accept="image/*"
					onChange={handleFileChange}
					onClick={(e) => (e.currentTarget.value = "")}
				/>
			</div>

			{key && (
				<AvatarUploadModal
					image={getMediaUrl("avatars", key)}
					onClose={() => setKey(null)}
					onDelete={handleDelete}
					onSave={handleSave}
				/>
			)}
		</div>
	);
};

export default ProfileHeader;
