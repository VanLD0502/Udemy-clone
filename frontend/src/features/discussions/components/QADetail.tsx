import React, { useState } from "react";
import { cn } from "@/shared/lib/utils";
import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { discussionService } from "@/features/discussions/service";
import { ArrowUpCircle, MoreVertical } from "lucide-react";
import { useAuthStore } from "@/features/auth/store";

type QADetailProps = {
    questionId: string;
    onBack: () => void;
};

const QADetail: React.FC<QADetailProps> = ({ questionId, onBack }) => {
    const { courseId } = useParams();
    const queryClient = useQueryClient();
    const { user } = useAuthStore();
    const [replyContent, setReplyContent] = useState("");

    const { data: question, isLoading } = useQuery({
        queryKey: ["discussionDetail", courseId, questionId],
        queryFn: () => discussionService.getDiscussionDetail(Number(courseId), Number(questionId)),
        enabled: !!courseId && !!questionId,
    });

    const replyMutation = useMutation({
        mutationFn: (content: string) => 
            discussionService.createLectureDiscussion(Number(courseId), question?.lectureId || 0, {
                parentId: Number(questionId),
                content: content,
            }),
        onSuccess: () => {
            setReplyContent("");
            queryClient.invalidateQueries({ queryKey: ["discussionDetail", courseId, questionId] });
            queryClient.invalidateQueries({ queryKey: ["discussions"] });
        }
    });

    const handleReply = (e: React.FormEvent) => {
        e.preventDefault();
        if (!replyContent.trim()) return;
        replyMutation.mutate(replyContent);
    };

    if (isLoading) {
        return (
            <div className="flex justify-center py-20">
                <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    if (!question) {
        return <div className="text-center py-10 text-slate-500">Không tìm thấy câu hỏi.</div>;
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 max-w-4xl">
            {/* Navigation Header */}
            <button 
                onClick={onBack}
                className="flex items-center gap-2 text-slate-500 hover:text-primary transition-colors font-lexend text-sm font-bold group"
            >
                <span className="material-symbols-outlined text-lg group-hover:-translate-x-1 transition-transform">arrow_back</span>
                Quay lại danh sách
            </button>

            {/* Original Question Card */}
            <div className="flex gap-4">
                <img src={question.userAvatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=fallback"} alt={question.userFullName} className="size-12 rounded-full shrink-0 bg-slate-100" />
                <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="font-bold text-slate-900 dark:text-white font-lexend">{question.userFullName}</h3>
                            <div className="text-xs font-medium text-slate-500 mt-0.5">
                                <span className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">{question.userFullName}</span>
                                {question.lectureName && (
                                    <>
                                        <span className="mx-1.5">•</span>
                                        <span>{question.lectureName}</span>
                                    </>
                                )}
                                <span className="mx-1.5">•</span>
                                <span>{new Date(question.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                                <span className="font-bold text-slate-700 dark:text-slate-300 text-sm">{question.upvoteCount}</span>
                                <button className="text-slate-400 hover:text-primary transition-colors">
                                    <ArrowUpCircle className="size-5" />
                                </button>
                            </div>
                            <button className="text-slate-400 hover:text-slate-600">
                                <MoreVertical className="size-5" />
                            </button>
                        </div>
                    </div>

                    <div className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-wrap pt-2">
                        {question.title && <h4 className="font-bold mb-2 text-slate-900 dark:text-white">{question.title}</h4>}
                        {question.content}
                    </div>
                </div>
            </div>

            {/* Replies Header */}
            <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-lexend">
                    {question.replies?.length || 0} replies
                </h3>
                <button className="text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-primary transition-colors">
                    Follow replies
                </button>
            </div>

            {/* Replies List */}
            <div className="space-y-8 pl-4 md:pl-0">
                {question.replies?.map((reply) => (
                    <div key={reply.id} className="flex gap-4">
                        <img src={reply.userAvatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=fallback"} alt={reply.userFullName} className="size-10 rounded-full shrink-0 bg-slate-100" />
                        <div className="flex-1 space-y-1">
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">{reply.userFullName}</span>
                                        {reply.isInstructorResponse && (
                                            <span className="text-slate-500 text-sm">— Instructor</span>
                                        )}
                                    </div>
                                    <span className="text-[11px] text-slate-500 font-medium">{new Date(reply.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-1.5">
                                        <span className="font-bold text-slate-700 dark:text-slate-300 text-sm">{reply.upvoteCount}</span>
                                        <button className="text-slate-400 hover:text-primary transition-colors">
                                            <ArrowUpCircle className="size-5" />
                                        </button>
                                    </div>
                                    <button className="text-slate-400 hover:text-slate-600">
                                        <MoreVertical className="size-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-wrap pt-1">
                                {reply.content}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Quick Reply Form */}
            <div className="flex gap-4 pt-6">
                <img 
                    src={user?.avatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=me"} 
                    alt="You" 
                    className="size-10 rounded-full shrink-0 bg-slate-100" 
                />
                <form onSubmit={handleReply} className="flex-1">
                    <input 
                        type="text"
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md px-4 py-2.5 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-inter text-sm placeholder:text-slate-400"
                        placeholder="Add reply"
                        disabled={replyMutation.isPending}
                    />
                    {replyContent.trim() && (
                        <div className="mt-3 flex justify-end">
                            <button 
                                type="submit" 
                                disabled={replyMutation.isPending}
                                className="px-5 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold rounded-md hover:opacity-90 transition-opacity text-sm disabled:opacity-50"
                            >
                                {replyMutation.isPending ? "Posting..." : "Reply"}
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

export default QADetail;
