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

export interface UploadedFile {
	id: string;
	filename: string;
	type: string;
	status: "processing" | "success" | "failed";
	date: string;
	errorReason?: string;
}

interface Props {
	files: UploadedFile[];
	onReplace: (fileId: string, newFile: File) => void;
	onPreview?: (fileId: string, mode: "instructor" | "student") => void;
}

const VideoStatusList: React.FC<Props> = ({ files, onReplace, onPreview }) => {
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
					{files.map((file) => (
						<React.Fragment key={file.id}>
							<tr className="border-b border-slate-50 last:border-0 hover:bg-slate-50/30 transition-colors">
								<td className="p-4 text-sm text-slate-700 font-medium truncate max-w-[200px]">
									{file.filename}
								</td>
								<td className="p-4 text-sm text-slate-500">
									{file.type}
								</td>
								<td className="p-4 text-sm">
									{file.status === "processing" && (
										<div className="flex items-center gap-2 text-slate-500 font-semibold italic animate-pulse">
											<span>Processing</span>
										</div>
									)}
									{file.status === "success" && (
										<div className="flex items-center gap-2 text-emerald-600 font-semibold">
											<CheckCircle2 className="w-4 h-4 shrink-0" />
											<span>Success</span>
										</div>
									)}
									{file.status === "failed" && (
										<div className="flex items-center gap-2 text-red-500 font-semibold">
											<AlertCircle className="w-4 h-4 shrink-0" />
											<span>Failed</span>
										</div>
									)}
								</td>
								<td className="p-4 text-sm text-slate-400 font-medium">
									{file.date}
								</td>
								<td className="p-4">
									<div className="flex items-center justify-end gap-1">
										{file.status === "failed" && (
											<>
												{/* Nút Replace riêng biệt */}
												<button
													onClick={() =>
														handleReplaceClick(
															file.id,
														)
													}
													className="flex items-center gap-1.5 bg-white border border-red-200 text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-l-lg font-bold text-xs transition-all active:scale-95"
													title="Upload new file"
												>
													<RefreshCcw className="w-3 h-3" />
													Replace
												</button>
												{/* Nút Chevron riêng biệt để xem lỗi */}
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
											</>
										)}

										{file.status === "success" && (
											<button
												onClick={() =>
													togglePreviewMenu(file.id)
												}
												className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-xs transition-all shadow-sm active:scale-95 border ${
													openPreviewId === file.id
														? "bg-blue-600 text-white border-blue-600"
														: "bg-white text-blue-600 border-blue-200 hover:bg-blue-50"
												}`}
											>
												<Play className="w-3 h-3 fill-current" />
												Preview
												<ChevronDown
													className={`w-3 h-3 transition-transform ${openPreviewId === file.id ? "rotate-180" : ""}`}
												/>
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

							{/* Panel Preview (Giữ nguyên logic cũ) */}
							{openPreviewId === file.id && (
								<tr className="bg-slate-50/50 border-b border-slate-100 animate-in slide-in-from-top-1 duration-200">
									<td colSpan={5} className="p-3">
										<div className="flex justify-end gap-3 pr-4">
											<span className="text-xs text-slate-400 flex items-center mr-2 font-medium italic italic">
												Select mode:
											</span>
											<button
												onClick={() =>
													onPreview?.(
														file.id,
														"instructor",
													)
												}
												className="flex items-center gap-2 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 px-4 py-2 rounded-lg text-xs font-bold text-slate-600 transition-all shadow-sm"
											>
												<User className="w-3.5 h-3.5" />{" "}
												Instructor
											</button>
											<button
												onClick={() =>
													onPreview?.(
														file.id,
														"student",
													)
												}
												className="flex items-center gap-2 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 px-4 py-2 rounded-lg text-xs font-bold text-slate-600 transition-all shadow-sm"
											>
												<GraduationCap className="w-3.5 h-3.5" />{" "}
												Student
											</button>
										</div>
									</td>
								</tr>
							)}
						</React.Fragment>
					))}
				</tbody>
			</table>
		</div>
	);
};

export default VideoStatusList;
