import { number } from "zod";
import { create } from "zustand";

interface Exams {
	examsCount: number;
}
export const useExamStore = create<Exams>()((set, get) => ({
	examsCount: 0,
}));
