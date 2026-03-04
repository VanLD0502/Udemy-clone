import React, { useState, useEffect, useRef } from "react";
import type { ChangeEvent } from "react";

type SearchType = "course" | "quiz";

interface SuggestionsMap {
	course: string[];
	quiz: string[];
}

const SearchSystem: React.FC = () => {
	const [activeType, setActiveType] = useState<SearchType>("course");
	const [query, setQuery] = useState<string>("");
	const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
	const [showDropdown, setShowDropdown] = useState<boolean>(false); // State cho Dropdown

	const searchRef = useRef<HTMLDivElement>(null);
	const dropdownRef = useRef<HTMLDivElement>(null);

	const suggestionsData: SuggestionsMap = {
		course: [
			"React cho người mới",
			"Thiết kế UI/UX hiện đại",
			"Javascript nâng cao",
			"Node.js Backend",
		],
		quiz: [
			"Trắc nghiệm ES6",
			"Kiểm tra logic cơ bản",
			"Quiz ôn tập CSS Grid",
			"Final Exam React",
		],
	};

	// Đóng mọi thứ khi click ra ngoài
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				searchRef.current &&
				!searchRef.current.contains(event.target as Node)
			) {
				setShowSuggestions(false);
				setShowDropdown(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () =>
			document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
		setQuery(e.target.value);
	};

	const filteredSuggestions = suggestionsData[activeType].filter((item) =>
		item.toLowerCase().includes(query.toLowerCase()),
	);

	return (
		<div className="w-full max-w-3xl mx-auto p-4" ref={searchRef}>
			<div className="relative group">
				{/* THANH SEARCH CHÍNH */}
				<div
					className={`
                        relative flex items-center bg-white p-1.5 rounded-2xl border-2 transition-all duration-300
                        ${showSuggestions ? "border-pink-300 shadow-lg shadow-pink-50" : "border-slate-100 shadow-sm"}
                    `}
				>
					{/* DROPDOWN CHỌN LOẠI */}
					<div className="relative" ref={dropdownRef}>
						<button
							onClick={() => setShowDropdown(!showDropdown)}
							className="flex items-center justify-between px-4 py-2 text-sm font-bold text-slate-600 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors min-w-[120px]"
						>
							<span className="capitalize">
								{activeType === "course" ? "Khóa học" : "Quiz"}
							</span>
							<svg
								className={`w-4 h-4 transition-transform ${showDropdown ? "rotate-180" : ""}`}
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2.5}
									d="M19 9l-7 7-7-7"
								/>
							</svg>
						</button>

						{showDropdown && (
							<div className="absolute top-full left-0 mt-2 w-40 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-[60] animate-in fade-in zoom-in-95 duration-200">
								{(["course", "quiz"] as SearchType[]).map(
									(type) => (
										<button
											key={type}
											onClick={() => {
												setActiveType(type);
												setShowDropdown(false);
											}}
											className={`w-full text-left px-4 py-2 text-sm font-medium transition-colors ${
												activeType === type
													? "text-pink-600 bg-pink-50"
													: "text-slate-600 hover:bg-slate-50"
											}`}
										>
											{type === "course"
												? "📚 Khóa học"
												: "📝 Quiz"}
										</button>
									),
								)}
							</div>
						)}
					</div>

					{/* Vạch ngăn cách dọc nhẹ nhàng */}
					<div className="h-6 w-[1px] bg-slate-200 mx-2" />

					{/* Ô INPUT */}
					<input
						type="text"
						value={query}
						onFocus={() => {
							setShowSuggestions(true);
							setShowDropdown(false);
						}}
						onChange={handleInputChange}
						placeholder={
							activeType === "course"
								? "Tìm khóa học..."
								: "Tìm bài trắc nghiệm..."
						}
						className="flex-1 bg-transparent border-none outline-none text-sm text-slate-700 placeholder:text-slate-300 py-2 px-2"
					/>

					{/* NÚT SEARCH */}
					<button className="h-10 w-10 flex items-center justify-center bg-gradient-to-br from-pink-500 to-fuchsia-600 text-white rounded-xl shadow-lg shadow-pink-200 hover:scale-105 active:scale-95 transition-all">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							className="h-5 w-5"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2.5}
								d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
							/>
						</svg>
					</button>
				</div>

				{/* BẢNG GỢI Ý (Giữ nguyên logic của bạn) */}
				{showSuggestions && (
					<div className="absolute top-full left-0 w-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 py-3 z-50 animate-in fade-in slide-in-from-top-2 duration-300">
						{/* ... Nội dung filteredSuggestions giống hệt code cũ của bạn ... */}
						<div className="px-4 py-2">
							<p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
								Gợi ý cho{" "}
								{activeType === "course" ? "Khóa học" : "Quiz"}
							</p>
							<div className="space-y-1">
								{filteredSuggestions.map((item, index) => (
									<div
										key={`${activeType}-${index}`}
										className="flex items-center gap-3 p-3 hover:bg-pink-50 rounded-xl cursor-pointer group/item transition-all"
										onClick={() => {
											setQuery(item);
											setShowSuggestions(false);
										}}
									>
										<span className="text-sm font-medium text-slate-600 group-hover/item:text-pink-600">
											{item}
										</span>
									</div>
								))}
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default SearchSystem;
