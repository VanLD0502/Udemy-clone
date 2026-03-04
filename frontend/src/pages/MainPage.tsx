import api from "@/lib/axios";
import { authService } from "@/services/authService";
import { useAuthStore } from "@/stores/useAuthStore";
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
