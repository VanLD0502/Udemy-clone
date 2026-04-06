import React, { useRef, useState } from "react";
import {
	Loader2,
	CheckCircle2,
	AlertCircle,
	Play,
	ChevronDown,
	User,
	GraduationCap,
	RefreshCcw,
} from "lucide-react";
import type { is } from "zod/v4/locales";

export interface UploadedFile {
	id: string;
	title: string;
	status: "Processing" | "Success" | "Failed";
	createdAt: string;
	errorReason?: string;
	assetType: "Video" | "File" | "Other";
}

interface Props {
	file: UploadedFile;
	onReplace: (fileId: string, newFile: File) => void;
	onPreview?: (fileId: string, mode: "instructor" | "student") => void;
}

const LectureMainAsset: React.FC<Props> = ({ file, onReplace, onPreview }) => {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const activeFileId = useRef<string | null>(null);

	const [openPreviewId, setOpenPreviewId] = useState<string | null>(null);
	const [openErrorId, setOpenErrorId] = useState<string | null>(null);

	const handleReplaceClick = (id: string) => {
		activeFileId.current = id;
		fileInputRef.current?.click();
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file && activeFileId.current) {
			onReplace(activeFileId.current, file);
			e.target.value = "";
			setOpenErrorId(null);
		}
	};

	const togglePreviewMenu = (id: string) => {
		setOpenPreviewId(openPreviewId === id ? null : id);
		setOpenErrorId(null);
	};

	const toggleErrorMenu = (id: string) => {
		setOpenErrorId(openErrorId === id ? null : id);
		setOpenPreviewId(null);
	};

	return (
		<div className="w-full bg-white border border-slate-200 rounded-xl overflow-hidden mt-2 shadow-sm animate-in fade-in duration-500">
			<input
				type="file"
				className="hidden"
				ref={fileInputRef}
				onChange={handleFileChange}
				accept="video/*"
			/>
			<table className="w-full text-left border-collapse">
				<thead>
					<tr className="border-b border-slate-100 bg-slate-50/50">
						<th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
							Filename
						</th>
						<th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
							Type
						</th>
						<th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
							Status
						</th>
						<th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
							Date
						</th>
						<th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">
							Action
						</th>
					</tr>
				</thead>
				<tbody>
					<React.Fragment key={file.id}>
						<tr className="border-b border-slate-50 last:border-0 hover:bg-slate-50/30 transition-colors">
							<td className="p-4 text-sm text-slate-700 font-medium truncate max-w-[200px]">
								{file.title}
							</td>
							<td className="p-4 text-sm text-slate-500">
								{file.assetType}
							</td>
							<td className="p-4 text-sm">
								{file.status === "Processing" && (
									<div className="flex items-center gap-2 text-slate-500 font-semibold italic animate-pulse">
										<span>Processing</span>
									</div>
								)}
								{file.status === "Success" && (
									<div className="flex items-center gap-2 text-emerald-600 font-semibold">
										<CheckCircle2 className="w-4 h-4 shrink-0" />
										<span>Success</span>
									</div>
								)}
								{file.status === "Failed" && (
									<div className="flex items-center gap-2 text-red-500 font-semibold">
										<AlertCircle className="w-4 h-4 shrink-0" />
										<span>Failed</span>
									</div>
								)}
							</td>
							<td className="p-4 text-sm text-slate-400 font-medium">
								{file.createdAt}
							</td>
							<td className="p-4">
								<div className="flex items-center justify-end gap-1">
									{/* CHẾ ĐỘ: PROCESSING - Nút đơn, bo tròn đều, màu xanh nhạt */}
									{file.status === "Processing" && (
										<button
											onClick={() =>
												handleReplaceClick(file.id)
											}
											className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-xs transition-all active:scale-95 border border-sky-200 bg-sky-50 text-sky-600 hover:bg-sky-100 shadow-sm"
											title="Processing... Click to replace if needed"
										>
											<RefreshCcw className="w-3 h-3 animate-spin-slow" />
											Processing
										</button>
									)}

									{/* CHẾ ĐỘ: FAILED - Bộ nút kép, màu đỏ, có dropdown xem lỗi */}
									{file.status === "Failed" && (
										<div className="flex items-center">
											<button
												onClick={() =>
													handleReplaceClick(file.id)
												}
												className="flex items-center gap-1.5 px-3 py-1.5 rounded-l-lg font-bold text-xs transition-all active:scale-95 border-y border-l border-red-200 bg-white text-red-500 hover:bg-red-50"
											>
												<RefreshCcw className="w-3 h-3" />
												Replace
											</button>
											<button
												onClick={() =>
													toggleErrorMenu(file.id)
												}
												className={`p-1.5 border-y border-r rounded-r-lg transition-all active:scale-95 ${
													openErrorId === file.id
														? "bg-red-500 text-white border-red-500"
														: "bg-white text-red-400 border-red-200 hover:bg-red-50"
												}`}
											>
												<ChevronDown
													className={`w-4 h-4 transition-transform duration-300 ${openErrorId === file.id ? "rotate-180" : ""}`}
												/>
											</button>
										</div>
									)}

									{/* CHẾ ĐỘ: SUCCESS - Nút Preview màu xanh dương */}
									{file.status === "Success" && (
										<button
											className={`
													flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-xs 
													transition-all duration-200 shadow-sm border
													bg-white text-blue-600 border-blue-200
													hover:bg-blue-50 hover:border-blue-300 hover:shadow-md
													active:scale-95 active:translate-y-0 active:shadow-inner
        `}
										>
											<Play className="w-3 h-3 fill-current" />
											Preview
										</button>
									)}
								</div>
							</td>
						</tr>

						{/* Panel hiển thị lý do lỗi */}
						{openErrorId === file.id && (
							<tr className="bg-red-50/40 border-b border-red-100 animate-in slide-in-from-top-1 duration-200">
								<td colSpan={5} className="p-4">
									<div className="flex items-start gap-3 bg-white/60 p-3 rounded-lg border border-red-100/50 shadow-inner">
										<div className="bg-red-100 p-1.5 rounded-md">
											<AlertCircle className="w-4 h-4 text-red-600" />
										</div>
										<div>
											<h4 className="text-xs font-bold text-red-900 uppercase tracking-tight">
												Chi tiết lỗi xử lý
											</h4>
											<p className="text-sm text-red-700 mt-1 leading-relaxed">
												{file.errorReason ||
													"Video không đạt chất lượng tối thiểu 720p. Vui lòng kiểm tra lại độ phân giải trước khi tải lên lại."}
											</p>
										</div>
									</div>
								</td>
							</tr>
						)}
					</React.Fragment>
				</tbody>
			</table>
		</div>
	);
};

export default LectureMainAsset;
