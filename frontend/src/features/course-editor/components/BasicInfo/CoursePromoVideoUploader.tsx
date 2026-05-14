import React, { useState, useRef, useEffect } from "react";
import {
	Video,
	X,
	Loader2,
	PlayCircle,
	CheckCircle2,
	AlertCircle,
} from "lucide-react";
import { assetService } from "@/features/common";
import { getMediaUrl } from "@/shared/lib/mediaUtils";
import { toast } from "sonner";
import type { Asset } from "@/features/common/types/course";

interface CoursePromoVideoUploaderProps {
	initialAsset?: Asset | null;
	onSuccess: (assetId: number | null) => void;
}

const CoursePromoVideoUploader: React.FC<CoursePromoVideoUploaderProps> = ({
	initialAsset,
	onSuccess,
}) => {
	const [status, setStatus] = useState<
		"idle" | "uploading" | "processing" | "success" | "failed"
	>("idle");
	const [uploadProgress, setUploadProgress] = useState(0);
	const [asset, setAsset] = useState<Asset | null>(initialAsset || null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const abortControllerRef = useRef<AbortController | null>(null);

	useEffect(() => {
		if (initialAsset) {
			setAsset(initialAsset);
			if (initialAsset.status === "Processing") setStatus("processing");
			else if (initialAsset.status === "Success") setStatus("success");
			else if (initialAsset.status === "Failed") setStatus("failed");
		}
	}, [initialAsset]);

	const handleUploadClick = () => {
		fileInputRef.current?.click();
	};

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		if (!file.type.startsWith("video/")) {
			toast.error("Vui lòng chọn tệp video hợp lệ.");
			return;
		}

		try {
			setStatus("uploading");
			setUploadProgress(0);

			// Khởi tạo abort controller để có thể hủy upload
			abortControllerRef.current = new AbortController();

			const key = await assetService.uploadVideo(
				file,
				"videos",
				(percent) => {
					setUploadProgress(percent);
				},
			);

			const newAsset = await assetService.createAsset(
				key,
				file.name,
				"promo_video",
			);
			setAsset(newAsset);
			setStatus("processing");
			onSuccess(newAsset.id);
			toast.success(
				"Tải video lên thành công. Hệ thống đang xử lý video của bạn.",
			);
		} catch (error: any) {
			if (error.name === "CanceledError") {
				toast.info("Đã hủy tải video.");
			} else {
				console.error("Upload failed:", error);
				toast.error("Có lỗi xảy ra khi tải video lên.");
			}
			setStatus("idle");
		} finally {
			abortControllerRef.current = null;
			if (fileInputRef.current) fileInputRef.current.value = "";
		}
	};

	const handleCancelOrRemove = async () => {
		if (status === "uploading") {
			// Logic hủy upload thực tế cần tích hợp AbortSignal vào mediaService
			// Hiện tại ta chỉ reset UI
			setStatus("idle");
			setUploadProgress(0);
			return;
		}

		if (
			window.confirm(
				"Bạn có chắc chắn muốn xóa video giới thiệu này không?",
			)
		) {
			setAsset(null);
			setStatus("idle");
			onSuccess(null);
		}
	};

	return (
		<div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
			<div className="flex flex-col md:flex-row gap-8 p-8">
				{/* LEFT: VIDEO PREVIEW / PLACEHOLDER */}
				<div className="w-full md:w-2/5 aspect-video bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 relative group flex items-center justify-center">
					{status === "success" && asset ? (
						<video
							src={getMediaUrl("videos", asset.key)}
							className="w-full h-full object-cover"
							controls
						/>
					) : (
						<div className="flex flex-col items-center gap-2 text-slate-400">
							<PlayCircle
								size={48}
								strokeWidth={1.5}
								className="group-hover:scale-110 transition-transform duration-300"
							/>
							<span className="text-xs font-medium">
								Video Preview
							</span>
						</div>
					)}

					{status === "processing" && (
						<div className="absolute inset-0 bg-slate-900/20 backdrop-blur-[4px] flex items-center justify-center">
							<div className="flex flex-col items-center gap-3 text-white">
								<span className="text-[13px] font-black uppercase tracking-widest drop-shadow-md">
									Đang xử lý...
								</span>
							</div>
						</div>
					)}
				</div>

				{/* RIGHT: CONTENT & CONTROLS */}
				<div className="flex-1 flex flex-col justify-center gap-5">
					<div className="space-y-2">
						<h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
							Video giới thiệu
						</h3>
						<p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
							Một video giới thiệu hấp dẫn sẽ giúp học viên hiểu
							rõ hơn về nội dung và phương pháp giảng dạy của bạn,
							giúp khóa học thu hút hơn.
						</p>
					</div>

					<div className="flex flex-col gap-4">
						{status === "idle" && (
							<button
								type="button"
								onClick={handleUploadClick}
								className="w-fit flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all font-bold text-slate-700 dark:text-slate-200 shadow-sm"
							>
								<Video size={18} />
								<span>Tải video lên</span>
							</button>
						)}

						{status === "uploading" && (
							<div className="space-y-3 animate-in fade-in duration-300">
								<div className="flex items-center justify-between text-sm mb-1">
									<span className="font-bold text-primary flex items-center gap-2">
										<Loader2
											size={16}
											className="animate-spin"
										/>
										Đang tải lên...
									</span>
									<span className="font-mono font-bold text-slate-500">
										{uploadProgress}%
									</span>
								</div>
								<div className="flex items-center gap-3">
									<div className="flex-1 h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
										<div
											className="h-full bg-primary transition-all duration-300 ease-out"
											style={{
												width: `${uploadProgress}%`,
											}}
										/>
									</div>
									<button
										onClick={handleCancelOrRemove}
										className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 rounded-lg transition-colors"
										title="Hủy tải lên"
									>
										<X size={20} />
									</button>
								</div>
							</div>
						)}

						{(status === "processing" ||
							status === "success" ||
							status === "failed") && (
							<div className="space-y-4 animate-in slide-in-from-bottom-2 duration-300">
								<div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl">
									<div className="flex items-center gap-3 min-w-0">
										{status === "processing" ? (
											<div className="w-5 h-5 rounded-full border-2 border-amber-500/30 flex items-center justify-center shrink-0">
												<div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
											</div>
										) : status === "success" ? (
											<CheckCircle2
												size={20}
												className="text-green-500 shrink-0"
											/>
										) : (
											<AlertCircle
												size={20}
												className="text-red-500 shrink-0"
											/>
										)}
										<div className="flex flex-col min-w-0">
											<span className="text-[13px] font-bold text-slate-700 dark:text-slate-200 truncate">
												{asset?.title || "Promotion Video"}
											</span>
											<span
												className={`text-[11px] font-bold uppercase tracking-wider ${
													status === "processing"
														? "text-amber-500"
														: status === "success"
															? "text-green-500"
															: "text-red-500"
												}`}
											>
												{status === "processing"
													? "Hệ thống đang xử lý..."
													: status === "success"
														? "Đã sẵn sàng"
														: "Xử lý thất bại"}
											</span>
										</div>
									</div>
									<button
										onClick={handleCancelOrRemove}
										className="ml-4 p-2 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-400 hover:text-red-500 rounded-lg transition-all"
										title="Xóa video"
									>
										<X size={18} />
									</button>
								</div>
							</div>
						)}
					</div>
				</div>
			</div>

			{status === "processing" && (
				<div className="px-8 pb-8 animate-in fade-in slide-in-from-top-2 duration-500">
					<div className="p-4 bg-amber-50/50 dark:bg-amber-950/10 border border-amber-100 dark:border-amber-900/30 rounded-xl">
						<div className="flex gap-3">
							<AlertCircle
								size={18}
								className="text-amber-500 shrink-0 mt-0.5"
							/>
							<p className="text-[13px] leading-relaxed text-amber-700 dark:text-amber-400 font-medium">
								Hệ thống đang xử lý có thể mất một khoảng thời
								gian. Khi cập nhật xong bạn hãy{" "}
								<span className="font-black text-amber-600 dark:text-amber-300">
									Reload
								</span>{" "}
								lại trang để xem video.
								<br />
								<span className="text-red-500 font-black">
									Lưu ý:
								</span>{" "}
								Hãy nhấn{" "}
								<span className="font-black underline decoration-red-500/30">
									LƯU
								</span>{" "}
								trước khi reload để không mất dữ liệu.
							</p>
						</div>
					</div>
				</div>
			)}

			<input
				type="file"
				ref={fileInputRef}
				onChange={handleFileChange}
				className="hidden"
				accept="video/*"
			/>
		</div>
	);
};

export default CoursePromoVideoUploader;
