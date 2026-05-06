import React, { useState } from "react";
import { Star, Send, Filter, ThumbsUp, MessageSquare } from "lucide-react";
import DynamicAvatar from "@/features/user/components/DynamicAvatar";
import { useAuthStore } from "@/stores/useAuthStore";
import api from "@/lib/axios";
import RippleLoading from "../ExamDo/RippleLoading";
import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/utils";

const getExamComments = async (examId: string, rating?: number) => {
	const response = await api.get(
		`/exams/comments/${examId}/?filter=${rating}`,
	);
	console.log(response.data);
	return response.data.data; // Giả sử trả về { comments: [], total: 128, average: 4.7 }
};

const CommentDashboard = () => {
	const { examId } = useParams<{ examId: string }>();
	const queryClient = useQueryClient();
	const user = useAuthStore((state) => state.user);

	const [activeTab, setActiveTab] = useState(0);
	const [stars, setStars] = useState(0);
	const [content, setContent] = useState("");

	// --- Tích hợp useQuery ---
	const { data, isLoading, isError } = useQuery({
		queryKey: ["examComments", examId, activeTab],
		queryFn: () => getExamComments(examId!, activeTab),
		enabled: !!examId,
	});

	const mutation = useMutation({
		mutationFn: (newComment: any) =>
			api.post(`/exams/comments`, newComment),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["examComments", examId],
			});

			setContent("");
			setStars(0);
			toast.success("Bình luận của bạn đã được gửi!");
		},
		onError: () => {
			toast.error("Không thể gửi bình luận. Vui lòng thử lại.");
		},
	});

	const handleComment = () => {
		if (stars === 0) {
			toast.error("Vui lòng chọn số sao đánh giá");
			return;
		}
		mutation.mutate({
			content,
			stars,
			examId,
		});
	};

	const ratingFilters = [
		{ label: "Tất cả", value: 0 },
		{ label: "5 Sao", value: 5 },
		{ label: "4 Sao", value: 4 },
		{ label: "3 Sao", value: 3 },
		{ label: "2 Sao", value: 2 },
		{ label: "1 Sao", value: 1 },
	];

	if (isLoading) return <RippleLoading />;
	if (isError)
		return (
			<div className="text-center py-10 text-red-500">
				Không thể tải bình luận.
			</div>
		);

	const comments = data || [];
	const stats = {
		average: data?.average || 4.7,
		total: data?.total || 0,
	};

	return (
		<div className="w-full max-w-4xl mx-auto space-y-6 font-sans">
			{/* --- HEADER THỐNG KÊ --- */}
			<div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row items-center justify-between gap-4 sticky top-0 z-10 backdrop-blur-md bg-white/90">
				<div className="flex items-center gap-4">
					<div className="flex flex-col">
						<div className="flex items-end gap-2">
							<span className="text-4xl font-bold text-gray-900 leading-none">
								{stats.average}
							</span>
							<span className="text-sm text-gray-500 mb-1">
								/ 5.0
							</span>
						</div>
						<div className="flex text-yellow-400 gap-0.5 mt-1">
							{[1, 2, 3, 4, 5].map((star) => (
								<Star
									key={star}
									size={16}
									fill={
										star <= Math.round(stats.average)
											? "currentColor"
											: "none"
									}
								/>
							))}
						</div>
					</div>
					<div className="h-10 w-[1px] bg-gray-200 hidden md:block"></div>
					<div className="text-sm text-gray-500 hidden md:block">
						<span className="font-semibold text-gray-900">
							{stats.total}
						</span>{" "}
						Bình luận
					</div>
				</div>

				{/* --- TABS LỌC SAO --- */}
				<div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 no-scrollbar">
					{ratingFilters.map((tab) => (
						<button
							key={tab.value}
							onClick={() => setActiveTab(tab.value)}
							className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
								activeTab === tab.value
									? "bg-gray-900 text-white border-gray-900 shadow-md"
									: "bg-white text-gray-600 border-gray-200 hover:border-pink-300 hover:bg-pink-50"
							}`}
						>
							{tab.label}
						</button>
					))}
				</div>
			</div>

			<div className="grid grid-cols-1 gap-6">
				{/* --- FORM GỬI BÌNH LUẬN --- */}
				<div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
					<div className="flex gap-4">
						<DynamicAvatar src={user?.avatarUrl} status="online" />
						<div className="flex-1">
							<div className="flex items-center gap-1 mb-3">
								<span className="text-sm text-gray-500 mr-2">
									Chấm điểm:
								</span>
								{[1, 2, 3, 4, 5].map((star) => (
									<button
										key={star}
										type="button"
										onClick={() => setStars(star)}
										className="transition-transform hover:scale-110"
									>
										<Star
											size={20}
											className={
												star <= stars
													? "text-yellow-400 fill-yellow-400"
													: "text-gray-300"
											}
										/>
									</button>
								))}
							</div>

							<div className="relative">
								<textarea
									rows={3}
									value={content}
									onChange={(e) => setContent(e.target.value)}
									placeholder="Chia sẻ trải nghiệm của bạn về đề thi này..."
									className="w-full rounded-xl bg-gray-50 border-none p-4 text-sm focus:ring-2 focus:ring-pink-200 transition-all resize-none"
								/>
								<button
									className="absolute bottom-3 right-3 p-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors shadow-sm"
									disabled={stars === 0}
									onClick={handleComment}
								>
									<Send size={16} />
								</button>
							</div>
						</div>
					</div>
				</div>

				{/* --- DANH SÁCH BÌNH LUẬN --- */}
				<div className="space-y-4">
					{comments.length > 0 ? (
						comments.map((item: any, index: number) => (
							<div
								key={index}
								className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow duration-200"
							>
								<div className="flex justify-between items-start">
									<div className="flex gap-3">
										<DynamicAvatar
											src={item.avatarUrl}
											size="h-10 w-10"
										/>
										<div>
											<h4 className="text-sm font-bold text-gray-900">
												{item.displayName}
											</h4>
											<div className="flex items-center gap-2 mt-1">
												<div className="flex text-yellow-400">
													{[...Array(5)].map(
														(_, i) => (
															<Star
																key={i}
																size={12}
																fill={
																	i <
																	item.stars
																		? "currentColor"
																		: "none"
																}
																className={
																	i <
																	item.stars
																		? ""
																		: "text-gray-300"
																}
															/>
														),
													)}
												</div>
												<span className="text-xs text-gray-400">
													•{" "}
													{formatDateTime(
														item.createdAt,
													)}
												</span>
											</div>
										</div>
									</div>
								</div>
								<p className="mt-3 text-gray-600 text-sm leading-relaxed pl-[52px]">
									{item.content}
								</p>
								<div className="mt-3 pl-[52px] flex gap-4">
									<button className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-pink-500 transition-colors">
										<ThumbsUp size={14} /> Hữu ích
									</button>
									<button className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-blue-500 transition-colors">
										<MessageSquare size={14} /> Phản hồi
									</button>
								</div>
							</div>
						))
					) : (
						<div className="text-center py-10 text-gray-400">
							Chưa có bình luận nào cho mức đánh giá này.
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default CommentDashboard;
