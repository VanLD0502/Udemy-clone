import React from "react";
import { UploadCloud, Clock, XCircle } from "lucide-react";

interface VideoUploadingCardProps {
	fileName: string;
	fileSize: string;
	progress: number;
	onCancel: () => void;
}

const VideoUploadingCard: React.FC<VideoUploadingCardProps> = ({
	fileName,
	fileSize,
	progress,
	onCancel,
}) => {
	return (
		<div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm relative overflow-hidden mb-4 animate-in zoom-in-95 duration-300">
			{/* Loại bỏ thanh dải màu absolute ở đây để viền trông đều 4 cạnh */}

			<div className="flex items-start gap-5">
				{/* Icon Box - Giữ tông xanh trắng nhẹ nhàng */}
				<div className="bg-blue-50/50 p-4 rounded-lg text-blue-600 flex-shrink-0">
					<UploadCloud className="w-8 h-8" />
				</div>

				<div className="flex-1 min-w-0">
					<div className="flex justify-between items-center mb-1">
						<h3 className="text-slate-800 font-bold text-base truncate">
							Uploading lesson video...
						</h3>
						<span className="text-blue-600 font-bold text-sm">
							{progress}%
						</span>
					</div>

					<p className="text-slate-400 text-xs mb-5 truncate">
						{fileName}{" "}
						<span className="ml-1 opacity-70">({fileSize})</span>
					</p>

					{/* Progress Bar - Tinh chỉnh độ cao h-2 cho thanh mảnh hơn */}
					<div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-4">
						<div
							className="h-full bg-blue-500 rounded-full transition-all duration-500 ease-out"
							style={{ width: `${progress}%` }}
						></div>
					</div>

					<div className="flex justify-between items-center">
						<div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-medium">
							<Clock className="w-3.5 h-3.5" />
							<span>Approx. 2 minutes remaining</span>
						</div>

						<button
							onClick={onCancel}
							className="text-red-400 hover:text-red-600 text-xs font-bold flex items-center gap-1 transition-colors"
						>
							<XCircle className="w-3.5 h-3.5" />
							Cancel
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default VideoUploadingCard;
