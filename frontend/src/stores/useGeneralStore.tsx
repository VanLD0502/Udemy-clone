import type { Exams } from "@/types/exam";
import { number } from "zod";
import { create } from "zustand";

interface GeneralData {
	title: string;
}
export const useGeneralStore = create<GeneralData>()((set, get) => ({
	title: "",
}));
