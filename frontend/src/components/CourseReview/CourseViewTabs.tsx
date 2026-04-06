import React from "react";

interface Tab {
	id: string;
	label: string;
}

interface CourseTabsProps {
	tabs: Tab[];
	activeTab: string;
	onTabChange: (id: string) => void;
}

const CourseViewTabs: React.FC<CourseTabsProps> = ({
	tabs,
	activeTab,
	onTabChange,
}) => {
	return (
		<div className="border-b border-slate-200 dark:border-slate-800 mb-8">
			<nav aria-label="Tabs" className="flex gap-8">
				{tabs.map((tab) => (
					<button
						key={tab.id}
						onClick={() => onTabChange(tab.id)}
						className={`py-4 text-sm font-medium transition-all border-b-2 ${
							activeTab === tab.id
								? "border-primary text-primary font-bold"
								: "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300"
						}`}
					>
						{tab.label}
					</button>
				))}
			</nav>
		</div>
	);
};

export default CourseViewTabs;
