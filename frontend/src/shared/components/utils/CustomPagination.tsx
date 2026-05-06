import {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from "@/shared/components/ui/pagination";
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
						className="disabled:opacity-50 px-2 py-1.5 rounded-lg hover:bg-primary/5 hover:text-primary transition-all flex items-center gap-1 text-slate-500"
					>
						<PaginationPrevious className="hover:bg-transparent border-none" />
					</button>
				</PaginationItem>

				{pages.map((p, i) => (
					<PaginationItem key={`page-item-${i}`}>
						{p === "..." ? (
							<PaginationEllipsis />
						) : (
							<button
								onClick={() => onChange(Number(p))}
								className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
									p === currentPage
										? "bg-primary/10 text-primary shadow-sm"
										: "text-slate-500 hover:bg-primary/5 hover:text-primary"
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
						className="disabled:opacity-50 px-2 py-1.5 rounded-lg hover:bg-primary/5 hover:text-primary transition-all flex items-center gap-1 text-slate-500"
					>
						<PaginationNext className="hover:bg-transparent border-none" />
					</button>
				</PaginationItem>
			</PaginationContent>
		</Pagination>
	);
}

export default CustomPagination;
