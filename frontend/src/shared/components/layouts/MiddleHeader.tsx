import React, { useState } from "react";
import { motion } from "framer-motion";
const navItems = ["Trang chủ", "Ngân hàng câu hỏi", "Khóa học", "Báo cáo"];

const MiddleHeader = () => {
	const [active, setActive] = useState(0);
	return (
		<nav className="flex gap-8">
			{navItems.map((item, index) => (
				<div
					key={item}
					className="relative cursor-pointer py-2 text-sm font-medium"
					onMouseEnter={() => setActive(index)}
				>
					{item}
					{/* Đường viền dưới chuyển động */}
					{active === index && (
						<motion.div
							layoutId="underline"
							className="absolute left-0 right-0 bottom-0 h-0.5 bg-blue-600"
						/>
					)}
				</div>
			))}
		</nav>
	);
};

export default MiddleHeader;
