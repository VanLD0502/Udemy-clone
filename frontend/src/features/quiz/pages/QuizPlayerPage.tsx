import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import QuizPlayer from "@/features/quiz/components/QuizPlayer";
import QuizResult from "@/features/quiz/components/QuizResult";

const QuizPlayerPage: React.FC = () => {
    const { quizId } = useParams<{ quizId: string }>();
    const navigate = useNavigate();
    const [result, setResult] = useState<any>(null);

    if (!quizId) return <div>Quiz ID is missing</div>;

    const handleComplete = (res: any) => {
        setResult(res);
    };

    const handleRetry = () => {
        setResult(null);
    };

    const handleGoHome = () => {
        navigate(-1); // Quay lại trang trước đó (Course view)
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
            {!result ? (
                <QuizPlayer quizId={parseInt(quizId)} onComplete={handleComplete} />
            ) : (
                <QuizResult result={result} onRetry={handleRetry} onGoHome={handleGoHome} />
            )}
        </div>
    );
};

export default QuizPlayerPage;
