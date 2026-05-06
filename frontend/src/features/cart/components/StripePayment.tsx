import React, { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
	Elements,
	CardNumberElement,
	CardExpiryElement,
	CardCvcElement,
	useStripe,
	useElements,
} from "@stripe/react-stripe-js";

// Thay bằng Publishable Key của bạn
const stripePromise = loadStripe(
	"pk_test_51TE89FRXfT4KzbbDfF3Gzpns58dgCjyaII0tC5dGBzow037LYfPm1SKVTE0Bt8Ckk5zzxOncz996Ev4hdwiXxcMT000kYUjhpc",
);

const UdemyCheckoutForm = ({
	amount,
	orderId,
}: {
	amount: number;
	orderId: string;
}) => { 
	const stripe = useStripe();
	const elements = useElements();
	const [loading, setLoading] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [nameOnCard, setNameOnCard] = useState("");

	// Style cho các ô nhập liệu của Stripe
	const elementOptions = {
		style: {
			base: {
				fontSize: "16px",
				color: "#1c1d1f",
				"::placeholder": { color: "#6a6f73" },
				fontFamily: "Roboto, Open Sans, system-ui, sans-serif",
			},
			invalid: { color: "#b32d0f" },
		},
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!stripe || !elements) return;

		setLoading(true);
		setErrorMessage(null);

		try {
			// 1. GỌI API BACKEND ĐỂ LẤY CLIENT_SECRET
			const response = await fetch("http://localhost:5011/api/checkout", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9uYW1laWRlbnRpZmllciI6IjIiLCJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9uYW1lIjoidmFuZGVwdHJhaSIsIkRpc3BsYXlOYW1lIjoid29ybGQgSGVsbG8iLCJleHAiOjE3NzQ1OTAxMzB9.kIxFE9BctS2jqqUeCnc--w5JtlikLn8qvIFP9fFtarc`,
				},
				body: JSON.stringify({
					listPrice: [189000],
					providerKey: "card",
				}),
			});

			const data = await response.json();
			console.log("Response from backend:", data);
			if (!response.ok) {
				throw new Error(
					data.message || "Lỗi khi khởi tạo đơn hàng từ Server",
				);
			}

			const clientSecret = data.clientSecret;
			// 2. LẤY THÔNG TIN TỪ Ô CARD NUMBER
			const cardNumberElement = elements.getElement(CardNumberElement);
			if (!cardNumberElement)
				throw new Error("Không tìm thấy thông tin thẻ");

			// 3. XÁC NHẬN THANH TOÁN VỚI STRIPE (Gồm cả xử lý OTP 3D Secure nếu có)
			const { error, paymentIntent } = await stripe.confirmCardPayment(
				clientSecret,
				{
					payment_method: {
						card: cardNumberElement,
						billing_details: {
							name: nameOnCard || "Khách hàng EduFlow",
						},
					},
				},
			);

			if (error) {
				setErrorMessage(error.message ?? "Thanh toán thất bại");
			} else if (paymentIntent?.status === "succeeded") {
				alert("Thanh toán thành công! Chào mừng bạn đến với khóa học.");
				// TODO: Chuyển hướng người dùng sang trang học tập
				// window.location.href = `/learning/${orderId}`;
			}
		} catch (err: any) {
			setErrorMessage(err.message || "Lỗi kết nối. Vui lòng thử lại.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="max-w-md mx-auto p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
			<h2 className="text-xl font-bold mb-6 text-gray-800">
				Thanh toán an toàn
			</h2>

			<form onSubmit={handleSubmit} className="space-y-5">
				{/* Tên chủ thẻ */}
				<div>
					<label className="block text-sm font-bold text-gray-700 mb-2">
						Tên trên thẻ
					</label>
					<input
						type="text"
						required
						value={nameOnCard}
						onChange={(e) =>
							setNameOnCard(e.target.value.toUpperCase())
						}
						placeholder="NGUYEN VAN A"
						className="w-full p-3 border border-gray-400 rounded-sm focus:outline-none focus:border-black uppercase placeholder-gray-400 transition-colors"
					/>
				</div>

				{/* Số thẻ */}
				<div>
					<label className="block text-sm font-bold text-gray-700 mb-2">
						Số thẻ
					</label>
					<div className="p-3 border border-gray-400 rounded-sm focus-within:border-black transition-colors bg-white">
						<CardNumberElement
							options={{ ...elementOptions, showIcon: true }}
							onChange={(event) => {
								if (event.complete) {
									// Khi nhập đủ số, Stripe sẽ trả về brand (visa/mastercard)
									console.log("Brand:", event.brand);
								}
								// Thông tin quốc gia thường nằm trong đối tượng element này sau khi gõ BIN
								// Lưu ý: Stripe.js đôi khi ẩn thông tin này ở FE vì bảo mật,
								// nhưng brand thì luôn có.
							}}
						/>
					</div>
				</div>

				{/* Ngày hết hạn và CVC */}
				<div className="flex gap-4">
					<div className="flex-1">
						<label className="block text-sm font-bold text-gray-700 mb-2">
							Ngày hết hạn
						</label>
						<div className="p-3 border border-gray-400 rounded-sm focus-within:border-black transition-colors bg-white">
							<CardExpiryElement options={elementOptions} />
						</div>
					</div>
					<div className="flex-1">
						<label className="block text-sm font-bold text-gray-700 mb-2">
							CVC/CVV
						</label>
						<div className="p-3 border border-gray-400 rounded-sm focus-within:border-black transition-colors bg-white">
							<CardCvcElement options={elementOptions} />
						</div>
					</div>
				</div>

				{/* Hiển thị lỗi */}
				{errorMessage && (
					<div className="text-red-600 text-sm font-medium bg-red-50 p-3 rounded border border-red-200">
						{errorMessage}
					</div>
				)}

				{/* Nút thanh toán */}
				<button
					type="submit"
					disabled={!stripe || loading}
					className="w-full bg-[#a435f0] hover:bg-[#8710d8] text-white font-bold py-4 rounded-sm transition-colors disabled:bg-gray-400 flex justify-center items-center mt-6"
				>
					{loading ? (
						<svg
							className="animate-spin h-5 w-5 text-white"
							viewBox="0 0 24 24"
						>
							<circle
								className="opacity-25"
								cx="12"
								cy="12"
								r="10"
								stroke="currentColor"
								strokeWidth="4"
							></circle>
							<path
								className="opacity-75"
								fill="currentColor"
								d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
							></path>
						</svg>
					) : (
						`Hoàn tất thanh toán ₫${amount.toLocaleString()}`
					)}
				</button>
			</form>
		</div>
	);
};

// Component Container (Chỉ cần bọc Elements, KHÔNG CẦN truyền clientSecret ở đây)
export const StripePayment = () => {
	return (
		<Elements stripe={stripePromise}>
			<UdemyCheckoutForm
				amount={1346000}
				orderId="d290f1ee-6c54-4b01-90e6-d701748f0851"
			/>
		</Elements>
	);
};
