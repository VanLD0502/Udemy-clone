import { LoginForm } from "@/features/auth/components/login-form";
import React from "react";

const LoginPage = () => {
	return (
		<div className="flex min-h-screen items-center justify-center p-4">
			<LoginForm className="w-full md:w-[800px]" />
		</div>
	);
};

export default LoginPage;
