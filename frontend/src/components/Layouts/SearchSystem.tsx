import React, { useState, useEffect, useRef } from "react";
import { Search, Loader2, X, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/axios";
import type { Course, CourseLevel } from "@/types";
import { getMediaUrl } from "@/lib/mediaUtils";
import { useDebounce } from "@/hooks/use-debounce";
import { motion, AnimatePresence } from "framer-motion";

const SearchSystem = () => {
	const [searchTerm, setSearchTerm] = useState("");
	const [suggestions, setSuggestions] = useState<Course[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [showDropdown, setShowDropdown] = useState(false);
	const dropdownRef = useRef<HTMLDivElement>(null);
	const navigate = useNavigate();
	const debouncedSearchTerm = useDebounce(searchTerm, 300);

	useEffect(() => {
		const fetchSuggestions = async () => {
			if (debouncedSearchTerm.trim().length < 2) {
				setSuggestions([]);
				return;
			}

			setIsLoading(true);
			try {
				const res = await api.get(`/courses/published?SearchQuery=${debouncedSearchTerm}&Limit=5`);
				setSuggestions(res.data || []);
			} catch (error) {
				console.error("Failed to fetch suggestions", error);
			} finally {
				setIsLoading(false);
			}
		};

		fetchSuggestions();
	}, [debouncedSearchTerm]);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				setShowDropdown(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const handleSearch = (e?: React.FormEvent) => {
		e?.preventDefault();
		if (searchTerm.trim()) {
			navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
			setShowDropdown(false);
		}
	};

	return (
		<div className="relative w-full group" ref={dropdownRef}>
			<form onSubmit={handleSearch} className="relative">
				<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                    <Search className="size-4" />
				</div>
				<input
					className="block w-full pl-10 pr-10 py-2.5 border border-slate-300 dark:border-slate-700 rounded-full leading-5 bg-slate-50 dark:bg-slate-800 placeholder-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm transition-all duration-200"
					placeholder="Search for anything..."
					type="text"
					value={searchTerm}
					onChange={(e) => {
						setSearchTerm(e.target.value);
						setShowDropdown(true);
					}}
					onFocus={() => setShowDropdown(true)}
				/>
                {searchTerm && (
                    <button 
                        type="button"
                        onClick={() => {setSearchTerm(""); setSuggestions([]);}}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    >
                        <X className="size-4" />
                    </button>
                )}
			</form>

			<AnimatePresence>
				{showDropdown && (searchTerm.length >= 2) && (
					<motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute mt-2 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden"
                    >
						{isLoading ? (
							<div className="p-8 text-center bg-slate-50/50 dark:bg-slate-800/50">
								<Loader2 className="size-8 text-primary animate-spin mx-auto mb-2" />
								<p className="text-sm text-slate-500 font-medium lowercase tracking-tight">Hunting for courses...</p>
							</div>
						) : suggestions.length > 0 ? (
							<div className="py-2">
                                <div className="px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 dark:border-slate-800 mb-2">
                                    Top Results
                                </div>
								{suggestions.map((course) => (
									<button
										key={course.id}
										onClick={() => navigate(`/course/${course.slug}`)}
										className="w-full flex items-center gap-4 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left group/item"
									>
										<div className="size-12 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-slate-800">
											<img
												src={course.thumbnailKey ? getMediaUrl("images", course.thumbnailKey) : "/placeholder.png"}
												alt={course.title}
												className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-300"
											/>
										</div>
										<div className="flex-1 min-w-0">
											<h4 className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover/item:text-primary transition-colors">
												{course.title}
											</h4>
											<p className="text-xs text-slate-500 truncate mt-0.5 font-medium">
												{course.instructorName} • <span className="text-primary/80 uppercase font-black tracking-tighter text-[9px]">{course.level}</span>
											</p>
										</div>
									</button>
								))}
								<button
									onClick={handleSearch}
									className="w-full py-3 px-4 text-center text-sm font-bold text-primary hover:bg-primary/5 transition-colors border-t border-slate-50 dark:border-slate-800 mt-2"
								>
									See all results for "{searchTerm}"
								</button>
							</div>
						) : (
							<div className="p-8 text-center text-slate-500">
                                <AlertCircle className="size-6 mx-auto mb-2 opacity-20" />
								<p className="text-sm font-bold">No results found for "{searchTerm}"</p>
                                <p className="text-[10px] uppercase font-black tracking-widest mt-1 opacity-50">Try different keywords</p>
							</div>
						)}
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

export default SearchSystem;
