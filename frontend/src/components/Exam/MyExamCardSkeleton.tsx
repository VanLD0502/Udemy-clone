const MyExamCardSkeleton = () => {
	return (
		<div className="bg-white rounded-xl shadow-md p-4 animate-pulse">
			<div className="w-full h-40 bg-gray-200 rounded-lg mb-4" />
			<div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
			<div className="h-3 bg-gray-200 rounded w-1/2 mb-4" />
			<div className="flex justify-between">
				<div className="h-3 bg-gray-200 rounded w-1/4" />
				<div className="h-3 bg-gray-200 rounded w-1/4" />
			</div>
		</div>
	);
};

export default MyExamCardSkeleton;
