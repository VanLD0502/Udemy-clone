import React, { useState } from "react";
import QAList from "./QAList";
import QADetail from "./QADetail";
import QAForm from "./QAForm";

type QAMainProps = {
    lectureName?: string;
};

const QAMain: React.FC<QAMainProps> = ({ lectureName }) => {
    const [view, setView] = useState<"list" | "detail" | "form">("list");
    const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);

    const handleSelectQuestion = (id: string) => {
        setSelectedQuestionId(id);
        setView("detail");
    };

    const handleAskQuestion = () => {
        setView("form");
    };

    const handleBack = () => {
        setView("list");
        setSelectedQuestionId(null);
    };

    return (
        <div className="w-full">
            {view === "list" && (
                <QAList 
                    onSelectQuestion={handleSelectQuestion} 
                    onAskQuestion={handleAskQuestion} 
                />
            )}
            {view === "detail" && selectedQuestionId && (
                <QADetail 
                    questionId={selectedQuestionId} 
                    onBack={handleBack} 
                />
            )}
            {view === "form" && (
                <QAForm 
                    lectureName={lectureName} 
                    onBack={handleBack} 
                />
            )}
        </div>
    );
};

export default QAMain;
