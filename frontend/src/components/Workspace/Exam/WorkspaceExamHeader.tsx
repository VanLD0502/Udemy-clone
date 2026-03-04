import React, { useState, useEffect, useCallback } from "react";
import { Search, Filter, ListOrdered } from "lucide-react";

interface WorkspaceQuizHeaderProps {
	examsCount: number;
	handleFilter: (filter: string, search: string) => void;
}
const WorkspaceExamHeader = ({
	examsCount,
	handleFilter,
}: WorkspaceQuizHeaderProps) => {
	const [searchTerm, setSearchTerm] = useState("");
	const [filterTime, setFilterTime] = useState("all");

	const [type, setType] = useState("View");
	useEffect(() => {
		const delayDebounceFn = setTimeout(() => {
			handleFilter(filterTime, searchTerm);
		}, 200); // 0.2s

		return () => clearTimeout(delayDebounceFn);
	}, [searchTerm, filterTime, handleFilter]);

	return (
		<div className="flex flex-col gap-4 px-6 py-3 md:flex-row md:items-center md:justify-between border-b bg-white">
			{/* BÊN TRÁI: Số lượng đề thi */}
			<div className="flex items-center whitespace-nowrap">
				<span className="text-sm font-semibold text-pink-500 tracking-wide">
					{examsCount} Đề thi
				</span>
			</div>

			{/* Ở GIỮA: Ô Search */}
			<div className="relative flex-1 min-w-md w-full max-w-175">
				<div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
					<Search className="h-4 w-4 text-gray-400" />
				</div>
				<input
					type="text"
					placeholder="Tìm kiếm đề thi..."
					className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
				/>
			</div>

			{/* BÊN PHẢI: Filter Select */}
			<div className="flex items-center gap-2">
				<div className="relative flex items-center">
					<Filter className="absolute left-3 h-4 w-4 text-gray-400 pointer-events-none" />
					<select
						value={filterTime}
						onChange={(e) => setFilterTime(e.target.value)}
						className="pl-10 pr-8 py-2 text-sm border rounded-lg appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer hover:bg-gray-50"
					>
						<option value="all">Tất cả</option>
						<option value="week">Tuần này</option>
						<option value="month">Tháng này</option>
						<option value="year">Năm này</option>
					</select>
					{/* Icon mũi tên xuống cho select (vì dùng appearance-none) */}
					<div className="absolute right-3 pointer-events-none">
						<svg
							className="h-4 w-4 text-gray-400"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M19 9l-7 7-7-7"
							/>
						</svg>
					</div>
				</div>
			</div>
		</div>
	);
};

export default WorkspaceExamHeader;
