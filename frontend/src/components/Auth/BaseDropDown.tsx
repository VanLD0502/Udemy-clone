import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface BaseDropdownProps {
	trigger: React.ReactNode;
	children: React.ReactNode;
	className?: string;
}

const BaseDropdown = ({
	trigger,
	children,
	className = "w-72",
}: BaseDropdownProps) => {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div
			className="relative"
			onMouseEnter={() => setIsOpen(true)}
			onMouseLeave={() => setIsOpen(false)}
		>
			{/* Trigger (Nút hoặc Avatar) */}
			<div className="cursor-pointer">{trigger}</div>

			<AnimatePresence>
				{isOpen && (
					<>
						{/* Cầu nối tàng hình để tránh khựng khi di chuyển chuột */}
						<div className="absolute top-full left-0 w-full h-4 bg-transparent z-40" />

						<motion.div
							initial={{ opacity: 0, y: 10, scale: 0.95 }}
							animate={{ opacity: 1, y: 0, scale: 1 }}
							exit={{ opacity: 0, y: 8, scale: 0.95 }}
							transition={{
								type: "spring",
								stiffness: 400,
								damping: 30,
							}}
							className={`absolute right-0 mt-2 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden z-50 origin-top-right ${className}`}
						>
							{children}
						</motion.div>
					</>
				)}
			</AnimatePresence>
		</div>
	);
};

export default BaseDropdown;
