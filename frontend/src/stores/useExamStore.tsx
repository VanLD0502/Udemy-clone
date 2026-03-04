import type { Exams } from "@/types/exam";
import { number } from "zod";
import { create } from "zustand";

export const useExamStore = create<Exams>()((set, get) => ({
	examsCount: 0,
}));
