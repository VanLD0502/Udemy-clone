import React, { useState } from "react";
import {
	Plus,
	Trash2,
	CheckCircle2,
	Save,
	Info,
	ListChecks,
	Circle,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { quizService, type QuizQuestionRequest } from "@/features/quiz/service";
import { cn } from "@/shared/lib/utils";

interface QuizEditorProps {
	courseId: number;
	onSave?: (quizId: number) => void;
}

const QuizEditor: React.FC<QuizEditorProps> = ({ courseId, onSave }) => {
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [duration, setDuration] = useState(30);
	const [passingScore, setPassingScore] = useState(80);
	const [questions, setQuestions] = useState<QuizQuestionRequest[]>([
		{
			content: "",
			type: 1,
			points: 10,
			options: ["", ""],
			correctIndices: [0],
			explanation: "",
		},
	]);
	const [activeIdx, setActiveIdx] = useState(0);
	const [isSaving, setIsSaving] = useState(false);

	const addQuestion = () => {
		setQuestions([
			...questions,
			{
				content: "",
				type: 1,
				points: 10,
				options: ["", ""],
				correctIndices: [0],
				explanation: "",
			},
		]);
		setActiveIdx(questions.length);
	};

	const removeQuestion = (idx: number) => {
		const newQuestions = questions.filter((_, i) => i !== idx);
		setQuestions(newQuestions);
		setActiveIdx(Math.max(0, idx - 1));
	};

	const updateQuestion = (
		idx: number,
		data: Partial<QuizQuestionRequest>,
	) => {
		const newQuestions = [...questions];
		newQuestions[idx] = { ...newQuestions[idx], ...data };
		setQuestions(newQuestions);
	};

	const addOption = (qIdx: number) => {
		const newQuestions = [...questions];
		newQuestions[qIdx].options.push("");
		setQuestions(newQuestions);
	};

	const removeOption = (qIdx: number, oIdx: number) => {
		const newQuestions = [...questions];
		newQuestions[qIdx].options = newQuestions[qIdx].options.filter(
			(_, i) => i !== oIdx,
		);
		// Cập nhật correctIndices nếu cần
		newQuestions[qIdx].correctIndices = newQuestions[qIdx].correctIndices
			.filter((i) => i !== oIdx)
			.map((i) => (i > oIdx ? i - 1 : i));
		setQuestions(newQuestions);
	};

	const toggleCorrect = (qIdx: number, oIdx: number) => {
		const newQuestions = [...questions];
		const question = newQuestions[qIdx];
		if (question.type === 1) {
			question.correctIndices = [oIdx];
		} else {
			const idx = question.correctIndices.indexOf(oIdx);
			if (idx > -1) question.correctIndices.splice(idx, 1);
			else question.correctIndices.push(oIdx);
		}
		setQuestions(newQuestions);
	};

	const handleSave = async () => {
		if (!title) return alert("Please enter a quiz title");
		setIsSaving(true);
		try {
			const res = await quizService.createQuiz({
				courseId,
				title,
				description,
				durationInMinutes: duration,
				passingScore,
				questions,
			});
			if (res.isSuccess) {
				alert("Quiz saved successfully!");
				if (onSave) onSave(res.value);
			}
		} catch (err) {
			console.error("Save failed", err);
		} finally {
			setIsSaving(false);
		}
	};

	const currentQ = questions[activeIdx];

	return (
		<div className="flex flex-col h-[85vh] bg-slate-50 dark:bg-slate-950 font-lexend rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl">
			{/* Settings Header */}
			<header className="p-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center gap-6">
				<div className="flex-1 space-y-1">
					<Input
						placeholder="Quiz Title (e.g. Midterm Assessment)"
						value={title}
						onChange={(e) => setTitle(e.target.value)}
						className="text-2xl font-bold border-none bg-transparent h-auto p-0 focus-visible:ring-0 placeholder:text-slate-300"
					/>
					<Input
						placeholder="Add a brief description..."
						value={description}
						onChange={(e) => setDescription(e.target.value)}
						className="text-sm border-none bg-transparent h-auto p-0 focus-visible:ring-0 text-slate-500"
					/>
				</div>
				<div className="flex items-center gap-4 px-6 py-3 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
					<div className="flex flex-col">
						<label className="text-[10px] font-bold text-slate-400 uppercase">
							Duration (min)
						</label>
						<input
							type="number"
							value={duration}
							onChange={(e) =>
								setDuration(parseInt(e.target.value))
							}
							className="bg-transparent font-bold w-12 focus:outline-none"
						/>
					</div>
					<div className="w-px h-8 bg-slate-200 dark:bg-slate-700 mx-2" />
					<div className="flex flex-col">
						<label className="text-[10px] font-bold text-slate-400 uppercase">
							Pass Score
						</label>
						<input
							type="number"
							value={passingScore}
							onChange={(e) =>
								setPassingScore(parseInt(e.target.value))
							}
							className="bg-transparent font-bold w-12 focus:outline-none"
						/>
					</div>
				</div>
				<Button
					onClick={handleSave}
					disabled={isSaving}
					className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 px-8 rounded-xl shadow-lg shadow-blue-500/20"
				>
					<Save size={20} className="mr-2" />
					{isSaving ? "Saving..." : "Save Quiz"}
				</Button>
			</header>

			<div className="flex flex-1 overflow-hidden">
				{/* Left: Question List */}
				<aside className="w-80 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
					<div className="p-4 flex-1 overflow-y-auto space-y-2">
						{questions.map((q, idx) => (
							<div
								key={idx}
								onClick={() => setActiveIdx(idx)}
								className={cn(
									"group relative p-4 rounded-2xl cursor-pointer transition-all border-2",
									activeIdx === idx
										? "bg-blue-50 border-blue-500 dark:bg-blue-900/20"
										: "bg-white border-transparent hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800",
								)}
							>
								<span className="text-[10px] font-black text-blue-500 mb-1 block uppercase tracking-widest">
									Question {idx + 1}
								</span>
								<p className="text-sm font-bold text-slate-700 dark:text-slate-300 line-clamp-2">
									{q.content || "Untitled Question..."}
								</p>
								{questions.length > 1 && (
									<button
										onClick={(e) => {
											e.stopPropagation();
											removeQuestion(idx);
										}}
										className="absolute top-2 right-2 p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all"
									>
										<Trash2 size={14} />
									</button>
								)}
							</div>
						))}
					</div>
					<div className="p-4 border-t border-slate-100 dark:border-slate-800">
						<Button
							variant="outline"
							onClick={addQuestion}
							className="w-full h-12 border-dashed border-2 rounded-2xl font-bold"
						>
							<Plus size={20} className="mr-2" /> Add Question
						</Button>
					</div>
				</aside>

				{/* Right: Editing Form */}
				<main className="flex-1 overflow-y-auto p-10 bg-slate-50 dark:bg-slate-950">
					<div className="max-w-3xl mx-auto space-y-8">
						<section className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
							<div className="flex items-center justify-between">
								<h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight flex items-center gap-2">
									<Info size={20} className="text-blue-500" />
									Question Content
								</h3>
								<div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
									<button
										onClick={() =>
											updateQuestion(activeIdx, {
												type: 1,
												correctIndices: [0],
											})
										}
										className={cn(
											"flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all",
											currentQ.type === 1
												? "bg-white dark:bg-slate-700 shadow-sm text-blue-600"
												: "text-slate-500",
										)}
									>
										<Circle size={16} /> Single
									</button>
									<button
										onClick={() =>
											updateQuestion(activeIdx, {
												type: 2,
											})
										}
										className={cn(
											"flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all",
											currentQ.type === 2
												? "bg-white dark:bg-slate-700 shadow-sm text-blue-600"
												: "text-slate-500",
										)}
									>
										<ListChecks size={16} /> Multiple
									</button>
								</div>
							</div>
							<Textarea
								placeholder="What is the question?"
								value={currentQ.content}
								onChange={(e) =>
									updateQuestion(activeIdx, {
										content: e.target.value,
									})
								}
								className="min-h-[120px] text-lg rounded-2xl border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 p-5"
							/>
						</section>

						<section className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
							<h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight">
								Answer Options
							</h3>
							<div className="space-y-4">
								{currentQ.options.map((opt, oIdx) => (
									<div
										key={oIdx}
										className="flex gap-4 items-start group"
									>
										<button
											onClick={() =>
												toggleCorrect(activeIdx, oIdx)
											}
											className={cn(
												"mt-3 p-1 rounded-full transition-all",
												currentQ.correctIndices.includes(
													oIdx,
												)
													? "text-green-500 bg-green-50 dark:bg-green-900/20"
													: "text-slate-300 hover:text-slate-400",
											)}
										>
											<CheckCircle2
												size={24}
												fill={
													currentQ.correctIndices.includes(
														oIdx,
													)
														? "currentColor"
														: "none"
												}
											/>
										</button>
										<div className="flex-1 relative">
											<Input
												value={opt}
												onChange={(e) => {
													const newOpts = [
														...currentQ.options,
													];
													newOpts[oIdx] =
														e.target.value;
													updateQuestion(activeIdx, {
														options: newOpts,
													});
												}}
												placeholder={`Option ${oIdx + 1}`}
												className={cn(
													"h-12 rounded-xl pr-10",
													currentQ.correctIndices.includes(
														oIdx,
													)
														? "border-green-200 bg-green-50/30"
														: "border-slate-200",
												)}
											/>
											{currentQ.options.length > 2 && (
												<button
													onClick={() =>
														removeOption(
															activeIdx,
															oIdx,
														)
													}
													className="absolute right-3 top-3 text-slate-300 hover:text-red-500 transition-colors"
												>
													<Trash2 size={16} />
												</button>
											)}
										</div>
									</div>
								))}
							</div>
							<Button
								variant="ghost"
								onClick={() => addOption(activeIdx)}
								className="text-blue-600 font-bold hover:bg-blue-50"
							>
								<Plus size={18} className="mr-2" /> Add more
								option
							</Button>
						</section>

						<section className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
							<h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">
								Feedback & Points
							</h3>
							<div className="grid grid-cols-4 gap-6">
								<div className="col-span-1">
									<label className="text-xs font-bold text-slate-500 mb-2 block">
										Points
									</label>
									<Input
										type="number"
										value={currentQ.points}
										onChange={(e) =>
											updateQuestion(activeIdx, {
												points: parseFloat(
													e.target.value,
												),
											})
										}
										className="rounded-xl h-12"
									/>
								</div>
								<div className="col-span-3">
									<label className="text-xs font-bold text-slate-500 mb-2 block">
										Explanation (Optional)
									</label>
									<Input
										value={currentQ.explanation}
										onChange={(e) =>
											updateQuestion(activeIdx, {
												explanation: e.target.value,
											})
										}
										placeholder="Why is this the correct answer?"
										className="rounded-xl h-12"
									/>
								</div>
							</div>
						</section>
					</div>
				</main>
			</div>
		</div>
	);
};

export default QuizEditor;
