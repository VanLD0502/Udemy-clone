import React, {
	useState,
	useRef,
	useCallback,
	memo,
	useMemo,
	forwardRef,
	useImperativeHandle,
} from "react";

// --- Sub-Components được tối ưu ---
const CornerHandle = memo(
	({
		pos,
		onMouseDown,
	}: {
		pos: string;
		onMouseDown: (e: React.MouseEvent) => void;
	}) => {
		const classes = {
			"top-left":
				"-top-1 -left-1 cursor-nwse-resize border-t-4 border-l-4",
			"top-right":
				"-top-1 -right-1 cursor-nesw-resize border-t-4 border-r-4",
			"bottom-left":
				"-bottom-1 -left-1 cursor-nesw-resize border-b-4 border-l-4",
			"bottom-right":
				"-bottom-1 -right-1 cursor-nwse-resize border-b-4 border-r-4",
		}[pos];

		return (
			<div
				onMouseDown={onMouseDown}
				className={`absolute w-4 h-4 border-indigo-500 z-30 ${classes}`}
			/>
		);
	},
);

interface CropData {
	x: number;
	y: number;
	width: number;
	height: number;
}

// --- Main Component ---
interface Props {
	imageSrc: string;
	onCropComplete?: (blob: Blob) => void;
	isCropping?: boolean;
}
const ManualCropper = forwardRef(
	//ref
	({ imageSrc, onCropComplete, isCropping }: Props, ref) => {
		const imgRef = useRef<HTMLImageElement>(null);
		const [imgDisplaySize, setImgDisplaySize] = useState({ w: 460, h: 0 });
		const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
		const [rect, setRect] = useState({ x: 0, y: 0, w: 460 });

		const ASPECT_RATIO = 750 / 422;
		const DISPLAY_WIDTH = 460;

		// Tính toán các giá trị phụ thuộc để tránh tính lại mỗi lần render
		const h = useMemo(() => rect.w / ASPECT_RATIO, [rect.w]);
		const minWidthOnScreen = useMemo(
			() => (naturalSize.w ? (750 / naturalSize.w) * DISPLAY_WIDTH : 100),
			[naturalSize.w],
		);

		const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
			const { naturalWidth, naturalHeight } = e.currentTarget;
			setNaturalSize({ w: naturalWidth, h: naturalHeight });
			const displayHeight =
				(DISPLAY_WIDTH / naturalWidth) * naturalHeight;
			setImgDisplaySize({ w: DISPLAY_WIDTH, h: displayHeight });

			const minW = (750 / naturalWidth) * DISPLAY_WIDTH;
			setRect({ x: 0, y: 0, w: Math.max(minW, DISPLAY_WIDTH) });
		};

		// Logic Di Chuyển (Drag)
		const handleDrag = useCallback(
			(e: React.MouseEvent) => {
				e.stopPropagation();
				const startX = e.clientX - rect.x;
				const startY = e.clientY - rect.y;

				const onMouseMove = (moveEvent: MouseEvent) => {
					let newX = moveEvent.clientX - startX;
					let newY = moveEvent.clientY - startY;

					newX = Math.max(0, Math.min(newX, DISPLAY_WIDTH - rect.w));
					newY = Math.max(0, Math.min(newY, imgDisplaySize.h - h));

					setRect((prev) => ({ ...prev, x: newX, y: newY }));
				};

				const onMouseUp = () => {
					document.removeEventListener("mousemove", onMouseMove);
					document.removeEventListener("mouseup", onMouseUp);
				};
				document.addEventListener("mousemove", onMouseMove);
				document.addEventListener("mouseup", onMouseUp);
			},
			[rect, imgDisplaySize.h, h],
		);

		// Logic Thay đổi kích thước (Resize)
		const handleResize = useCallback(
			(direction: string, e: React.MouseEvent) => {
				e.stopPropagation();
				const startX = e.clientX;
				const startRect = { ...rect };

				const onMouseMove = (moveEvent: MouseEvent) => {
					const deltaX = moveEvent.clientX - startX;
					let newW = startRect.w;
					let newX = startRect.x;

					if (direction === "right") {
						newW = startRect.w + deltaX;
					} else {
						newW = startRect.w - deltaX;
						newX = startRect.x + deltaX;
					}

					const newH = newW / ASPECT_RATIO;

					// Chặn biên & Min-size
					if (newW < minWidthOnScreen) return;
					if (newX < 0 || newX + newW > DISPLAY_WIDTH) return;
					if (
						newH > imgDisplaySize.h ||
						startRect.y + newH > imgDisplaySize.h
					)
						return;

					setRect({ x: newX, y: startRect.y, w: newW });
				};

				const onMouseUp = () => {
					document.removeEventListener("mousemove", onMouseMove);
					document.removeEventListener("mouseup", onMouseUp);
				};
				document.addEventListener("mousemove", onMouseMove);
				document.addEventListener("mouseup", onMouseUp);
			},
			[rect, minWidthOnScreen, imgDisplaySize.h],
		);

		// Hàm Xuất Ảnh (Export)
		const getCroppedData = () => {
			if (!naturalSize.w) return;
			const scale = naturalSize.w / DISPLAY_WIDTH;

			return {
				x: Math.round(rect.x * scale),
				y: Math.round(rect.y * scale),
				width: Math.round(rect.w * scale),
				height: Math.round(h * scale), // h đã được tính bằng useMemo dựa trên ASPECT_RATIO
			};
		};

		useImperativeHandle(ref, () => ({
			getCroppedData,
		}));
		return (
			<div className="flex flex-col items-center gap-6 dark:bg-slate-900 shadow-xl">
				<div
					className="relative bg-slate-200 dark:bg-slate-800 overflow-hidden border-2 border-slate-300 dark:border-slate-700 shadow-inner"
					style={{
						width: DISPLAY_WIDTH,
						height: imgDisplaySize.h || 300,
					}}
				>
					<img
						ref={imgRef}
						src={imageSrc}
						onLoad={onImageLoad}
						draggable={false}
						alt="Original"
						className={`w-full object-cover ${isCropping ? "opacity-40 blur-sm" : ""} ring-1 ring-gray-200`}
					/>

					<div className="absolute inset-0 bg-black/50 pointer-events-none" />

					{/* Khung Crop Layer */}
					<div
						onMouseDown={handleDrag}
						style={{
							width: rect.w,
							height: h,
							transform: `translate3d(${rect.x}px, ${rect.y}px, 0)`,
							position: "absolute",
							top: 0,
							left: 0,
							boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.5)",
							border: "2px solid #6366f1",
							cursor: "move",
							willChange: "transform, width, height",
						}}
					>
						<CornerHandle
							pos="top-left"
							onMouseDown={(e) => handleResize("left", e)}
						/>
						<CornerHandle
							pos="top-right"
							onMouseDown={(e) => handleResize("right", e)}
						/>
						<CornerHandle
							pos="bottom-left"
							onMouseDown={(e) => handleResize("left", e)}
						/>
						<CornerHandle
							pos="bottom-right"
							onMouseDown={(e) => handleResize("right", e)}
						/>

						{/* Rule of Thirds Grid */}
						<div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-20">
							{[...Array(4)].map((_, i) => (
								<div
									key={i}
									className="border border-white/40"
								/>
							))}
						</div>
					</div>
				</div>
			</div>
		);
	},
);

export default ManualCropper;
