import api from "@/lib/axios";

export interface QuizQuestionRequest {
    content: string;
    type: number; // 1: Choice, 2: Selection
    points: number;
    options: string[];
    correctIndices: number[];
    explanation: string;
}

export interface CreateQuizCommand {
    courseId: number;
    title: string;
    description: string;
    durationInMinutes: number;
    passingScore: number;
    questions: QuizQuestionRequest[];
}

export const quizService = {
    createQuiz: async (command: CreateQuizCommand) => {
        const res = await api.post("/quiz", command);
        return res.data;
    },
    updateQuiz: async (id: number, command: Omit<CreateQuizCommand, "courseId">) => {
        const res = await api.patch(`/quiz/${id}`, { quizId: id, ...command });
        return res.data;
    },
    getQuiz: async (id: number) => {
        const res = await api.get(`/quiz/${id}`);
        return res.data;
    },
    submitQuiz: async (quizId: number, userAnswers: number[][]) => {
        const res = await api.post("/quiz/submit", { quizId, userAnswers });
        return res.data;
    }
};
