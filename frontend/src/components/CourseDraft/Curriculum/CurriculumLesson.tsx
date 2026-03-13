import React, { useState, useRef } from "react";
import {
	Plus,
	CheckCircle2,
	ChevronUp,
	ChevronDown,
	Video,
	FileText,
	HelpCircle,
} from "lucide-react";
import type { UploadedFile } from "../VideoStatusList";
import VideoUploadingCard from "../VideoLoadingCard";
import VideoStatusList from "../VideoStatusList";
import api from "@/lib/axios";
import axios from "axios"; // Dùng axios gốc cho việc upload lên S3/MinIO để tránh bị dính interceptors của api (nếu có)

const CurriculumLesson: React.FC<{
	lesson: { title: string; order: number };
}> = ({ lesson }) => {
	const [isAdding, setIsAdding] = useState(false);
	const [isOpen, setIsOpen] = useState(true);
	const [status, setStatus] = useState<
		"idle" | "selecting" | "uploading" | "completed"
	>("idle");
	const [uploadProgress, setUploadProgress] = useState(0);
	const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
	const [currentFileName, setCurrentFileName] = useState("");
	const fileInputRef = useRef<HTMLInputElement>(null);

	// Dùng Ref để lưu trữ dữ liệu tính toán mà không gây re-render liên tục
	const lastUpdateRef = useRef<number>(0);

	/**
	 * HÀM UPLOAD "HÀNG THẬT"
	 * Dùng chung cho cả chọn mới và Replace
	 */
	const executeUpload = async (file: File) => {
		try {
			// 1. Khởi tạo trạng thái
			setCurrentFileName(file.name);
			setStatus("uploading");
			setUploadProgress(0);
			lastUpdateRef.current = Date.now();

			// 2. Lấy Presigned URL từ Backend (EduFlow API)
			const response = await api.post("/media/init", {
				uploadType: "video",
				contentType: file.type,
			});

			const { url, fields } = response.data;

			// 3. Chuẩn bị FormData (Lưu ý: File phải nằm CUỐI CÙNG)
			const formData = new FormData();
			Object.entries(fields).forEach(([key, value]) => {
				formData.append(key, value as string);
			});
			formData.append("file", file);

			// 4. Upload trực tiếp lên Cloud (S3/MinIO)
			await axios.post(url, formData, {
				onUploadProgress: (progressEvent) => {
					const now = Date.now();
					const total = progressEvent.total || file.size;
					const percent = Math.round(
						(progressEvent.loaded * 100) / total,
					);

					// THROTTLING: Chỉ cập nhật UI sau mỗi 100ms hoặc khi xong 100%
					if (now - lastUpdateRef.current > 100 || percent === 100) {
						setUploadProgress(percent);
						lastUpdateRef.current = now;
					}
				},
			});

			await api.post("/media/video-asset", {
				key: fields.key,
				name: file.name,
			});

			// 5. Sau khi upload lên S3 thành công, tạo object file hiển thị
			const fileId = Math.random().toString(36).substr(2, 9);
			const newFile: UploadedFile = {
				id: fileId,
				filename: file.name,
				type: "Video",
				status: "processing", // Trạng thái chờ Worker băm HLS
				date: new Date().toLocaleDateString("en-GB"),
			};

			setUploadedFiles([newFile]);
			setStatus("completed");

			// Giả lập sau 10s Worker xử lý xong (Thực tế bạn sẽ dùng Socket hoặc Polling)
			setTimeout(() => {
				setUploadedFiles((prev) =>
					prev.map((f) =>
						f.id === fileId ? { ...f, status: "failed" } : f,
					),
				);
			}, 10000);
		} catch (error) {
			console.error("Upload failed:", error);
			alert("Có lỗi xảy ra khi tải video lên!");
			setStatus("selecting");
		}
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) executeUpload(file);
		// Reset input để có thể chọn lại cùng 1 file nếu cần
		if (e.target) e.target.value = "";
	};

	const handleReplace = (_fileId: string, newFile: File) => {
		executeUpload(newFile);
	};

	return (
		<div className="w-full border border-slate-200 rounded-lg overflow-hidden bg-white mb-4 shadow-sm">
			{/* Header */}
			<div className="flex items-center justify-between p-4 border-b border-slate-50">
				<div className="flex items-center gap-2">
					<CheckCircle2
						className={`w-5 h-5 ${uploadedFiles.some((f) => f.status === "success") ? "text-green-500" : "text-slate-300"}`}
					/>
					<h3 className="text-[15px] font-bold text-slate-700">
						Lecture {lesson.order}:{" "}
						<span className="ml-1 text-slate-500 font-medium">
							{lesson.title}
						</span>
					</h3>
				</div>
				<div className="flex items-center gap-3">
					{(status == "idle" || status == "selecting") && (
						<button
							onClick={() =>
								setStatus(
									status === "selecting"
										? "idle"
										: "selecting",
								)
							}
							className="flex items-center gap-1 px-4 py-1.5 border border-blue-200 rounded-lg text-blue-600 bg-blue-50/50 hover:bg-blue-100 font-bold text-sm transition-all"
						>
							<Plus className="w-4 h-4" /> Content
						</button>
					)}
					<button
						onClick={() => setIsOpen(!isOpen)}
						className="text-slate-400"
					>
						{isOpen ? <ChevronUp /> : <ChevronDown />}
					</button>
				</div>
			</div>

			{isOpen && (
				<div className="p-5 flex flex-col gap-4">
					{/* 1. Đang Upload THẬT */}
					{status === "uploading" && (
						<VideoUploadingCard
							fileName={currentFileName}
							fileSize="Processing..."
							progress={uploadProgress}
							onCancel={() => setStatus("selecting")}
						/>
					)}

					{/* 2. Menu chọn ban đầu */}
					{status === "selecting" && (
						<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2 animate-in fade-in zoom-in-95">
							<input
								type="file"
								ref={fileInputRef}
								className="hidden"
								accept="video/*"
								onChange={handleFileChange}
							/>
							<button
								onClick={() => fileInputRef.current?.click()}
								className="flex flex-col items-center justify-center p-4 bg-blue-50/30 border-2 border-dashed border-blue-200 rounded-xl hover:bg-blue-50 transition-all group"
							>
								<Video className="text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
								<span className="text-xs font-semibold text-blue-700">
									Video
								</span>
							</button>
							{/* ... Các button Quiz/Article giữ nguyên ... */}
						</div>
					)}

					{/* 3. Danh sách sau khi upload (đang xử lý hoặc đã xong) */}
					{status === "completed" && uploadedFiles.length > 0 && (
						<VideoStatusList
							files={uploadedFiles}
							onReplace={handleReplace}
						/>
					)}

					{/* Footer buttons */}
					<div className="flex flex-col gap-3">
						<button className="flex items-center gap-2 px-5 py-2 border border-blue-200 rounded-xl text-blue-600 bg-white hover:bg-blue-50 font-bold text-sm shadow-sm w-fit">
							<Plus className="w-5 h-5" /> Description
						</button>
						<button className="flex items-center gap-2 px-5 py-2 border border-blue-200 rounded-xl text-blue-600 bg-white hover:bg-blue-50 font-bold text-sm shadow-sm w-fit">
							<Plus className="w-5 h-5" /> Resources
						</button>
					</div>
				</div>
			)}
		</div>
	);
};

export default CurriculumLesson;
