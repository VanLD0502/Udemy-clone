import React from "react";

interface StepProgressProps {
	currentStep: number;
	totalSteps: number;
	title: string;
}

const CourseStepProgress: React.FC<StepProgressProps> = ({
	currentStep,
	totalSteps,
	title,
}) => {
	const percentage = (currentStep / totalSteps) * 100;

	return (
		<div className="flex flex-col gap-3 mb-10 w-full max-w-[640px]">
			<div className="flex justify-between items-end">
				<p className="text-slate-900 dark:text-slate-100 text-base font-semibold leading-normal">
					{title}
				</p>
				<p className="text-primary text-sm font-bold leading-normal uppercase tracking-wider">
					Step {currentStep} of {totalSteps}
				</p>
			</div>
			<div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
				<div
					className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
					style={{ width: `${percentage}%` }}
				></div>
			</div>
		</div>
	);
};

export default CourseStepProgress;
