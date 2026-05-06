/**
 * Quiz API service.
 * Pure API calls only — types imported from ./types.
 */
import api from "@/shared/lib/axios";
import type { CreateQuizCommand } from "./types";

export const quizService = {
	createQuiz: async (command: CreateQuizCommand) => {
		const res = await api.post("/quiz", command);
		return res.data;
	},
	updateQuiz: async (
		id: number,
		command: Omit<CreateQuizCommand, "courseId">,
	) => {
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
	},
};
