/**
 * Courses feature — API service.
 */
import api from "@/shared/lib/axios";

export const courseService = {
	cancelSubmission: async (courseId: string | number) => {
		const response = await api.patch(
			`/courses/${courseId}/cancel-submission`,
			{},
			{
				withCredentials: true,
			},
		);
		return response.data;
	},
};
