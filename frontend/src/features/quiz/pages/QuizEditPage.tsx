import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import QuizEditor from "@/features/quiz/components/QuizEditor";

const QuizEditPage = () => {
    const { courseId } = useParams<{ courseId: string }>();
    const navigate = useNavigate();

    const handleSave = (quizId: number) => {
        // Có thể navigate sang trang khác hoặc hiện thông báo
        console.log("Quiz saved with ID:", quizId);
    };

    return (
        <div className="p-8 bg-slate-100 min-h-screen">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8 flex items-center justify-between">
                    <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">
                        Curriculum / <span className="text-blue-600">Quiz Editor</span>
                    </h1>
                    <button 
                        onClick={() => navigate(-1)}
                        className="text-sm font-bold text-slate-500 hover:text-slate-800"
                    >
                        Back to Curriculum
                    </button>
                </div>
                <QuizEditor courseId={parseInt(courseId || "0")} onSave={handleSave} />
            </div>
        </div>
    );
};

export default QuizEditPage;
