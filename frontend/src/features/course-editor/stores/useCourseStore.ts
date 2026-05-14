import api from "@/shared/lib/axios";
import type { CreateBasicCourse } from "@/features/common/types/course";
import type { CourseState } from "@/features/common/types/store";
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
