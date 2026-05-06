import { SignupForm } from "@/features/auth/components/signup-form";
import React from "react";

const RegisterPage = () => {
	return (
		<div className="flex min-h-screen items-center justify-center p-4">
			<SignupForm className="w-full md:w-[800px]" />
		</div>
	);
};

export default RegisterPage;
