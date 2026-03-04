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
import VideoUploadingCard from "./VideoLoadingCard.tsx";
import VideoStatusList from "./VideoStatusList.tsx";
import type { UploadedFile } from "./VideoStatusList.tsx";

const CurriculumLesson: React.FC<{
	lesson: { title: string; order: number };
}> = ({ lesson }) => {
	const [isOpen, setIsOpen] = useState(true);
	const [status, setStatus] = useState<
		"idle" | "selecting" | "uploading" | "completed"
	>("idle");
	const [uploadProgress, setUploadProgress] = useState(0);
	const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
	const [currentFileName, setCurrentFileName] = useState("");
	const fileInputRef = useRef<HTMLInputElement>(null);

	// Hàm xử lý Upload dùng chung cho cả chọn mới và Replace
	const startUpload = (file: File) => {
		setCurrentFileName(file.name);
		setStatus("uploading");
		setUploadProgress(0);

		let p = 0;
		const interval = setInterval(() => {
			p += 5;
			if (p >= 100) {
				clearInterval(interval);
				setUploadProgress(100);

				// Giả lập delay nhẹ sau khi xong 100% rồi mới hiện bảng list
				setTimeout(() => {
					const fileId = Math.random().toString();
					const newFile: UploadedFile = {
						id: fileId,
						filename: file.name,
						type: "Video",
						status: "processing",
						date: new Date().toLocaleDateString("en-GB"),
					};

					setStatus("completed");
					setUploadedFiles([newFile]); // Luôn giữ mảng 1 phần tử như yêu cầu

					// Giả lập 10 giây sau chuyển từ Processing sang Success
					setTimeout(() => {
						setUploadedFiles((prev) =>
							prev.map((f) =>
								f.id === fileId
									? { ...f, status: "success" }
									: f,
							),
						);
					}, 10000);
				}, 800);
			} else {
				setUploadProgress(p);
			}
		}, 100);
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			startUpload(file);
			e.target.value = ""; // Reset input
		}
	};

	// Hàm này được gọi từ component VideoStatusList khi nhấn nút Replace
	const handleReplace = (fileId: string, newFile: File) => {
		startUpload(newFile);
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
							📄 {lesson.title}
						</span>
					</h3>
				</div>
				<div className="flex items-center gap-3">
					<button
						onClick={() =>
							setStatus(
								status === "selecting" ? "idle" : "selecting",
							)
						}
						className="flex items-center gap-1 px-4 py-1.5 border border-blue-200 rounded-lg text-blue-600 bg-blue-50/50 hover:bg-blue-100 font-bold text-sm transition-all"
					>
						<Plus className="w-4 h-4" /> Content
					</button>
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
					{/* 1. Đang Upload (Hiện khi mới chọn hoặc khi Replace) */}
					{status === "uploading" && (
						<VideoUploadingCard
							fileName={currentFileName}
							fileSize="..."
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
							<button className="opacity-50 flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-200 rounded-xl cursor-not-allowed">
								<FileText className="text-slate-400 mb-2" />
								<span className="text-xs font-semibold text-slate-500">
									Article
								</span>
							</button>
							<button className="opacity-50 flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-200 rounded-xl cursor-not-allowed">
								<HelpCircle className="text-slate-400 mb-2" />
								<span className="text-xs font-semibold text-slate-500">
									Quiz
								</span>
							</button>
						</div>
					)}

					{/* 3. Sau khi upload xong (Processing/Success) */}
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
