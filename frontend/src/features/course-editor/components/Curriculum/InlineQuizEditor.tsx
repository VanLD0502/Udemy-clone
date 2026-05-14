import React, { useState, useEffect } from "react";
import {
	Plus,
	Trash2,
	Save,
	Loader2,
	CheckCircle2,
	X,
	Edit,
	GripVertical,
} from "lucide-react";
import { quizService, type QuizQuestionRequest } from "@/features/quiz/service";
import { toast } from "sonner";
import { cn } from "@/shared/lib/utils";
import { Reorder, useDragControls } from "framer-motion";

interface InlineQuizEditorProps {
	quizId: number;
	onTitleChange?: (title: string) => void;
	onDescriptionChange?: (desc: string) => void;
}

// Internal type to handle unique keys for DnD
interface SortableQuestion extends QuizQuestionRequest {
    uId: string;
}

const InlineQuizEditor: React.FC<InlineQuizEditorProps> = ({ 
    quizId, 
    onTitleChange,
    onDescriptionChange 
}) => {
	const [isLoading, setIsLoading] = useState(true);
	const [isSaving, setIsSaving] = useState(false);

	// Quiz Meta State
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [isEditingMeta, setIsEditingMeta] = useState(false);

	// Questions State (using uId for stable DnD)
	const [questions, setQuestions] = useState<SortableQuestion[]>([]);
	const [isEditingQuestion, setIsEditingQuestion] = useState(false);
	const [editingIdx, setEditingIdx] = useState<number | null>(null);
	const [tempQuestion, setTempQuestion] = useState<QuizQuestionRequest | null>(null);

	// Initial State for dirty check
	const [initialState, setInitialState] = useState<string>("");

	useEffect(() => {
		const fetchQuiz = async () => {
			try {
				const res = await quizService.getQuiz(quizId);
				if (res.isSuccess) {
					const data = res.data;
					setTitle(data.title || "Quiz");
					setDescription(data.description || "");
					
					const fetchedQuestions = (data.questions || []).map((q: any, idx: number) => ({
                        ...q,
                        uId: q.id?.toString() || `q-${Date.now()}-${idx}`
                    }));
					setQuestions(fetchedQuestions);
					
					setInitialState(JSON.stringify({
						title: data.title || "Quiz",
						description: data.description || "",
						questions: fetchedQuestions.map(({uId, ...rest}: any) => rest)
					}));
				}
			} catch (error) {
				console.error("Failed to fetch quiz details:", error);
				toast.error("Không thể tải dữ liệu bài Quiz.");
			} finally {
				setIsLoading(false);
			}
		};
		fetchQuiz();
	}, [quizId]);

	const currentFullState = JSON.stringify({ 
        title, 
        description, 
        questions: questions.map(({uId, ...rest}) => rest) 
    });
	const isGlobalDirty = currentFullState !== initialState;

	const handleGlobalSave = async () => {
		setIsSaving(true);
		try {
            const payloadQuestions = questions.map(({uId, ...rest}) => rest);
			const res = await quizService.updateQuiz(quizId, {
				title,
				description,
				questions: payloadQuestions,
			});
			if (res.isSuccess) {
				toast.success("Đã lưu bài Quiz!");
				setInitialState(currentFullState);
				setIsEditingMeta(false);
                if (onTitleChange) onTitleChange(title);
                if (onDescriptionChange) onDescriptionChange(description);
			} else {
				toast.error("Không lưu được bài Quiz!");
			}
		} catch (err) {
			console.error("Save failed", err);
			toast.error("Lưu bài Quiz thất bại.");
		} finally {
			setIsSaving(false);
		}
	};

	// Question Actions
	const startAddingQuestion = () => {
		setTempQuestion({
			content: "",
			type: 1,
			options: ["", ""],
			correctIndices: [0],
			explanation: "",
		});
		setEditingIdx(null);
		setIsEditingQuestion(true);
	};

	const startEditingQuestion = (idx: number) => {
		setTempQuestion({ ...questions[idx] });
		setEditingIdx(idx);
		setIsEditingQuestion(true);
	};

	const cancelQuestionEdit = () => {
		setTempQuestion(null);
		setEditingIdx(null);
		setIsEditingQuestion(false);
	};

	const saveQuestionToLocal = () => {
		if (!tempQuestion) return;
		if (!tempQuestion.content.trim()) return toast.error("Vui lòng nhập nội dung câu hỏi.");
		
		const newQuestions = [...questions];
		if (editingIdx !== null) {
			newQuestions[editingIdx] = { ...tempQuestion, uId: questions[editingIdx].uId };
		} else {
			newQuestions.push({ ...tempQuestion, uId: `new-${Date.now()}` });
		}
		setQuestions(newQuestions);
		cancelQuestionEdit();
	};

	const removeQuestion = (idx: number) => {
		if (!confirm("Xóa câu hỏi này?")) return;
		setQuestions(questions.filter((_, i) => i !== idx));
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center p-12">
				<Loader2 className="w-6 h-6 animate-spin text-blue-500" />
			</div>
		);
	}

	return (
		<div className="flex flex-col py-6 px-2 gap-8 bg-transparent">
			{/* Quiz Meta Section */}
			<div className="space-y-4">
				<div className="flex items-center justify-between">
					<h3 className="text-xs font-black text-blue-400 uppercase tracking-widest">Quiz Info</h3>
					{!isEditingMeta && (
						<button 
							onClick={() => setIsEditingMeta(true)}
							className="text-[10px] font-bold text-blue-600 hover:text-blue-800 transition-colors bg-blue-50 px-2 py-1"
						>
							EDIT INFO
						</button>
					)}
				</div>

				{isEditingMeta ? (
					<div className="flex flex-col gap-4 animate-in fade-in slide-in-from-top-2 duration-300 bg-white p-4 border border-blue-100 shadow-sm">
						<div className="space-y-1">
							<label className="text-[10px] font-bold text-blue-500 uppercase tracking-tight">Title</label>
							<input 
								value={title}
								onChange={(e) => setTitle(e.target.value)}
								className="w-full bg-transparent border-b border-blue-100 dark:border-slate-800 py-1 text-sm outline-none focus:border-blue-500 transition-all"
								placeholder="Quiz Title"
							/>
						</div>
						<div className="space-y-1">
							<label className="text-[10px] font-bold text-blue-500 uppercase tracking-tight">Description</label>
							<textarea
								value={description}
								onChange={(e) => setDescription(e.target.value)}
								className="w-full bg-transparent border-b border-blue-100 dark:border-slate-800 py-1 text-sm outline-none focus:border-blue-500 transition-all min-h-[40px] resize-none"
								placeholder="Describe this quiz..."
							/>
						</div>
						<div className="flex justify-end gap-2">
							<button onClick={() => setIsEditingMeta(false)} className="px-4 py-1 text-xs font-bold text-slate-400 hover:text-slate-600 transition-all">CANCEL</button>
							<button 
								onClick={handleGlobalSave}
								disabled={isSaving}
								className="px-6 py-1 bg-blue-600 text-white rounded-none text-xs font-black shadow-sm hover:bg-blue-700 transition-all disabled:opacity-50 tracking-wider"
							>
								{isSaving ? "SAVING..." : "SAVE INFO"}
							</button>
						</div>
					</div>
				) : (
					<div className="group relative">
						<p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed italic border-l-2 border-blue-100 pl-4 py-1">
							{description || "No description provided."}
						</p>
					</div>
				)}
			</div>

			{/* Questions Section */}
			<div className="space-y-4">
				<div className="flex items-center justify-between border-b border-blue-50 dark:border-slate-800 pb-2">
					<h4 className="text-xs font-black text-blue-400 uppercase tracking-widest">
						Questions ({questions.length})
					</h4>
					{!isEditingQuestion && (
						<button
							onClick={startAddingQuestion}
							className="flex items-center gap-1 px-4 py-1.5 bg-blue-600 text-white rounded-none text-[10px] font-black hover:bg-blue-700 transition-all active:scale-95 tracking-widest shadow-lg shadow-blue-500/20"
						>
							<Plus size={14} /> NEW QUESTION
						</button>
					)}
				</div>

				{isEditingQuestion && tempQuestion ? (
					<div className="animate-in fade-in zoom-in-95 duration-200 bg-white dark:bg-slate-900 p-6 rounded-none border border-blue-100 dark:border-slate-800 shadow-2xl shadow-blue-500/5 relative">
						<button 
							onClick={cancelQuestionEdit}
							className="absolute top-4 right-4 p-1.5 text-slate-300 hover:text-red-500 transition-all"
						>
							<X size={20} />
						</button>

						<div className="flex flex-col gap-6">
							<div className="flex items-center gap-3">
								<div className="flex gap-1 bg-blue-50/50 dark:bg-slate-800 p-1 rounded-none border border-blue-50 dark:border-slate-700">
									<button
										onClick={() => setTempQuestion({...tempQuestion, type: 1, correctIndices: [0]})}
										className={cn(
											"px-4 py-1 text-[9px] font-black uppercase transition-all tracking-wider",
											tempQuestion.type === 1
												? "bg-blue-600 text-white"
												: "text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900"
										)}
									>
										Single
									</button>
									<button
										onClick={() => setTempQuestion({...tempQuestion, type: 2, correctIndices: [0]})}
										className={cn(
											"px-4 py-1 text-[9px] font-black uppercase transition-all tracking-wider",
											tempQuestion.type === 2
												? "bg-blue-600 text-white"
												: "text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900"
										)}
									>
										Multi
									</button>
								</div>
							</div>

							<textarea
								placeholder="What is your question?"
								value={tempQuestion.content}
								onChange={(e) => setTempQuestion({...tempQuestion, content: e.target.value})}
								className="w-full text-base font-bold bg-transparent border-none focus:ring-0 resize-none min-h-[60px] placeholder:text-blue-100 text-slate-800 dark:text-white"
							/>

							<div className="space-y-2">
								{tempQuestion.options.map((opt, oIdx) => {
									const isCorrect = tempQuestion.correctIndices.includes(oIdx);
									return (
										<div key={oIdx} className="flex items-center gap-3 group">
											<button
												onClick={() => {
													const newCorrect = [...tempQuestion.correctIndices];
													if (tempQuestion.type === 1) {
														setTempQuestion({...tempQuestion, correctIndices: [oIdx]});
													} else {
														const foundIdx = newCorrect.indexOf(oIdx);
														if (foundIdx > -1) newCorrect.splice(foundIdx, 1);
														else newCorrect.push(oIdx);
														setTempQuestion({...tempQuestion, correctIndices: newCorrect});
													}
												}}
												className={cn(
													"shrink-0 w-6 h-6 rounded-none flex items-center justify-center transition-all",
													isCorrect
														? "bg-blue-600 text-white shadow-md shadow-blue-500/30"
														: "bg-white dark:bg-slate-800 text-blue-200 border border-blue-50 dark:border-slate-700 hover:border-blue-400"
												)}
											>
												<CheckCircle2 size={14} />
											</button>
											<input
												value={opt}
												onChange={(e) => {
													const newOptions = [...tempQuestion.options];
													newOptions[oIdx] = e.target.value;
													setTempQuestion({...tempQuestion, options: newOptions});
												}}
												placeholder={`Option ${oIdx + 1}`}
												className="flex-1 bg-transparent border-b border-transparent focus:border-blue-100 dark:focus:border-slate-700 text-sm py-1 outline-none transition-all font-medium"
											/>
											<button
												onClick={() => {
													const newOptions = tempQuestion.options.filter((_, i) => i !== oIdx);
													setTempQuestion({...tempQuestion, options: newOptions});
												}}
												className="p-1.5 text-blue-200 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
											>
												<Trash2 size={14} />
											</button>
										</div>
									);
								})}
								<button
									onClick={() => setTempQuestion({...tempQuestion, options: [...tempQuestion.options, ""]})}
									className="text-[10px] font-black text-blue-600 hover:text-blue-800 mt-2 flex items-center gap-1 ml-9 uppercase tracking-tighter"
								>
									<Plus size={14} /> ADD OPTION
								</button>
							</div>

							<div className="flex justify-end pt-4 border-t border-blue-50 dark:border-slate-800">
								<button 
									onClick={saveQuestionToLocal}
									className="px-10 py-2.5 bg-blue-600 text-white rounded-none text-[11px] font-black uppercase tracking-[0.2em] hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 active:scale-95"
								>
									{editingIdx !== null ? "SAVE QUESTION" : "ADD QUESTION"}
								</button>
							</div>
						</div>
					</div>
				) : (
					<Reorder.Group 
                        axis="y" 
                        values={questions} 
                        onReorder={setQuestions}
                        className="flex flex-col animate-in fade-in duration-300"
                    >
						{questions.length === 0 ? (
							<div className="text-center py-12 border-2 border-dashed border-blue-50 dark:border-slate-800 rounded-none">
								<p className="text-[10px] font-bold text-blue-300 uppercase tracking-widest">No questions yet.</p>
							</div>
						) : (
							questions.map((q, idx) => (
								<Reorder.Item 
									key={q.uId}
                                    value={q}
                                    whileDrag={{ 
                                        scale: 1.02, 
                                        opacity: 0.5,
                                        boxShadow: "0 10px 30px -10px rgba(59, 130, 246, 0.2)"
                                    }}
									className="flex items-center gap-4 p-4 bg-white dark:bg-slate-900 border-b border-blue-50 dark:border-slate-800 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors group cursor-default"
								>
									<div className="flex items-center gap-4 flex-1 min-w-0">
                                        <div className="cursor-grab active:cursor-grabbing text-blue-200 hover:text-blue-400 transition-colors p-1">
                                            <GripVertical size={16} />
                                        </div>
										<span className="text-[10px] font-black text-blue-600/30 w-4">{idx + 1}</span>
										<p className="text-sm text-slate-700 dark:text-slate-300 truncate font-bold">
											{q.content || <span className="text-blue-200 italic font-normal">Untitled Question</span>}
										</p>
									</div>
									<div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
										<button 
											onClick={() => startEditingQuestion(idx)}
											className="p-1.5 text-blue-300 hover:text-blue-600 hover:bg-white transition-all shadow-sm rounded-none border border-transparent hover:border-blue-100"
										>
											<Edit size={16} />
										</button>
										<button 
											onClick={() => removeQuestion(idx)}
											className="p-1.5 text-blue-300 hover:text-red-500 hover:bg-white transition-all shadow-sm rounded-none border border-transparent hover:border-red-100"
										>
											<Trash2 size={16} />
										</button>
									</div>
								</Reorder.Item>
							))
						)}
					</Reorder.Group>
				)}
			</div>

			{/* Global Save Action */}
			<div className="flex justify-center pt-8">
				<button
					onClick={handleGlobalSave}
					disabled={!isGlobalDirty || isSaving}
					className={cn(
						"flex items-center gap-3 px-16 py-4 rounded-none font-black text-[11px] uppercase tracking-[0.3em] transition-all border-2",
						isGlobalDirty
							? "bg-blue-600 text-white border-blue-600 hover:bg-blue-700 hover:border-blue-700 shadow-2xl shadow-blue-500/40 active:scale-95"
							: "bg-transparent text-blue-200 border-blue-50 dark:border-slate-800 cursor-not-allowed"
					)}
				>
					{isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
					{isSaving ? "COMMITTING..." : isGlobalDirty ? "COMMIT CHANGES" : "UP TO DATE"}
				</button>
			</div>
		</div>
	);
};

export default InlineQuizEditor;
