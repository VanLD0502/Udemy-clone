import React, { useState, useRef, useEffect } from "react";
import { HelpCircle, X } from "lucide-react";

type QuadrantSide = "top-left" | "top-right" | "bottom-left" | "bottom-right";

interface RuleTooltipProps {
	rules: string[];
	title?: string;
	side?: QuadrantSide;
}

const RuleTooltip = ({
	rules,
	title = "Quy tắc thiết lập",
	side = "bottom-left", // Mặc định hiện ở góc dưới bên trái (giống ảnh của bạn)
}: RuleTooltipProps) => {
	const [isOpen, setIsOpen] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				containerRef.current &&
				!containerRef.current.contains(event.target as Node)
			) {
				setIsOpen(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () =>
			document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	// Logic định vị: Điểm neo là cái Icon, Pop-up sẽ bung ra theo w, h của nó
	const positionClasses: Record<QuadrantSide, string> = {
		// Góc phần tư thứ 1 (Bung lên trên, sang phải)
		"top-right": "bottom-full left-0 mb-3",
		// Góc phần tư thứ 2 (Bung lên trên, sang trái)
		"top-left": "bottom-full right-0 mb-3",
		// Góc phần tư thứ 3 (Bung xuống dưới, sang trái) - Phổ biến nhất
		"bottom-left": "top-full right-0 mt-3",
		// Góc phần tư thứ 4 (Bung xuống dưới, sang phải)
		"bottom-right": "top-full left-0 mt-3",
	};

	// Logic đặt mũi tên (Arrow) trỏ đúng vào Icon dựa trên góc bung
	const arrowClasses: Record<QuadrantSide, string> = {
		"top-right": "-bottom-1.5 left-2 border-b border-r",
		"top-left": "-bottom-1.5 right-2 border-b border-r", // Xoay mép phải
		"bottom-left": "-top-1.5 right-2 border-t border-l",
		"bottom-right": "-top-1.5 left-2 border-t border-l",
	};

	return (
		<div className="relative inline-block" ref={containerRef}>
			{/* Trigger Icon */}
			<button
				type="button"
				onClick={() => setIsOpen(!isOpen)}
				className="p-1 text-slate-400 hover:text-primary transition-all duration-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none"
			>
				<HelpCircle
					size={20}
					className={isOpen ? "text-primary" : ""}
				/>
			</button>

			{/* Pop-up Content */}
			{isOpen && (
				<div
					className={`absolute z-50 w-72 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl animate-in fade-in zoom-in duration-200 ${positionClasses[side]}`}
				>
					{/* Header */}
					<div className="flex items-center justify-between mb-4">
						<h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
							<span className="w-1 h-5 bg-primary rounded-full"></span>
							{title}
						</h4>
						<button
							onClick={() => setIsOpen(false)}
							className="hover:bg-slate-100 p-1 rounded-md transition-colors"
						>
							<X size={16} className="text-slate-400" />
						</button>
					</div>

					{/* Rules List */}
					<ul className="space-y-3">
						{rules.map((rule, index) => (
							<li
								key={index}
								className="flex gap-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed items-start"
							>
								<span className="text-primary font-bold mt-0.5 flex-shrink-0">
									{index + 1}.
								</span>
								<span>{rule}</span>
							</li>
						))}
					</ul>

					{/* Mũi tên động trỏ vào Icon */}
					<div
						className={`absolute w-3 h-3 bg-white dark:bg-slate-900 rotate-45 border-slate-200 dark:border-slate-800 ${arrowClasses[side]}`}
					></div>
				</div>
			)}
		</div>
	);
};

export default RuleTooltip;
