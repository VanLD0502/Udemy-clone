import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query"; // Import useQuery
import { SendHorizontal } from "lucide-react";
import api from "@/lib/axios";

// Import các component con của bạn
import ExamCard from "@/features/exam/components/ExamDo/ExamCard";
import QuestionIndex from "@/features/exam/components/ExamDo/QuestionIndex";
import ExamTimer from "@/features/exam/components/ExamDo/ExamTimer";
import type { AttemptExamResponse, ExamQuesion } from "@/types/exam";
import RippleLoading from "@/features/exam/components/ExamDo/RippleLoading";
import ExamResultModal from "@/features/exam/components/ExamDo/ExamResultModal";

const fetchExamData = async (id: string) => {
	const res = await api.post(`/exams/${id}/attempts`);
	const serverData = res.data;

	// Parse chuỗi contentJson thành mảng Object
	const questions: ExamQuesion[] =
		typeof serverData.contentJson === "string"
			? JSON.parse(serverData.contentJson)
			: serverData.contentJson;
	return {
		...serverData,
		questions,
	};
};

const ExamDoPage: React.FC = () => {
	console.log("exam do page");

	const { examId } = useParams();
	const navigate = useNavigate();
	const [selectedQuestion, setSelectedQuestion] = useState<number>(0);
	const [answers, setAnswers] = useState<(string | null)[]>([]);
	// SỬ DỤNG USEQUERY
	const { data, isLoading, isError } = useQuery<AttemptExamResponse>({
		queryKey: ["exam-attempt", examId],
		queryFn: () => fetchExamData(examId!),
		enabled: !!examId,
	});

	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isCompleted, setIsCompleted] = useState(false);
	const [isResultOpen, setIsResultOpen] = useState(false);
	const [isReviewMode, setIsReviewMode] = useState(false);

	// Xử lý phím tắt Tab
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Tab") {
				e.preventDefault();
				if (data && selectedQuestion < data.questions.length - 1) {
					setSelectedQuestion((prev) => prev + 1);
				}
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [selectedQuestion, data]);

	useEffect(() => {
		console.log("Exam data loaded:", data);
		setAnswers(new Array(data?.questions.length ?? 0).fill(null));
		setSelectedQuestion(0);
		setIsCompleted(false);
		setIsReviewMode(false);
		setIsResultOpen(false);
	}, [data]);

	const questions = data?.questions || [];
	console.log("Questions:", questions);
	const totalCount = questions.length;
	const correctLabels = useMemo(
		() =>
			questions.map(
				(question) =>
					question.Options.find((option) => option.IsCorrect)
						?.Label ?? null,
			),
		[questions],
	);
	const resultStatuses = useMemo(() => {
		if (!isReviewMode) return null;

		return questions.map((_, index) => {
			const selected = answers[index];
			const correctLabel = correctLabels[index];

			if (!selected) return "unanswered";
			return selected === correctLabel ? "correct" : "wrong";
		});
	}, [answers, correctLabels, isReviewMode, questions]);

	const correctCount = useMemo(() => {
		if (!totalCount) return 0;

		return answers.reduce((count, answer, index) => {
			if (!answer) return count;
			return answer === correctLabels[index] ? count + 1 : count;
		}, 0);
	}, [answers, correctLabels, totalCount]);
	const score = useMemo(() => {
		if (!totalCount) return 0;
		return Number(((correctCount / totalCount) * 10).toFixed(2));
	}, [correctCount, totalCount]);

	const handleSelectAnswer = (label: string) => {
		if (isReviewMode || isCompleted) return;
		setAnswers((prev) => {
			const newAnswers = [...prev];
			newAnswers[selectedQuestion] = label;
			return newAnswers;
		});
	};

	const handleSubmit = async () => {
		if (!data || isSubmitting) return;
		setIsSubmitting(true);
		await api.put(`/exams/${data?.id}/attempts/complete`, { answers });
		setIsSubmitting(false);
		setIsCompleted(true);
		setIsResultOpen(true);
	};

	const handleViewAnswers = () => {
		setIsReviewMode(true);
		setIsResultOpen(false);
	};

	const handleBack = () => {
		navigate(-1);
	};

	if (isLoading) return <RippleLoading />;

	if (isError)
		return (
			<div className="flex items-center justify-center min-h-screen">
				<p className="text-red-500">Đã có lỗi xảy ra khi tải đề thi!</p>
			</div>
		);

	return (
		<div className="min-h-screen bg-[#F8FAFC] px-4 py-6 md:py-10">
			<div className="max-w-6xl mx-auto">
				<div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
					<div className="min-w-0">
						{questions[selectedQuestion] && (
							<ExamCard
								question={questions[selectedQuestion]}
								onSelectAnswer={handleSelectAnswer}
								label={answers[selectedQuestion]}
								showCorrect={isReviewMode}
							/>
						)}
					</div>

					<aside className="space-y-6">
						<ExamTimer
							totalSeconds={(data?.durationMinutes || 0) * 60}
							isRunning={!isCompleted}
						/>

						<div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
							<h3 className="text-sm font-semibold text-slate-700 mb-4 px-1">
								Danh sách câu hỏi
							</h3>

							<QuestionIndex
								selected={answers.map((ans) => ans !== null)}
								statuses={resultStatuses ?? undefined}
								columns={4}
								onClickIndex={(index) =>
									setSelectedQuestion(index)
								}
							/>

							<div className="mt-8">
								<button
									onClick={handleSubmit}
									className="group relative w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-200 active:scale-[0.98] overflow-hidden disabled:cursor-not-allowed disabled:opacity-70"
									disabled={isSubmitting || isCompleted}
								>
									<div className="absolute inset-0 w-1/2 h-full bg-white/10 skew-x-[-25deg] -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
									<SendHorizontal
										size={18}
										className="transition-transform group-hover:translate-x-1"
									/>
									<span>Nộp bài ngay</span>
								</button>
							</div>
						</div>
					</aside>
				</div>
			</div>

			<ExamResultModal
				open={isResultOpen}
				score={score}
				correctCount={correctCount}
				totalCount={totalCount}
				onViewAnswers={handleViewAnswers}
				onBack={handleBack}
			/>

			<style>{`
                @keyframes shimmer {
                    100% { transform: translateX(250%); }
                }
            `}</style>
		</div>
	);
};

export default ExamDoPage;
