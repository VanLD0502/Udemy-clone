import React, { useState, useRef, useEffect, useCallback } from "react";
import { X, Minus, Plus, Trash2, ChevronLeft } from "lucide-react";
import { int } from "zod";

interface Props {
	image: string;
	onClose: () => void;
	onSave: (cropData: CropData) => void;
	onDelete: () => void;
}

export interface CropData {
	x: number;
	y: number;
	width: number;
	height: number;
}

const AvatarUploadModal = ({ image, onClose, onSave, onDelete }: Props) => {
	const [zoom, setZoom] = useState(1);
	const [minZoom, setMinZoom] = useState(1);
	const [position, setPosition] = useState({ x: 0, y: 0 });
	const [isDragging, setIsDragging] = useState(false);
	const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
	const [imgSize, setImgSize] = useState({ width: 0, height: 0 });

	const CROP_SIZE = 500;
	const CIRCLE_RADIUS = 150;

	const clampPosition = useCallback(
		(x: number, y: number, currentZoom: number) => {
			const scaledWidth = imgSize.width * currentZoom;
			const scaledHeight = imgSize.height * currentZoom;

			// Giới hạn: Tâm ảnh chỉ được di chuyển trong khoảng sao cho mép ảnh không đè vào vòng tròn
			const limitX = Math.max(0, (scaledWidth - CIRCLE_RADIUS * 2) / 2);
			const limitY = Math.max(0, (scaledHeight - CIRCLE_RADIUS * 2) / 2);

			return {
				x: Math.max(-limitX, Math.min(limitX, x)),
				y: Math.max(-limitY, Math.min(limitY, y)),
			};
		},
		[imgSize],
	);

	useEffect(() => {
		if (!image) return;
		const img = new Image();
		img.src = image;
		img.onload = () => {
			const width = img.width;
			const height = img.height;
			setImgSize({ width, height });

			// Tính minZoom để ảnh luôn phủ kín vòng tròn 300px
			const zoomW = (CIRCLE_RADIUS * 2) / width;
			const zoomH = (CIRCLE_RADIUS * 2) / height;
			const startZoom = Math.max(zoomW, zoomH);

			setMinZoom(startZoom);
			setZoom(startZoom);
			setPosition({ x: 0, y: 0 });
		};
	}, [image]);

	const handleApply = () => {
		if (!imgSize.width || !imgSize.height) return;

		// 1. Tỉ lệ giữa ảnh gốc và ảnh đang hiển thị (sau khi zoom)
		const displayWidth = imgSize.width * zoom;
		const displayHeight = imgSize.height * zoom;
		const scale = imgSize.width / displayWidth;

		// 2. Vị trí tâm của vùng cắt (luôn là tâm Workspace) so với ảnh
		// Trong CSS transform, position.x/y = 0 nghĩa là tâm ảnh trùng tâm vòng tròn
		const centerXInDisplayedImage = displayWidth / 2 - position.x;
		const centerYInDisplayedImage = displayHeight / 2 - position.y;

		// 3. Tính tọa độ Top-Left của hình vuông chứa vòng tròn (size 300px)
		const cropSizeOnScreen = CIRCLE_RADIUS * 2; // 300
		const topLeftXOnScreen = centerXInDisplayedImage - cropSizeOnScreen / 2;
		const topLeftYOnScreen = centerYInDisplayedImage - cropSizeOnScreen / 2;

		// 4. Quy đổi sang pixel thực tế trên ảnh gốc
		const cropData: CropData = {
			x: Math.round(topLeftXOnScreen * scale),
			y: Math.round(topLeftYOnScreen * scale),
			width: Math.round(cropSizeOnScreen * scale),
			height: Math.round(cropSizeOnScreen * scale),
		};

		// 5. "Bắn" dữ liệu ngược lên cha
		onSave(cropData);
	};

	// Cập nhật lại vị trí khi zoom thay đổi để tránh bị hở mép
	useEffect(() => {
		const newPos = clampPosition(position.x, position.y, zoom);
		setPosition(newPos);
	}, [zoom, clampPosition]);

	const handleMouseDown = (e: React.MouseEvent) => {
		setIsDragging(true);
		setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
	};

	const handleMouseMove = (e: React.MouseEvent) => {
		if (!isDragging) return;
		const newPos = clampPosition(
			e.clientX - dragStart.x,
			e.clientY - dragStart.y,
			zoom,
		);
		setPosition(newPos);
	};

	return (
		<div className="fixed inset-0 z-[100] flex items-center justify-center p-4 select-none">
			<div
				className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
				onClick={onClose}
			/>

			<div className="relative bg-white dark:bg-slate-900 w-full max-w-250 rounded-3xl shadow-2xl z-10 overflow-hidden animate-in fade-in zoom-in duration-300">
				{/* Header */}
				<div className="px-6 py-5 flex items-center border-b border-slate-100 dark:border-slate-800">
					<button
						onClick={onClose}
						className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
					>
						<ChevronLeft
							size={24}
							className="text-slate-600 dark:text-slate-300"
						/>
					</button>
					<h2 className="flex-1 text-center text-lg font-bold text-slate-800 dark:text-white pr-10 uppercase tracking-tight">
						Cắt ảnh đại diện
					</h2>
				</div>

				{/* Workspace - Nền trắng sạch sẽ */}
				<div
					className="relative bg-slate-50 dark:bg-slate-950 flex items-center justify-center overflow-hidden cursor-move"
					style={{ height: `${CROP_SIZE}px` }}
					onMouseDown={handleMouseDown}
					onMouseMove={handleMouseMove}
					onMouseUp={() => setIsDragging(false)}
				>
					<img
						src={image}
						alt="Preview"
						draggable={false}
						className="max-w-none absolute"
						style={{
							transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
							cursor: isDragging ? "grabbing" : "grab",
						}}
					/>

					{/* Mask phủ màu trắng mờ */}
					<div className="absolute inset-0 pointer-events-none">
						<svg width="100%" height="100%">
							<defs>
								<mask id="circleMask">
									<rect
										width="100%"
										height="100%"
										fill="white"
									/>
									<circle
										cx="50%"
										cy="50%"
										r={CIRCLE_RADIUS}
										fill="black"
									/>
								</mask>
							</defs>
							<rect
								width="100%"
								height="100%"
								fill="white"
								fillOpacity="0.8"
								mask="url(#circleMask)"
							/>
							<circle
								cx="50%"
								cy="50%"
								r={CIRCLE_RADIUS}
								fill="none"
								stroke="#3b82f6"
								strokeWidth="2"
								strokeDasharray="5,5"
							/>
						</svg>
					</div>
				</div>

				{/* Bottom Controls */}
				<div className="p-8 bg-white dark:bg-slate-900">
					<div className="flex items-center gap-4 mb-8 max-w-[320px] mx-auto">
						<button
							onClick={() =>
								setZoom((prev) => Math.max(minZoom, prev - 0.1))
							}
							className="p-1 hover:text-primary"
						>
							<Minus size={20} />
						</button>
						<input
							type="range"
							min={minZoom}
							max={minZoom + 2}
							step="0.01"
							value={zoom}
							onChange={(e) =>
								setZoom(parseFloat(e.target.value))
							}
							className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-primary"
						/>
						<button
							onClick={() =>
								setZoom((prev) =>
									Math.min(minZoom + 2, prev + 0.1),
								)
							}
							className="p-1 hover:text-primary"
						>
							<Plus size={20} />
						</button>
					</div>

					<div className="flex items-center justify-between">
						<button
							onClick={onDelete}
							className="flex items-center gap-2 text-red-500 font-bold text-sm uppercase hover:bg-red-50 p-2 px-4 rounded-xl transition-all"
						>
							<Trash2 size={18} /> Xóa
						</button>
						<div className="flex gap-3">
							<button
								onClick={onClose}
								className="px-6 py-3 font-bold text-slate-500 hover:text-slate-800 transition-all uppercase text-sm"
							>
								Hủy
							</button>
							<button
								onClick={() => handleApply()}
								className="px-10 py-3 bg-primary hover:bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-200 transition-all active:scale-95 uppercase text-sm"
							>
								Áp dụng
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default AvatarUploadModal;
