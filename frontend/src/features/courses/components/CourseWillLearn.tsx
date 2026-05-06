import { Check, CheckCircle2 } from "lucide-react";
import React from "react";

interface CourseWillLearnProps {
	items?: string[];
}

const CourseWillLearn = ({ items = [] }: CourseWillLearnProps) => {
	return (
		<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm mb-8">
			<h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
				<CheckCircle2 className="text-primary" size={24} />
				What you'll learn
			</h2>
			<div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
				{items.length > 0 ? (
					items.map((point, index) => (
						<div
							key={index}
							className="flex items-start gap-3 group"
						>
							<Check
								className="mt-1 text-slate-500 shrink-0 group-hover:text-primary transition-colors"
								size={16}
							/>
							<span className="text-slate-700 dark:text-slate-300 text-[15px] leading-relaxed">
								{point}
							</span>
						</div>
					))
				) : (
					<p className="text-slate-400 italic">
						No objectives specified yet.
					</p>
				)}
			</div>
		</div>
	);
};

export default CourseWillLearn;
