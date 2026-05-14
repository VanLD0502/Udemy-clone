/**
 * My Learning feature — API service.
 */
import api from '@/shared/lib/axios';
import type { Enrollment } from '@/features/common/types';

export const myLearningService = {
	getMyEnrollments: async (
		searchTerm?: string,
		pageNumber = 1,
		pageSize = 12,
	): Promise<Enrollment[]> => {
		const { data } = await api.get<Enrollment[]>("enrollments/my-courses", {
			params: { searchTerm, pageNumber, pageSize },
		});
		return data;
	},
};
