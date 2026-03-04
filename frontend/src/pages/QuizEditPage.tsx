import EditorLayout from "@/components/Workspace/Exam/EditorLayout";
import React from "react";
import { useParams } from "react-router-dom";
const QuizEditPage = () => {
	var { examId } = useParams();
	return <EditorLayout />;
};

export default QuizEditPage;
