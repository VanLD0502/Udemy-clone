import React, { useState, useRef, useEffect } from "react";
import { Camera } from "lucide-react";
import AvatarUploadModal, { type CropData } from "./AvatarUploadModal";
import { toast } from "sonner";
import api from "@/lib/axios";
import axios from "axios";
import { BaseStoreUrl } from "@/lib/storeApi";

const ProfileHeader = (avatarUrl: string) => {
	const [avatar, setAvatar] = useState(
		avatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
	);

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
			setAvatar("https://api.dicebear.com/7.x/initials/svg?seed=User");
			setKey(null);
		}
	};

	return (
		<div className="flex justify-center -mt-20 mb-10">
			<div className="relative group">
				{/* Container Avatar */}
				<div
					className={`
                relative w-40 h-40 rounded-full border-4 border-white dark:border-slate-900 
                bg-white dark:bg-slate-800 overflow-hidden shadow-lg transition-all
                ${isUploading ? "opacity-50 grayscale-[0.5] scale-95" : "group-hover:scale-[1.02]"}
            `}
				>
					<img
						src={avatar}
						alt="Main avatar"
						className={`w-full h-full object-cover transition-filter duration-300 ${isUploading ? "blur-[2px]" : ""}`}
					/>

					{/* Overlay xoay tròn khi đang upload */}
					{isUploading && (
						<div className="absolute inset-0 z-10 flex items-center justify-center bg-black/10 dark:bg-white/5">
							<div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
						</div>
					)}
				</div>

				{/* Nút Camera - Vô hiệu hóa khi đang upload để tránh spam */}
				<button
					disabled={isUploading}
					onClick={() => fileInputRef.current?.click()}
					className={`
                    absolute bottom-1 right-1 w-11 h-11 bg-primary rounded-full text-white 
                    flex items-center justify-center shadow-lg transition-all 
                    ${isUploading ? "opacity-50 cursor-not-allowed" : "hover:bg-primary-dim active:scale-90"}
                `}
				>
					<Camera size={22} fill="currentColor" />
				</button>

				{/* Input file ẩn */}
				<input
					type="file"
					ref={fileInputRef}
					className="hidden"
					accept="image/*"
					onChange={handleFileChange}
					onClick={(e) => (e.currentTarget.value = "")}
				/>
			</div>

			{/* MODAL HIỆN LÊN KHI CÓ KEY */}
			{key && (
				<AvatarUploadModal
					image={`${BaseStoreUrl}/avatars/${key}`}
					onClose={() => setKey(null)}
					onDelete={handleDelete}
					onSave={handleSave}
				/>
			)}
		</div>
	);
};

export default ProfileHeader;
