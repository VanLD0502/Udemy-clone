import api from "@/shared/lib/axios";
import { authService } from "@/features/auth/service";
import { useAuthStore } from "@/features/auth/store";
import React, { useEffect, useState } from "react";
import { data } from "react-router-dom";
import { toast } from "sonner";

const MainPage = () => {
	const handleClick = async () => {
		try {
			const res = await api.get("/user");
			toast.success(res.data);
		} catch (error) {
			toast.error("Error fetching user data");
			console.log(error);
		}
	};
	return (
		<div>
			MainPage
			<button onClick={handleClick}>Get User Data</button>
		</div>
	);
};

export default MainPage;
