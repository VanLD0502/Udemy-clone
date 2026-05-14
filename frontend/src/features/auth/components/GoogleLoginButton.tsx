import React, { useRef } from "react";
import { Button } from "@/shared/components/ui/button";
import {
	GoogleLogin,
	GoogleOAuthProvider,
	useGoogleLogin,
	useGoogleOneTapLogin,
} from "@react-oauth/google";
import api from "@/shared/lib/axios";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const GoogleLoginButton = () => {
	const navigate = useNavigate();
	const googleBtnRef = useRef<HTMLDivElement>(null);

	const handleCustomClick = () => {
		const googleButton =
			googleBtnRef.current?.querySelector<HTMLDivElement>(
				'[role="button"]'
			);

		if (!googleButton) {
			console.error("Google button not found");
			return;
		}

		googleButton.click(); // ✅ trigger thành công
	};
	return (
		<>
			<Button variant="outline" type="button" onClick={handleCustomClick}>
				<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
					<path
						d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
						fill="currentColor"
					/>
				</svg>
				<span className="sr-only">Login with Google</span>
			</Button>

			<div ref={googleBtnRef} style={{ display: "none" }}>
				<GoogleLogin
					onSuccess={async (res) => {
						try {
							const response = await api.post(
								"/auth/google-login",
								{
									idToken: res.credential,
								}
							);

							toast.success("Google login successful");
							navigate("/workspace");
						} catch {
							toast.error("Google login failed");
						}
					}}
					onError={() => toast.error("Google login failed")}
				/>
			</div>
		</>
	);
};

export default GoogleLoginButton;
