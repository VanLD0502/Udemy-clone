import {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from "@/components/ui/pagination";
import { usePagination } from "./usePagination";

type Props = {
	currentPage: number;
	totalPages: number;
	onChange: (page: number) => void;
};

function CustomPagination({ currentPage, totalPages, onChange }: Props) {
	const pages = usePagination(currentPage, totalPages);
	if (totalPages === 1) return null;

	return (
		<Pagination>
			<PaginationContent>
				<PaginationItem>
					<button
						disabled={currentPage === 1}
						onClick={() => onChange(currentPage - 1)}
						className="disabled:opacity-50 px-2 py-1"
					>
						<PaginationPrevious />
					</button>
				</PaginationItem>

				{pages.map((p, i) => (
					<PaginationItem key={`page-item-${i}`}>
						{p === "..." ? (
							<PaginationEllipsis />
						) : (
							<button
								onClick={() => onChange(Number(p))}
								className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
									p === currentPage
										? "bg-primary text-primary-foreground"
										: "hover:bg-muted"
								}`}
							>
								{p}
							</button>
						)}
					</PaginationItem>
				))}

				<PaginationItem>
					<button
						disabled={currentPage === totalPages}
						onClick={() => onChange(currentPage + 1)}
						className="disabled:opacity-50 px-2 py-1"
					>
						<PaginationNext />
					</button>
				</PaginationItem>
			</PaginationContent>
		</Pagination>
	);
}

export default CustomPagination;
