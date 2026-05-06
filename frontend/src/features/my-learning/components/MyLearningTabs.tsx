import React from "react";
import { motion } from "framer-motion";
import { BookOpen, Receipt, Award } from "lucide-react";

export type MyLearningTab = "courses" | "orders" | "certificates";

interface MyLearningTabsProps {
	activeTab: MyLearningTab;
	onTabChange: (tab: MyLearningTab) => void;
}

const MyLearningTabs = ({ activeTab, onTabChange }: MyLearningTabsProps) => {
	const tabs = [
		{ id: "courses", label: "My Courses", icon: <BookOpen size={18} /> },
		{ id: "orders", label: "Order History", icon: <Receipt size={18} /> },
		{ id: "certificates", label: "Certificates", icon: <Award size={18} /> },
	];

	return (
		<div className="w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-[64px] z-40">
			<div className="container mx-auto px-4 lg:px-8">
				<div className="flex items-center gap-8 overflow-x-auto hide-scroll">
					{tabs.map((tab) => (
						<button
							key={tab.id}
							onClick={() => onTabChange(tab.id as MyLearningTab)}
							className={`relative flex items-center gap-2 py-4 text-sm font-medium transition-colors whitespace-nowrap
                                ${
									activeTab === tab.id
										? "text-primary"
										: "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
								}
                            `}
						>
							{tab.icon}
							<span className="font-lexend">{tab.label}</span>
							{activeTab === tab.id && (
								<motion.div
									layoutId="activeTab"
									className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
									transition={{
										type: "spring",
										stiffness: 380,
										damping: 30,
									}}
								/>
							)}
						</button>
					))}
				</div>
			</div>
		</div>
	);
};

export default MyLearningTabs;
