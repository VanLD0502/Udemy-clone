import React, { useRef, useState } from "react";
import {
	Loader2,
	CheckCircle2,
	AlertCircle,
	Play,
	ChevronDown,
	RefreshCcw,
	Trash2,
	Pencil,
	Clock,
} from "lucide-react";
import { useCurriculum } from "@/shared/contexts/curriculumContext";
import { getMediaUrl } from "@/shared/lib/mediaUtils";

export interface UploadedFile {
	id: number;
	title: string;
	status: "Processing" | "Success" | "Failed";
	createdAt: string;
	errorReason?: string;
	assetType: "Video" | "File" | "Other";
	timeEstimation?: number;
}

interface Props {
	file: UploadedFile;
	lectureId: number;
	onPreview?: (fileId: number, mode: "instructor" | "student") => void;
	onEdit?: () => void;
	onRemove?: () => void | Promise<void>;
}

const LectureMainAsset: React.FC<Props> = ({
	file,
	lectureId,
	onPreview,
	onEdit,
	onRemove,
}) => {
	// 1. LẤY ACTIONS TỪ CONTEXT
	const {
		actions: { onRemoveAsset, onReplaceAsset },
	} = useCurriculum();

	const fileInputRef = useRef<HTMLInputElement>(null);
	const [openError, setOpenError] = useState(false);
	const [showInfo, setShowInfo] = useState(false);
	const [isRemoving, setIsRemoving] = useState(false);

	const handleReplaceClick = () => {
		fileInputRef.current?.click();
	};

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const selectedFile = e.target.files?.[0];
		if (selectedFile) {
			// 2. GỌI HÀM TỪ CONTEXT
			await onReplaceAsset(lectureId, selectedFile);
			e.target.value = "";
			setOpenError(false);
		}
	};

	const handleRemoveClick = async () => {
		try {
			setIsRemoving(true);
			await onRemoveAsset(lectureId, file.id);
			if (onRemove) await onRemove();
		} catch (error) {
			console.error("Remove asset failed:", error);
		} finally {
			setIsRemoving(false);
		}
	};

	return (
		<div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden mt-2 shadow-sm">
			<input
				type="file"
				className="hidden"
				ref={fileInputRef}
				onChange={handleFileChange}
				accept="video/*"
			/>
			<table className="w-full text-left border-collapse table-auto">
				<thead>
					<tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
						<th className="p-4 text-xs font-bold text-slate-500 uppercase">
							Filename
						</th>
						<th className="p-4 text-xs font-bold text-slate-500 uppercase">
							Type
						</th>
						<th className="p-4 text-xs font-bold text-slate-500 uppercase">
							Status
						</th>
						<th className="p-4 text-xs font-bold text-slate-500 uppercase">
							Date
						</th>
						<th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">
							Action
						</th>
					</tr>
				</thead>
				<tbody>
					<tr className="border-b border-slate-50 dark:border-slate-800 last:border-0 hover:bg-slate-50/30 transition-colors">
						<td className="p-4 text-sm text-slate-700 dark:text-slate-300 font-medium truncate max-w-[200px]">
							{file.title}
						</td>
						<td className="p-4 text-sm text-slate-500">
							{file.assetType}
						</td>
						<td className="p-4 text-sm">
							<StatusBadge status={file.status} />
						</td>
						<td className="p-4 text-sm text-slate-400 font-medium">
							{file.createdAt}
						</td>
						<td className="p-4">
							<div className="flex items-center justify-end gap-2">
								{file.status !== "Processing" && (
									<button
										disabled={isRemoving}
										onClick={handleRemoveClick}
										className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50"
									>
										{isRemoving ? (
											<Loader2 className="w-4 h-4 animate-spin" />
										) : (
											<Trash2 className="w-4 h-4" />
										)}
									</button>
								)}
								<ActionButtons
									file={file}
									onReplace={handleReplaceClick}
									onPreview={onPreview}
									onEdit={onEdit}
									onToggleError={() =>
										setOpenError(!openError)
									}
									onToggleInfo={() => setShowInfo(!showInfo)}
									isErrorOpen={openError}
									isInfoOpen={showInfo}
								/>
							</div>
						</td>
					</tr>

					{showInfo && file.status === "Success" && (
						<tr className="bg-slate-50/50 border-b border-slate-100 animate-in slide-in-from-top-1">
							<td colSpan={5} className="p-4">
								<div className="flex items-center gap-6 bg-white/80 p-4 rounded-xl border border-slate-100 shadow-sm">
									<div className="relative group">
										<img
											src={getMediaUrl("videos", `${file.id}/thumbnail.jpg`)}
											alt={file.title}
											className="w-40 aspect-video object-cover rounded-lg border border-slate-200 shadow-inner"
											onError={(e: any) => {
												e.target.src =
													"https://placehold.co/160x90?text=No+Thumbnail";
											}}
										/>
										<div className="absolute inset-0 bg-black/10 group-hover:bg-transparent rounded-lg transition-colors" />
									</div>
									<div className="flex flex-col gap-2">
										<div className="flex items-center gap-2 text-slate-700">
											<Clock className="w-4 h-4 text-primary" />
											<span className="text-sm font-semibold">
												Thời lượng:
											</span>
											<span className="text-sm font-bold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-full">
												{formatTime(
													file.timeEstimation || 0,
												)}
											</span>
										</div>
										<p className="text-xs text-slate-400 font-medium">
											Đường dẫn thumbnail: {file.id}
											/thumbnail.jpg
										</p>
									</div>
								</div>
							</td>
						</tr>
					)}

					{openError && file.status === "Failed" && (
						<tr className="bg-red-50/40 border-b border-red-100 animate-in slide-in-from-top-1">
							<td colSpan={5} className="p-4">
								<div className="flex items-start gap-3 bg-white/60 p-3 rounded-lg border border-red-100">
									<AlertCircle className="w-4 h-4 text-red-600 mt-1" />
									<div>
										<h4 className="text-xs font-bold text-red-900 uppercase">
											Lỗi xử lý
										</h4>
										<p className="text-sm text-red-700 mt-1">
											{file.errorReason ||
											"Video không đạt chất lượng tối thiểu."}
										</p>
									</div>
								</div>
							</td>
						</tr>
					)}
				</tbody>
			</table>
		</div>
	);
};
// --- Sub-components để code sạch hơn (Clean Code) ---

