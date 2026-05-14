import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Send, Clock, AlertCircle } from "lucide-react";
import { quizService } from "@/features/quiz/service";
import { Button } from "@/shared/components/ui/button"; // Giả định có shadcn/ui button
import { cn } from "@/shared/lib/utils";
import LoadingScreen from "@/shared/components/LoadingScreen";

interface Question {
    content: string;
    type: number; // 1: Choice, 2: Selection
    points: number;
    options: string[];
    explanation: string;
}

interface Quiz {
    id: number;
    title: string;
    description: string;
    durationInMinutes: number;
    passingScore: number;
    questions: Question[];
}

interface QuizPlayerProps {
    quizId: number;
    onComplete: (result: any) => void;
}

const QuizPlayer: React.FC<QuizPlayerProps> = ({ quizId, onComplete }) => {
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [userAnswers, setUserAnswers] = useState<number[][]>([]);
    const [timeLeft, setTimeLeft] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                const res = await quizService.getQuiz(quizId);
                if (res.isSuccess) {
                    setQuiz(res.value);
                    setUserAnswers(new Array(res.value.questions.length).fill([]).map(() => []));
                    setTimeLeft(res.value.durationInMinutes * 60);
                }
            } catch (err) {
                console.error("Failed to fetch quiz", err);
            } finally {
                setLoading(false);
            }
        };
        fetchQuiz();
    }, [quizId]);

    useEffect(() => {
        if (timeLeft <= 0 || isSubmitting) return;
        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft, isSubmitting]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    };

    const handleOptionToggle = (optionIdx: number) => {
        if (!quiz) return;
        const question = quiz.questions[currentIdx];
        const currentAnswers = [...userAnswers];
        const selected = [...currentAnswers[currentIdx]];

        if (question.type === 1) { // Choice (Radio)
            currentAnswers[currentIdx] = [optionIdx];
        } else { // Selection (Checkbox)
            const idx = selected.indexOf(optionIdx);
            if (idx > -1) selected.splice(idx, 1);
            else selected.push(optionIdx);
            currentAnswers[currentIdx] = selected;
        }
        setUserAnswers(currentAnswers);
    };

    const handleSubmit = async () => {
        if (!quiz || isSubmitting) return;
        setIsSubmitting(true);
        try {
            const res = await quizService.submitQuiz(quiz.id, userAnswers);
            if (res.isSuccess) {
                onComplete(res.value);
            }
        } catch (err) {
            console.error("Submit failed", err);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <LoadingScreen />;
    if (!quiz) return <div className="p-10 text-center text-red-500">Quiz not found.</div>;

    const currentQuestion = quiz.questions[currentIdx];

    return (
        <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 font-lexend">
            {/* Top Bar */}
            <header className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b dark:bg-slate-900 shadow-sm">
                <div>
                    <h1 className="text-xl font-bold text-slate-800 dark:text-white">{quiz.title}</h1>
                    <p className="text-sm text-slate-500">Question {currentIdx + 1} of {quiz.questions.length}</p>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-full font-mono text-lg font-bold text-blue-600 dark:text-blue-400">
                        <Clock size={20} />
                        {formatTime(timeLeft)}
                    </div>
                    <Button 
                        onClick={handleSubmit} 
                        disabled={isSubmitting}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6"
                    >
                        {isSubmitting ? "Submitting..." : "Submit Quiz"}
                        <Send size={18} className="ml-2" />
                    </Button>
                </div>
            </header>

            <main className="flex flex-1 gap-6 p-6">
                {/* Question Area */}
                <div className="flex-1 max-w-4xl mx-auto">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIdx}
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -20, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800"
                        >
                            <div className="mb-8">
                                <span className="inline-block px-3 py-1 mb-4 text-xs font-bold tracking-wider text-blue-600 uppercase bg-blue-100 rounded-full">
                                    {currentQuestion.type === 1 ? "Single Choice" : "Multiple Selection"}
                                </span>
                                <h2 className="text-2xl font-bold leading-tight text-slate-800 dark:text-white">
                                    {currentQuestion.content}
                                </h2>
                            </div>

                            <div className="space-y-4">
                                {currentQuestion.options.map((option, oIdx) => (
                                    <div
                                        key={oIdx}
                                        onClick={() => handleOptionToggle(oIdx)}
                                        className={cn(
                                            "flex items-center gap-4 p-5 rounded-xl border-2 cursor-pointer transition-all duration-200",
                                            userAnswers[currentIdx].includes(oIdx)
                                                ? "bg-blue-50 border-blue-500 dark:bg-blue-900/20 dark:border-blue-400"
                                                : "bg-white border-slate-100 hover:border-slate-300 dark:bg-slate-800 dark:border-slate-700 dark:hover:border-slate-600"
                                        )}
                                    >
                                        <div className={cn(
                                            "flex items-center justify-center w-6 h-6 border-2 transition-all",
                                            currentQuestion.type === 1 ? "rounded-full" : "rounded-md",
                                            userAnswers[currentIdx].includes(oIdx)
                                                ? "border-blue-500 bg-blue-500 text-white"
                                                : "border-slate-300 dark:border-slate-600"
                                        )}>
                                            {userAnswers[currentIdx].includes(oIdx) && (
                                                <div className={cn(
                                                    "w-2 h-2 bg-white",
                                                    currentQuestion.type === 1 ? "rounded-full" : "rounded-sm"
                                                )} />
                                            )}
                                        </div>
                                        <span className="text-lg text-slate-700 dark:text-slate-300">{option}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Navigation Buttons */}
                    <div className="flex items-center justify-between mt-8">
                        <Button
                            variant="outline"
                            onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                            disabled={currentIdx === 0}
                            className="h-12 px-6 rounded-xl border-2"
                        >
                            <ChevronLeft className="mr-2" /> Previous
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => setCurrentIdx(prev => Math.min(quiz.questions.length - 1, prev + 1))}
                            disabled={currentIdx === quiz.questions.length - 1}
                            className="h-12 px-6 rounded-xl border-2"
                        >
                            Next <ChevronRight className="ml-2" />
                        </Button>
                    </div>
                </div>

                {/* Sidebar Navigation */}
                <aside className="w-80 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 hidden xl:block">
                    <h3 className="mb-6 font-bold text-slate-800 dark:text-white uppercase tracking-wider text-sm">Question Map</h3>
                    <div className="grid grid-cols-4 gap-3">
                        {quiz.questions.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentIdx(idx)}
                                className={cn(
                                    "h-12 rounded-lg font-bold transition-all",
                                    currentIdx === idx
                                        ? "ring-4 ring-blue-500/20 bg-blue-600 text-white"
                                        : userAnswers[idx].length > 0
                                            ? "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                                            : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-500 hover:bg-slate-200"
                                )}
                            >
                                {idx + 1}
                            </button>
                        ))}
                    </div>
                    <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 space-y-4">
                        <div className="flex items-center gap-3 text-sm text-slate-500">
                            <div className="w-4 h-4 bg-blue-600 rounded" /> Current
                        </div>
                        <div className="flex items-center gap-3 text-sm text-slate-500">
                            <div className="w-4 h-4 bg-blue-100 dark:bg-blue-900/30 rounded" /> Answered
                        </div>
                        <div className="flex items-center gap-3 text-sm text-slate-500">
                            <div className="w-4 h-4 bg-slate-100 dark:bg-slate-800 rounded" /> Not Answered
                        </div>
                    </div>
                </aside>
            </main>
        </div>
    );
};

export default QuizPlayer;
