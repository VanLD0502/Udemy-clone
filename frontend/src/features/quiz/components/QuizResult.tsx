import React from "react";
import { CheckCircle2, XCircle, Trophy, RefreshCcw, Home } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

interface QuizResultProps {
    result: {
        score: number;
        passed: boolean;
        completedAt: string;
    };
    onRetry: () => void;
    onGoHome: () => void;
}

const QuizResult: React.FC<QuizResultProps> = ({ result, onRetry, onGoHome }) => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center font-lexend">
            <div className="mb-8 relative">
                {result.passed ? (
                    <div className="relative">
                        <div className="absolute inset-0 bg-green-500 blur-3xl opacity-20 animate-pulse" />
                        <Trophy size={100} className="text-yellow-500 relative z-10" />
                        <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-2 border-4 border-white dark:border-slate-950">
                            <CheckCircle2 size={30} className="text-white" />
                        </div>
                    </div>
                ) : (
                    <div className="relative">
                        <div className="absolute inset-0 bg-red-500 blur-3xl opacity-20 animate-pulse" />
                        <XCircle size={100} className="text-red-500 relative z-10" />
                    </div>
                )}
            </div>

            <h1 className="text-4xl font-bold mb-2 text-slate-800 dark:text-white">
                {result.passed ? "Congratulations!" : "Keep Trying!"}
            </h1>
            <p className="text-xl text-slate-500 mb-8 max-w-md">
                {result.passed 
                    ? "You have successfully passed the quiz. Great job on mastering this topic!" 
                    : "You didn't reach the passing score this time. Review the material and try again."}
            </p>

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-10 mb-10 w-full max-w-md border border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 font-medium">Your Score</span>
                    <span className={result.passed ? "text-green-600 font-bold text-3xl" : "text-red-600 font-bold text-3xl"}>
                        {result.score.toFixed(1)}
                    </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-500 font-medium">Status</span>
                    <span className={result.passed ? "bg-green-100 text-green-700 px-4 py-1 rounded-full font-bold uppercase text-xs" : "bg-red-100 text-red-700 px-4 py-1 rounded-full font-bold uppercase text-xs"}>
                        {result.passed ? "Passed" : "Failed"}
                    </span>
                </div>
                <div className="flex justify-between items-center mt-4">
                    <span className="text-slate-500 font-medium">Completed At</span>
                    <span className="text-slate-800 dark:text-slate-200 font-medium text-sm">
                        {new Date(result.completedAt).toLocaleString()}
                    </span>
                </div>
            </div>

            <div className="flex gap-4">
                <Button 
                    variant="outline" 
                    onClick={onRetry}
                    className="h-14 px-8 rounded-2xl border-2 hover:bg-slate-50 font-bold"
                >
                    <RefreshCcw size={20} className="mr-2" /> Retake Quiz
                </Button>
                <Button 
                    onClick={onGoHome}
                    className="h-14 px-8 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold"
                >
                    <Home size={20} className="mr-2" /> Back to Course
                </Button>
            </div>
        </div>
    );
};

export default QuizResult;
