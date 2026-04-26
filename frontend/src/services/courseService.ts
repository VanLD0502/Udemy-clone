import api from "@/lib/axios";

export const courseService = {
    cancelSubmission: async (courseId: string | number) => {
        const response = await api.patch(`/courses/${courseId}/cancel-submission`, {}, {
            withCredentials: true
        });
        return response.data;
    },
    // You can add more instructor-related course methods here if needed
};
