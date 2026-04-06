import api from "@/lib/axios";
import type { CreateBasicCourse } from "@/types/course";
import type { CourseState } from "@/types/store";
import { create } from "zustand/react";

export const useCourseStore = create<CourseState>()((set) => ({
	totalSteps: 2,
	courseCreateData: {
		title: "",
		categoryId: "",
	},
	updateCourseCreateData: (newData: Partial<CreateBasicCourse>) =>
		set((state) => ({
			courseCreateData: {
				...state.courseCreateData,
				...newData,
			},
		})),
}));