const StatusBadge = ({ status }: { status: string }) => {
	switch (status) {
		case "Processing":
			return (
				<div className="flex items-center gap-2 text-slate-500 font-semibold italic animate-pulse">
					<span>Processing</span>
				</div>
			);
		case "Success":
			return (
				<div className="flex items-center gap-2 text-emerald-600 font-semibold">
					<CheckCircle2 className="w-4 h-4" />
					<span>Success</span>
				</div>
			);
		default:
			return (
				<div className="flex items-center gap-2 text-red-500 font-semibold">
					<AlertCircle className="w-4 h-4" />
					<span>Failed</span>
				</div>
			);
	}
};

const ActionButtons = ({
	file,
	onReplace,
	onPreview,
	onEdit,
	onToggleError,
	onToggleInfo,
	isErrorOpen,
	isInfoOpen,
}: any) => {
	if (file.status === "Processing") {
		return (
			<button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-xs border border-sky-200 bg-sky-50 text-sky-600 cursor-not-allowed">
				<RefreshCcw className="w-3 h-3 animate-spin" />
				Processing
			</button>
		);
	}

	if (file.status === "Success") {
		return (
			<div className="flex items-center gap-2">
				<button
					onClick={onEdit}
					className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
					title="Edit content"
				>
					<Pencil className="w-4 h-4" />
				</button>
				<div className="flex items-center">
					<button
						onClick={() => onPreview?.(file.id, "instructor")}
						className="flex items-center gap-1.5 px-3 py-1.5 rounded-l-lg font-bold text-xs border bg-white text-blue-600 border-blue-200 hover:bg-blue-50 border-r-0"
					>
						<Play className="w-3 h-3 fill-current" />
						Preview
					</button>
					<button
						onClick={onToggleInfo}
						className={`p-1.5 border rounded-r-lg transition-colors ${
							isInfoOpen
								? "bg-blue-500 text-white border-blue-500"
								: "bg-white text-blue-400 border-blue-200 hover:bg-blue-50"
						}`}
					>
						<ChevronDown
							className={`w-4 h-4 transition-transform ${isInfoOpen ? "rotate-180" : ""}`}
						/>
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="flex items-center">
			<button
				onClick={onReplace}
				className="flex items-center gap-1.5 px-3 py-1.5 rounded-l-lg font-bold text-xs border-y border-l border-red-200 bg-white text-red-500 hover:bg-red-50"
			>
				<RefreshCcw className="w-3 h-3" />
				Replace
			</button>
			<button
				onClick={onToggleError}
				className={`p-1.5 border-y border-r rounded-r-lg transition-colors ${
					isErrorOpen
						? "bg-red-500 text-white border-red-500"
						: "bg-white text-red-400 border-red-200"
				}`}
			>
				<ChevronDown
					className={`w-4 h-4 transition-transform ${isErrorOpen ? "rotate-180" : ""}`}
				/>
			</button>
		</div>
	);
};

// --- Helpers ---
const formatTime = (seconds: number) => {
	if (!isFinite(seconds) || seconds < 0) return "0:00";
	const h = Math.floor(seconds / 3600);
	const m = Math.floor((seconds % 3600) / 60);
	const s = Math.floor(seconds % 60)
		.toString()
		.padStart(2, "0");
	return h > 0 ? `${h}:${m.toString().padStart(2, "0")}:${s}` : `${m}:${s}`;
};

export default LectureMainAsset;
