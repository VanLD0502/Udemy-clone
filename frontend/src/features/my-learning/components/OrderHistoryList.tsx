import React, { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, ReceiptText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface OrderItem {
	courseTitle: string;
	price: string;
}

interface Order {
	id: string;
	date: string;
	total: string;
	status: "Completed" | "Pending" | "Failed";
	items: OrderItem[];
}

const OrderRow = ({ order }: { order: Order }) => {
	const [isExpanded, setIsExpanded] = useState(false);

	return (
		<div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden mb-3 transition-all hover:border-primary/30 shadow-sm">
			<div
				className="p-4 flex items-center justify-between cursor-pointer"
				onClick={() => setIsExpanded(!isExpanded)}
			>
				<div className="flex items-center gap-4">
					<div className="size-10 rounded-lg bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors">
						<ReceiptText size={20} />
					</div>
					<div>
						<div className="flex items-center gap-2 mb-0.5">
							<span className="font-lexend font-bold text-slate-900 dark:text-white">
								Order #{order.id}
							</span>
							<span
								className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider
                                ${order.status === "Completed" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400" : "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400"}
                            `}
							>
								{order.status}
							</span>
						</div>
						<p className="text-xs text-slate-500 dark:text-slate-400">
							Purchased on {order.date}
						</p>
					</div>
				</div>

				<div className="flex items-center gap-6 text-right">
					<div className="hidden md:block">
						<p className="text-xs text-slate-400 font-medium uppercase mb-0.5">
							Total
						</p>
						<p className="font-lexend font-bold text-slate-900 dark:text-white">
							{order.total}
						</p>
					</div>
					<div className="text-slate-300 dark:text-slate-600">
						{isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
					</div>
				</div>
			</div>

			<AnimatePresence>
				{isExpanded && (
					<motion.div
						initial={{ height: 0, opacity: 0 }}
						animate={{ height: "auto", opacity: 1 }}
						exit={{ height: 0, opacity: 0 }}
						transition={{ duration: 0.3, ease: "easeInOut" }}
						className="border-t border-slate-50 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-900/20"
					>
						<div className="p-4 space-y-3">
							<p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
								Items in this order
							</p>
							{order.items.map((item, index) => (
								<div
									key={index}
									className="flex items-center justify-between py-2 border-b border-dashed border-slate-200 dark:border-slate-700 last:border-0"
								>
									<div className="flex items-center gap-3">
										<div className="size-1.5 rounded-full bg-primary" />
										<span className="text-sm font-medium text-slate-700 dark:text-slate-300">
											{item.courseTitle}
										</span>
									</div>
									<span className="text-sm font-lexend font-bold text-slate-900 dark:text-white">
										{item.price}
									</span>
								</div>
							))}
							<div className="pt-2 flex justify-end">
								<button className="flex items-center gap-2 text-xs font-bold text-primary hover:underline">
									View Receipt <ExternalLink size={12} />
								</button>
							</div>
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

const OrderHistoryList = () => {
	// Mock data for demonstration
	const orders: Order[] = [
		{
			id: "INV-2024-001",
			date: "Oct 12, 2024",
			total: "$89.00",
			status: "Completed",
			items: [
				{ courseTitle: "Advanced React 19 Patterns", price: "$49.00" },
				{ courseTitle: "Modern UI Design with Tailwind", price: "$40.00" },
			],
		},
		{
			id: "INV-2024-005",
			date: "Sep 28, 2024",
			total: "$120.00",
			status: "Completed",
			items: [
				{
					courseTitle: "Full-Stack System Architecture Masterclass",
					price: "$120.00",
				},
			],
		},
	];

	return (
		<div className="max-w-4xl mx-auto py-4">
			{orders.map((order) => (
				<OrderRow key={order.id} order={order} />
			))}
		</div>
	);
};

export default OrderHistoryList;
