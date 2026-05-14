import React, { useState } from "react";
import { cn } from "@/shared/lib/utils";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/shared/components/ui/select";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Button } from "@/shared/components/ui/button";
import { ChevronDown, Check, ArrowUpCircle, MessageSquare, PlayCircle } from "lucide-react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { discussionService } from "@/features/discussions/service";

type QAListProps = {
	onSelectQuestion: (id: string) => void;
	onAskQuestion: () => void;
};

const QAList: React.FC<QAListProps> = ({ onSelectQuestion, onAskQuestion }) => {
	const { courseId } = useParams();
	const [searchQuery, setSearchQuery] = useState("");
	const [lectureFilter, setLectureFilter] = useState("all");
	const [sortBy, setSortBy] = useState<"newest" | "oldest" | "popular">("newest");
	const [statusFilters, setStatusFilters] = useState({
		following: false,
		asked: false,
		noResponse: false,
	});

	const { data: questions = [], isLoading } = useQuery({
		queryKey: [
			"discussions",
			courseId,
			searchQuery,
			sortBy,
			statusFilters.asked,
			statusFilters.following,
			statusFilters.noResponse,
		],
		queryFn: () =>
			discussionService.getDiscussions(Number(courseId), {
				searchTerm: searchQuery,
				sortBy: sortBy,
				filterByAskedByMe: statusFilters.asked,
				filterByFollowing: statusFilters.following,
				filterByNoResponse: statusFilters.noResponse,
			}),
		enabled: !!courseId,
	});

	return (
		<div className="space-y-6 animate-in fade-in duration-500">
			{/* Search Area */}
			<div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
				<div className="flex-1 md:max-w-md flex items-center bg-slate-50 dark:bg-slate-800 rounded-2xl border border-transparent focus-within:border-primary/20 focus-within:ring-2 focus-within:ring-primary/10 transition-all px-4 group">
					<span className="material-symbols-outlined text-slate-400 group-focus-within:text-primary transition-colors">
						search
					</span>
					<input
						type="text"
						placeholder="Tìm kiếm câu hỏi trong khóa học..."
						className="w-full bg-transparent border-none py-3 pl-3 outline-none font-inter text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
					/>
				</div>
				<button
					onClick={onAskQuestion}
					className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 text-xs font-lexend shrink-0"
				>
					<span className="material-symbols-outlined text-lg">
						add_comment
					</span>
					Đặt câu hỏi mới
				</button>
			</div>

			{/* Advanced Filters Area */}
			<div className="flex flex-wrap items-center gap-3">
				<div className="flex items-center gap-2">
					<span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 font-lexend">
						Show:
					</span>
					<Select
						value={lectureFilter}
						onValueChange={setLectureFilter}
					>
						<SelectTrigger className="w-[160px] h-9 text-xs font-semibold bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-lg">
							<SelectValue placeholder="All Lectures" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Lectures</SelectItem>
							<SelectItem value="current">
								Current Lecture
							</SelectItem>
						</SelectContent>
					</Select>
				</div>

				<div className="flex items-center gap-2">
					<span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 font-lexend">
						Sort by:
					</span>
					<Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
						<SelectTrigger className="w-[160px] h-9 text-xs font-semibold bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-lg">
							<SelectValue placeholder="Sort by" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="newest">Most Recent</SelectItem>
							<SelectItem value="oldest">Oldest first</SelectItem>
							<SelectItem value="popular">
								Most upvoted
							</SelectItem>
						</SelectContent>
					</Select>
				</div>

				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button
							variant="outline"
							className="h-9 px-4 border-primary/50 text-primary hover:bg-primary/5 font-bold text-xs rounded-lg flex items-center gap-2 ml-auto md:ml-0"
						>
							Filter questions
							<ChevronDown className="size-3.5" />
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent
						align="end"
						className="w-64 p-2 rounded-xl border-slate-200 dark:border-slate-800 shadow-xl space-y-1"
					>
						<DropdownMenuItem
							onSelect={(e) => {
								e.preventDefault();
								setStatusFilters((prev) => ({
									...prev,
									following: !prev.following,
								}));
							}}
							className="rounded-lg text-sm font-medium py-2.5 px-3 flex items-center gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
						>
							<div
								className={cn(
									"size-5 rounded-none border-2 flex items-center justify-center transition-all shrink-0 bg-white dark:bg-slate-900",
									statusFilters.following
										? "border-slate-900 dark:border-slate-100"
										: "border-slate-300 dark:border-slate-600",
								)}
							>
								{statusFilters.following && (
									<Check className="size-3.5 text-slate-900 dark:text-slate-100" strokeWidth={3} />
								)}
							</div>
							<span>Questions I'm following</span>
						</DropdownMenuItem>

						<DropdownMenuItem
							onSelect={(e) => {
								e.preventDefault();
								setStatusFilters((prev) => ({
									...prev,
									asked: !prev.asked,
								}));
							}}
							className="rounded-lg text-sm font-medium py-2.5 px-3 flex items-center gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
						>
							<div
								className={cn(
									"size-5 rounded-none border-2 flex items-center justify-center transition-all shrink-0 bg-white dark:bg-slate-900",
									statusFilters.asked
										? "border-slate-900 dark:border-slate-100"
										: "border-slate-300 dark:border-slate-600",
								)}
							>
								{statusFilters.asked && (
									<Check className="size-3.5 text-slate-900 dark:text-slate-100" strokeWidth={3} />
								)}
							</div>
							<span>Questions I asked</span>
						</DropdownMenuItem>

						<DropdownMenuItem
							onSelect={(e) => {
								e.preventDefault();
								setStatusFilters((prev) => ({
									...prev,
									noResponse: !prev.noResponse,
								}));
							}}
							className="rounded-lg text-sm font-medium py-2.5 px-3 flex items-center gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
						>
							<div
								className={cn(
									"size-5 rounded-none border-2 flex items-center justify-center transition-all shrink-0 bg-white dark:bg-slate-900",
									statusFilters.noResponse
										? "border-slate-900 dark:border-slate-100"
										: "border-slate-300 dark:border-slate-600",
								)}
							>
								{statusFilters.noResponse && (
									<Check className="size-3.5 text-slate-900 dark:text-slate-100" strokeWidth={3} />
								)}
							</div>
							<span>Questions without responses</span>
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			{/* Questions List */}
			<div className="space-y-4 pb-10">
				{isLoading ? (
					<div className="flex justify-center py-10">
						<div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
					</div>
				) : questions.length === 0 ? (
					<div className="text-center py-10 text-slate-500">
						Không tìm thấy câu hỏi nào.
					</div>
				) : (
					questions.map((q) => (
						<div
							key={q.id}
							onClick={() => onSelectQuestion(q.id.toString())}
							className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md hover:border-primary/30 hover:shadow-lg dark:hover:shadow-none transition-all cursor-pointer group"
						>
							<div className="flex gap-4">
								{/* Left Stats Column */}
								<div className="flex flex-col items-center gap-3 shrink-0 pt-1">
									<div className="flex flex-col items-center">
										<ArrowUpCircle className="size-5 text-slate-400 mb-0.5" />
										<span className="font-bold text-slate-700 dark:text-slate-300 text-sm">{q.upvoteCount}</span>
									</div>
									<div className="flex flex-col items-center">
										<MessageSquare className="size-5 text-slate-400 mb-0.5" />
										<span className="font-bold text-slate-700 dark:text-slate-300 text-sm">{q.replyCount}</span>
									</div>
								</div>

								{/* Main Content */}
								<div className="flex-1 space-y-2">
									<div>
										{q.title && (
											<h4 className="font-bold text-slate-900 dark:text-white font-lexend leading-tight group-hover:text-primary transition-colors mb-1">
												{q.title}
											</h4>
										)}
										<p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
											{q.content}
										</p>
									</div>

									{/* Info Row */}
									<div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] font-medium text-slate-500">
										<span className="font-bold underline text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer uppercase tracking-wide">
											{q.userFullName}
										</span>
										{q.lectureName && (
											<>
												<span>•</span>
												<span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
													<PlayCircle className="size-3" /> {q.lectureName}
												</span>
											</>
										)}
										<span>•</span>
										<span>{new Date(q.createdAt).toLocaleDateString()}</span>
										
										{q.isInstructorResponse && (
											<>
												<span>•</span>
												<div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-1.5 py-0.5 rounded-sm">
													<span
														className="material-symbols-outlined text-xs"
														style={{ fontVariationSettings: "'FILL' 1" }}
													>
														verified
													</span>
													<span className="text-[10px] font-bold">
														Đã có phản hồi của giảng viên
													</span>
												</div>
											</>
										)}
									</div>
								</div>
							</div>
						</div>
					))
				)}
			</div>
		</div>
	);
};

export default QAList;
