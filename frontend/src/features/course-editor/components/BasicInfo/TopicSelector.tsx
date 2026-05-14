import React, { useState, useEffect, useRef } from "react";
import { Search, X, CheckCircle2, Circle } from "lucide-react";
import api from "@/shared/lib/axios";

export interface Topic {
	id: number;
	name: string;
}

interface TopicSelectorProps {
	selectedTopics: Topic[];
	primaryTopicId: number | null;
	onChange: (topics: Topic[], primaryId: number | null) => void;
	error?: string;
}

const TopicSelector: React.FC<TopicSelectorProps> = ({
	selectedTopics,
	primaryTopicId,
	onChange,
	error,
}) => {
	const [searchTerm, setSearchTerm] = useState("");
	const [suggestions, setSuggestions] = useState<Topic[]>([]);
	const [isSearching, setIsSearching] = useState(false);
	const [isOpen, setIsOpen] = useState(false);
	const wrapperRef = useRef<HTMLDivElement>(null);
	const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

	// Fetch suggestions when search term changes
	useEffect(() => {
		if (searchTerm.trim() === "") {
			setSuggestions([]);
			return;
		}

		if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

		debounceTimeout.current = setTimeout(async () => {
			setIsSearching(true);
			try {
				const response = await api.get(`/topics?q=${encodeURIComponent(searchTerm)}`);
				setSuggestions(response.data);
				setIsOpen(true);
			} catch (error) {
				console.error("Error fetching topics:", error);
			} finally {
				setIsSearching(false);
			}
		}, 300);

		return () => {
			if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
		};
	}, [searchTerm]);

	// Hides suggestions when clicking outside
	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
				setIsOpen(false);
			}
		}
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, [wrapperRef]);

	const handleAddTopic = (topic: Topic) => {
		if (selectedTopics.length >= 4) {
			return;
		}
		if (selectedTopics.some((t) => t.id === topic.id)) {
			return;
		}
		
		const newTopics = [...selectedTopics, topic];
		// Nếu là topic đầu tiên, tự động chọn làm primary
		const newPrimaryId = newTopics.length === 1 ? topic.id : primaryTopicId;
		
		onChange(newTopics, newPrimaryId);
		setSearchTerm("");
		setIsOpen(false);
	};

	const handleRemoveTopic = (topicId: number) => {
		const newTopics = selectedTopics.filter((t) => t.id !== topicId);
		let newPrimaryId = primaryTopicId;
		
		// Bỏ primary nếu the primary topic was removed
		if (primaryTopicId === topicId) {
			newPrimaryId = newTopics.length > 0 ? newTopics[0].id : null;
		}
		
		onChange(newTopics, newPrimaryId);
	};

	const handleSetPrimary = (topicId: number) => {
		onChange(selectedTopics, topicId);
	};

	return (
		<div className="space-y-4" ref={wrapperRef}>
			{/* Selected Tags Display */}
			<div className="flex flex-col gap-2">
				{selectedTopics.length > 0 && (
					<p className="text-xs text-slate-500 font-medium ml-1">
						Nhấp vào <CheckCircle2 className="inline w-3 h-3 mx-0.5 text-primary" /> để chọn chủ đề chính (bắt buộc)
					</p>
				)}
				<div className="flex flex-wrap gap-2">
					{selectedTopics.map((topic) => {
						const isPrimary = primaryTopicId === topic.id;
						return (
							<div
								key={topic.id}
								className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium transition-all ${
									isPrimary
										? "bg-primary/10 border-primary text-primary"
										: "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
								}`}
							>
								<button
									type="button"
									onClick={() => handleSetPrimary(topic.id)}
									className="hover:scale-110 transition-transform"
									title={isPrimary ? "Chủ đề chính" : "Đặt làm chủ đề chính"}
								>
									{isPrimary ? (
										<CheckCircle2 size={16} className="text-primary" />
									) : (
										<Circle size={16} className="text-slate-400" />
									)}
								</button>
								<span>{topic.name}</span>
								{isPrimary && (
									<span className="text-[10px] uppercase font-bold px-1.5 py-0.5 bg-primary text-white rounded-md ml-1">
										Primary
									</span>
								)}
								<button
									type="button"
									onClick={() => handleRemoveTopic(topic.id)}
									className="ml-1 text-slate-400 hover:text-red-500 transition-colors"
								>
									<X size={14} />
								</button>
							</div>
						);
					})}
				</div>
			</div>

			{/* Search Input */}
			<div className="relative">
				<div className="relative flex items-center">
					<Search className="absolute left-3 text-slate-400" size={18} />
					<input
						type="text"
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						onFocus={() => {
							if (suggestions.length > 0) setIsOpen(true);
						}}
						disabled={selectedTopics.length >= 4}
						className={`w-full bg-white dark:bg-slate-900 border ${
							error ? "border-red-500" : "border-slate-200 dark:border-slate-700"
						} rounded-xl pl-10 pr-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-50 text-slate-700 dark:text-slate-200`}
						placeholder={
							selectedTopics.length >= 4
								? "Đã đạt tối đa 4 topics"
								: "Tìm kiếm topic (VD: React, Python...)"
						}
					/>
					{isSearching && (
						<div className="absolute right-4 w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
					)}
				</div>

				{/* Suggestions Dropdown */}
				{isOpen && suggestions.length > 0 && (
					<div className="absolute z-10 w-full mt-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg max-h-60 overflow-y-auto">
						{suggestions.map((item) => (
							<button
								type="button"
								key={item.id}
								onClick={() => handleAddTopic(item)}
								className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium border-b border-slate-100 dark:border-slate-700/50 last:border-0"
							>
								{item.name}
							</button>
						))}
					</div>
				)}
			</div>
		</div>
	);
};

export default TopicSelector;
