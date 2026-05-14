export interface ExamDetailType {
	id: string;
	title: string;
	description: string;
	durationMinutes: number;
	isPasswordRequired: boolean;
	isPublic: boolean;
	questionCount: number;
	rawText: string;
	thumbnailUrl: string;
	createdAt: string;
	creator: string;
}

export interface ExamQuesion {
	Id: number;
	Content: string;
	Options: {
		Label: string;
		Content: string;
		IsCorrect: boolean;
	}[];
}

export interface AttemptExamResponse {
	id: string;
	contentJson: string;
	startedAt: string;
	durationMinutes: number;
	questions: ExamQuesion[];
}
