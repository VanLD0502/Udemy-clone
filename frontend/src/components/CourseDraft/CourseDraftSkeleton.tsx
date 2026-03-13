const CourseDraftSkeleton = () => (
	<div className="max-w-4xl mx-auto px-6 pt-12 animate-pulse">
		{/* Header Skeleton */}
		<div className="h-10 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg mb-4" />
		<div className="h-4 w-96 bg-slate-100 dark:bg-slate-800/50 rounded-md mb-12" />

		<div className="space-y-8">
			{/* Section 1 Skeleton */}
			<div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-8">
				<div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded mb-8" />
				<div className="space-y-6">
					<div className="h-12 w-full bg-slate-100 dark:bg-slate-800/40 rounded-xl" />
					<div className="h-12 w-full bg-slate-100 dark:bg-slate-800/40 rounded-xl" />
				</div>
			</div>

			{/* Section 2 (3 Columns) Skeleton */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				{[1, 2, 3].map((i) => (
					<div
						key={i}
						className="h-32 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-6"
					/>
				))}
			</div>
		</div>
	</div>
);

export default CourseDraftSkeleton;
