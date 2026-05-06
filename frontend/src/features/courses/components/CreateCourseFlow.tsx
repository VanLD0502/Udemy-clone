import React, { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import CreateCourseStepTitle from "./CreateCourseStepTitle";
import CreateCourseStepCategory from "./CreateCourseStepCategory";
import { useCategoryStore } from "@/stores/useCategoryStore";

const CreateCourseFlow = () => {
	const { step } = useParams();
	const navigate = useNavigate();
	const [isLoading, setIsLoading] = React.useState(true);
	const stepNumber = parseInt(step || "1");

	const { getCategories } = useCategoryStore();

	useEffect(() => {
		// Nếu step không phải là 1 hoặc 2, quay lại step 1
		if (stepNumber < 1 || stepNumber > 2 || isNaN(stepNumber)) {
			navigate("/instructor/course/create/1", { replace: true });
		}
	}, [stepNumber, navigate]);

	useEffect(() => {
		getCategories().then(() => setIsLoading(false));
	}, []);

	// Render component tương ứng dựa trên step
	switch (stepNumber) {
		case 1:
			return <CreateCourseStepTitle />;
		case 2:
			return <CreateCourseStepCategory />;
		default:
			return null;
	}
};

export default CreateCourseFlow;
