import React, { useState } from "react";
import { cn } from "@/shared/lib/utils";

type QAFormProps = {
    lectureName?: string;
    onBack: () => void;
};

const QAForm: React.FC<QAFormProps> = ({ lectureName, onBack }) => {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Back Button */}
            <button 
                onClick={onBack}
                className="flex items-center gap-2 text-slate-500 hover:text-primary transition-colors font-lexend text-sm font-bold group"
            >
                <span className="material-symbols-outlined text-lg group-hover:-translate-x-1 transition-transform">arrow_back</span>
                Quay lại
            </button>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-6 md:p-8 shadow-xl shadow-slate-200/20 dark:shadow-none">
                <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                    {/* Title Field */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] font-lexend" htmlFor="title">TIÊU ĐỀ CÂU HỎI</label>
                        <input 
                            id="title"
                            type="text" 
                            placeholder="Ví dụ: Làm thế nào để xử lý layout shift khi chuyển đổi viewport?"
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-primary/20 outline-none transition-all font-inter text-sm placeholder:text-slate-400"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    {/* Description (Simulated Rich Text) */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] font-lexend" htmlFor="desc">MÔ TẢ CHI TIẾT</label>
                        <div className="border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                            {/* Toolbar */}
                            <div className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 px-3 py-1.5 flex items-center gap-1">
                                <button type="button" className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-sm text-slate-600 transition-colors"><span className="material-symbols-outlined text-base">format_bold</span></button>
                                <button type="button" className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-sm text-slate-600 transition-colors"><span className="material-symbols-outlined text-base">format_italic</span></button>
                                <button type="button" className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-sm text-slate-600 transition-colors"><span className="material-symbols-outlined text-base">format_list_bulleted</span></button>
                                <div className="w-px h-3.5 bg-slate-300 dark:bg-slate-700 mx-1.5" />
                                <button type="button" className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-sm text-slate-600 transition-colors"><span className="material-symbols-outlined text-base">link</span></button>
                                <button type="button" className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-sm text-slate-600 transition-colors"><span className="material-symbols-outlined text-base">image</span></button>
                                <button type="button" className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-sm text-slate-600 transition-colors"><span className="material-symbols-outlined text-base">code</span></button>
                            </div>
                            <textarea 
                                id="desc"
                                className="w-full min-h-[200px] bg-white dark:bg-slate-900 border-none p-4 outline-none font-inter text-sm placeholder:text-slate-400 resize-none"
                                placeholder="Bao gồm các đoạn mã, ảnh chụp màn hình hoặc các tham chiếu mô-đun cụ thể..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            ></textarea>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex flex-col md:flex-row items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-800 gap-4">
                        <div className="flex items-center gap-2 text-slate-500">
                            <span className="material-symbols-outlined text-primary text-base">info</span>
                            <span className="text-[10px] font-medium">Hỗ trợ định dạng Markdown</span>
                        </div>
                        <div className="flex gap-3 w-full md:w-auto">
                            <button 
                                type="button"
                                onClick={onBack}
                                className="flex-1 md:flex-none px-6 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-bold rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-xs font-lexend"
                            >
                                Hủy bỏ
                            </button>
                            <button 
                                type="submit"
                                className="flex-1 md:flex-none px-8 py-2.5 bg-primary text-white font-bold rounded-md hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 text-xs font-lexend"
                            >
                                Đăng câu hỏi
                                <span className="material-symbols-outlined text-base">send</span>
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* Guidance Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-12">
                <div className="p-4 bg-primary/[0.03] border-l-4 border-primary rounded-r-md">
                    <h5 className="font-lexend font-bold text-primary text-xs mb-1.5 flex items-center gap-2">
                        Câu hỏi hiệu quả
                    </h5>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                        Hãy nêu cụ thể về khái niệm bạn đang đề cập. Việc tham chiếu các dấu mốc thời gian cụ thể trong mô-đun (ví dụ: 14:02) sẽ giúp giảng viên đưa ra giải pháp phù hợp hơn.
                    </p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-md">
                    <h5 className="font-lexend font-bold text-slate-900 dark:text-white text-xs mb-1.5 flex items-center gap-2">
                        Ghi chú quyền riêng tư
                    </h5>
                    <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                        Câu hỏi và phản hồi sẽ hiển thị cho tất cả học viên trong khóa học này. Tránh chia sẻ dữ liệu cá nhân nhạy cảm hoặc dữ liệu dự án độc quyền.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default QAForm;
