import React, { useRef } from "react";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";

export interface UploadedFile {
	id: string;
	filename: string;
	type: string;
	status: "processing" | "success" | "failed";
	date: string;
}

interface Props {
	files: UploadedFile[];
	onReplace: (fileId: string, newFile: File) => void;
}

const VideoStatusList: React.FC<Props> = ({ files, onReplace }) => {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const activeFileId = useRef<string | null>(null);

	const handleReplaceClick = (id: string) => {
		activeFileId.current = id;
		fileInputRef.current?.click(); // Kích hoạt mở trình chọn file
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file && activeFileId.current) {
			onReplace(activeFileId.current, file);
			// Reset input để có thể chọn lại cùng 1 file nếu cần
			e.target.value = "";
		}
	};

	return (
		<div className="w-full bg-white border border-slate-200 rounded-xl overflow-hidden mt-2 animate-in fade-in duration-500">
			{/* Input ẩn để chọn file */}
			<input
				type="file"
				className="hidden"
				ref={fileInputRef}
				onChange={handleFileChange}
				accept="video/*" // Giới hạn chọn video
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
						<tr
							key={file.id}
							className="border-b border-slate-50 last:border-0 hover:bg-slate-50/30 transition-colors"
						>
							<td className="p-4 text-sm text-slate-700 font-medium truncate max-w-[200px]">
								{file.filename}
							</td>
							<td className="p-4 text-sm text-slate-500">
								{file.type}
							</td>
							<td className="p-4 text-sm">
								{file.status === "processing" && (
									<div className="flex items-center gap-2 text-slate-600 font-bold">
										{/* Thêm shrink-0 để icon không bị bóp méo */}
										<Loader2 className="w-4 h-4 animate-spin shrink-0" />
										<span>Processing</span>
									</div>
								)}
								{file.status === "success" && (
									<div className="flex items-center gap-2 text-blue-600 font-bold">
										<CheckCircle2 className="w-4 h-4 shrink-0" />
										<span>Success</span>
									</div>
								)}
								{file.status === "failed" && (
									<div className="flex items-center gap-2 text-red-500 font-bold">
										<AlertCircle className="w-4 h-4 shrink-0" />
										<span>Failed</span>
									</div>
								)}
							</td>
							<td className="p-4 text-sm text-slate-400 font-medium">
								{file.date}
							</td>
							<td className="p-4 text-right">
								{/* Chỉ hiển thị nút Replace nếu status là 'failed' */}
								{file.status === "failed" && (
									<button
										onClick={() =>
											handleReplaceClick(file.id)
										}
										className="text-blue-600 hover:text-blue-700 font-bold text-sm transition-colors px-2 py-1 rounded-md hover:bg-blue-50"
									>
										Replace
									</button>
								)}
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};

export default VideoStatusList;
