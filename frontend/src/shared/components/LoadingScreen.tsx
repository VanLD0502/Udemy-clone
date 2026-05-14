import React from "react";

interface LoadingScreenProps {
	fullScreen?: boolean;
	message?: string;
	className?: string;
}

const LoadingScreen = ({ 
	fullScreen = true, 
	message,
	className = "p-12"
}: LoadingScreenProps) => {
	const spinner = (
		<div className="flex flex-col items-center gap-4 text-center">
			<div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
			{message && (
				<p className="text-sm font-medium text-slate-500 animate-pulse">
					{message}
				</p>
			)}
		</div>
	);

	if (!fullScreen) {
		return <div className={`flex items-center justify-center ${className}`}>{spinner}</div>;
	}

	return (
		<div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0f14] flex items-center justify-center">
			{spinner}
		</div>
	);
};

export default LoadingScreen;
