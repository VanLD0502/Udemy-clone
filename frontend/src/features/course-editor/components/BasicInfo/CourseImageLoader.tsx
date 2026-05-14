import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Loader2, Crop as CropIcon } from "lucide-react";
import api from "@/shared/lib/axios";
import axios from "axios";
import type { UseFormSetValue } from "react-hook-form";
import type { CourseForm } from "../CourseSubEditPage/CourseEditBasicInfo";
import ManualCropper from "./ManualCropper";
import { getMediaUrl } from "@/shared/lib/mediaUtils";

interface Props {
	setValue: UseFormSetValue<CourseForm>;
	defaultThumbnailKey?: string;
}

export default function ImageUploader({
	setValue,
	defaultThumbnailKey,
}: Props) {
	const [previewUrl, setPreviewUrl] = useState<string>(
		defaultThumbnailKey
			? getMediaUrl("images", defaultThumbnailKey)
			: "https://s.udemycdn.com/course/750x422/placeholder.jpg",
	);

	const key = useRef<string>("");
	const [isUploading, setIsUploading] = useState(false);
	const [uploadStats, setUploadStats] = useState({ loaded: 0, total: 0 });
	// States cho Crop
	const [isCropMode, setIsCropMode] = useState(false);

	const [isCropping, setIsCropping] = useState(false);
	const cropperRef = React.useRef<any>(null);

	const formatBytes = (bytes: number) => {
		if (bytes === 0) return "0 B";
		const k = 1024;
		const sizes = ["B", "KB", "MB", "GB"];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
	};

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		let lastLoaded = 0;
		setUploadStats({ loaded: 0, total: file.size });

		const statsInterval = setInterval(() => {
			setUploadStats((prev) => ({ ...prev, loaded: lastLoaded }));
		}, 200);

		try {
			setIsUploading(true);
			const response = await api.post("/assets/init", {
				bucketName: "images",
				contentType: file.type,
			});
			const { url, fields } = response.data;
			const formData = new FormData();
			Object.entries(fields).forEach(([key, value]) => {
				formData.append(key, value as string);
			});
			formData.append("file", file);

			const uploadResponse = await axios.post(url, formData, {
				onUploadProgress: (progressEvent) => {
					lastLoaded = progressEvent.loaded;
				},
			});

			if (
				uploadResponse.status === 204 ||
				uploadResponse.status === 200
			) {
				const s3Url = `${url}${fields.key}`;
				setPreviewUrl(s3Url);
				setIsCropMode(true);
			}
			console.log(fields);
			key.current = fields.key;
		} catch (error) {
			console.error("Lỗi upload:", error);
		} finally {
			clearInterval(statsInterval);
			setUploadStats((prev) => ({ ...prev, loaded: file.size }));
			setIsUploading(false);
		}
	};

	const handleCrop = async () => {
		if (cropperRef.current) {
			console.log("Cropped Data:", cropperRef.current.getCroppedData());
		}
		const { x, y, width, height } = cropperRef.current.getCroppedData();

		var response = await api.post("/assets/crop-images", {
			x,
			y,
			width,
			height,
			imagePath: key.current,
			expectedPrefix: "thumbnail",
		});

		const finalThumbnailkey = response.data;

		setValue("thumbnailKey", finalThumbnailkey, {
			shouldDirty: true,
			shouldValidate: true,
		});
		setPreviewUrl(getMediaUrl("images", finalThumbnailkey));
		setIsCropMode(false);
		setIsCropping(false);
	};

	return (
		<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full shadow-sm">
			<div className="flex flex-col md:flex-row gap-8">
				<div className="w-full md:w-[460px]">
					<div className="w-full aspect-[750/422] bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 relative group">
						{isCropMode ? (
							<ManualCropper
								imageSrc={previewUrl}
								ref={cropperRef}
								isCropping={isCropping}
							></ManualCropper>
						) : (
							<>
								<img
									src={previewUrl}
									alt="Preview"
									className={`w-full h-full object-cover ${isUploading ? "opacity-40 blur-sm" : ""}`}
								/>
								{isUploading && (
									<div className="absolute inset-0 flex items-center justify-center">
										<div className="flex flex-col items-center gap-2">
											<Loader2
												className="animate-spin text-primary"
												size={32}
											/>
											<span className="text-[10px] font-black uppercase text-primary">Uploading</span>
										</div>
									</div>
								)}
							</>
						)}
					</div>
				</div>
				<div className="flex-1 space-y-4 min-w-110">
					<p className="text-slate-700 dark:text-slate-300 text-[15px] leading-relaxed">
						Tải lên hình ảnh khóa học của bạn tại đây. Nó phải đáp
						ứng tiêu chuẩn chất lượng hình ảnh của chúng tôi để được
						chấp nhận. Hướng dẫn quan trọng: <b>750x422 pixels</b>;
						.jpg, .jpeg,. gif, hoặc .png.
					</p>

					{isCropMode ? (
						<button
							className="h-11 px-6 bg-white border-2 border-primary text-primary rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-primary/5 transition-all shadow-sm"
							type="button"
							onClick={handleCrop}
						>
							<CropIcon size={18} /> CROP IMAGE
						</button>
					) : isUploading ? (
						<div className="flex items-center gap-2 w-full">
							{" "}
							<div className="flex-1 relative h-11 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-xl overflow-hidden">
								{/* Phần Fill màu */}
								<motion.div
									initial={{ width: 0 }}
									animate={{
										width: `${(uploadStats.loaded / uploadStats.total) * 100}%`,
									}}
									className="absolute inset-y-0 left-0 bg-primary shadow-[0_0_10px_rgba(99,102,241,0.5)]"
								/>

								<div className="absolute inset-0 flex items-center px-4 justify-between">
									<span className="text-xs font-bold text-primary dark:text-indigo-300 z-10 drop-shadow-sm">
										{Math.round(
											(uploadStats.loaded /
												uploadStats.total) *
												100,
										)}
										%
									</span>
									<span className="text-xs font-medium text-slate-500 dark:text-slate-400 z-10">
										Uploading...
									</span>
								</div>
							</div>
							<button
								onClick={() => setIsUploading(false)}
								className="h-11 px-4 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 hover:border-red-300 text-slate-900 dark:text-white font-bold text-sm flex items-center transition-all rounded-xl shrink-0"
							>
								Cancel
							</button>
						</div>
					) : (
						<div className="flex items-center gap-2 w-full m-w-110">
							<div className="flex-1 h-11 px-4 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex items-center text-sm text-slate-500 truncate rounded-xl">
								No File Selected
							</div>
							<label className="h-11 px-4 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-sm flex items-center cursor-pointer transition-colors rounded-xl shrink-0">
								Upload File
								<input
									type="file"
									className="hidden"
									onChange={handleFileChange}
									accept="image/*"
									disabled={isUploading}
								/>
							</label>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
