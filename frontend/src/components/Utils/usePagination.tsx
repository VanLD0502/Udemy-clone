// usePagination.ts
export function usePagination(
	currentPage: number,
	totalPages: number,
	windowSize = 5
) {
	const pages: (number | "...")[] = [];
	const half = Math.floor(windowSize / 2);

	let start = Math.max(2, currentPage - half);
	let end = Math.min(totalPages - 1, currentPage + half);

	if (currentPage <= half + 2) {
		start = 2;
		end = Math.min(totalPages - 1, windowSize + 1);
	}

	if (currentPage >= totalPages - half - 1) {
		start = Math.max(2, totalPages - windowSize);
		end = totalPages - 1;
	}

	pages.push(1);

	if (start > 2) pages.push("...");

	for (let i = start; i <= end; i++) {
		pages.push(i);
	}

	if (end < totalPages - 1) pages.push("...");

	if (totalPages > 1) pages.push(totalPages);

	return pages;
}
