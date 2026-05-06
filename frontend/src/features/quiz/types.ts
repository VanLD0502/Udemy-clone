/**
 * Quiz feature type definitions.
 * Extracted from services/quizService.ts.
 */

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
