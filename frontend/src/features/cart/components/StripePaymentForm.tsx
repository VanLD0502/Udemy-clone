import React, { useState } from "react";
import {
	CardNumberElement,
	CardExpiryElement,
	CardCvcElement,
	useStripe,
	useElements,
} from "@stripe/react-stripe-js";
import api from "@/shared/lib/axios";
import { Loader2, ShieldCheck } from "lucide-react";

interface StripePaymentFormProps {
	listPrice: number[];
	globalCouponCode?: string;
	courseCouponCode?: string;
	formattedAmount: string;
	courseId?: number;
	type?: number;
	onSuccess: (info: any) => void;
	onError?: () => void;
	submitButtonRef?: React.RefObject<HTMLButtonElement | null>;
	hideButton?: boolean;
}

export const StripePaymentForm: React.FC<StripePaymentFormProps> = ({
	listPrice,
	globalCouponCode,
	courseCouponCode,
	formattedAmount,
	courseId,
	type,
	onSuccess,
	onError,
	submitButtonRef,
	hideButton,
}) => {
	const stripe = useStripe();
	const elements = useElements();
	const [loading, setLoading] = useState(false);
	const [nameOnCard, setNameOnCard] = useState("");

	const elementOptions = {
		style: {
			base: {
				fontSize: "14px",
				color: "#0f172a",
				"::placeholder": { color: "#94a3b8" },
				fontFamily: "system-ui, -apple-system, sans-serif",
				fontWeight: "500",
			},
			invalid: { color: "#ef4444" },
		},
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!stripe || !elements) return;

		setLoading(true);

		try {
			// 1. Tạo đơn hàng và lấy clientSecret
			const response = await api.post("/Checkout", {
				listPrice: listPrice,
				providerKey: "card",
				globalCouponCode: globalCouponCode || "",
				courseCouponCode: courseCouponCode || "",
				courseId,
				type,
			});

			const { clientSecret } = response.data;

			// 2. Xác nhận thanh toán với Stripe
			const result = await stripe.confirmCardPayment(clientSecret, {
				payment_method: {
					card: elements.getElement(CardNumberElement)!,
					billing_details: {
						name: nameOnCard,
					},
				},
			});

			if (result.error) {
				throw new Error(result.error.message);
			}

			if (result.paymentIntent?.status === "succeeded") {
				onSuccess({
					...response.data,
					transactionId: result.paymentIntent.id,
				});
			}
		} catch (err: any) {
			console.error("Payment error:", err);
			if (onError) onError();
		} finally {
			setLoading(false);
		}
	};

	return (
		<form
			onSubmit={handleSubmit}
			className="space-y-4 pb-4 w-full overflow-x-hidden"
		>
			<div className="space-y-4 w-full">
				<div>
					<label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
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
						className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none focus:border-primary outline-none placeholder:text-slate-300 font-bold text-sm text-slate-900 dark:text-white"
					/>
				</div>

				<div>
					<label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
						Số thẻ
					</label>
					<div className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none focus-within:border-primary">
						<CardNumberElement
							options={{ ...elementOptions, showIcon: true }}
						/>
					</div>
				</div>

				<div className="grid grid-cols-2 gap-4">
					<div>
						<label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
							Hạn dùng
						</label>
						<div className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none focus-within:border-primary">
							<CardExpiryElement options={elementOptions} />
						</div>
					</div>
					<div>
						<label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
							CVC
						</label>
						<div className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none focus-within:border-primary">
							<CardCvcElement options={elementOptions} />
						</div>
					</div>
				</div>
			</div>

			<button
				ref={submitButtonRef}
				type="submit"
				disabled={!stripe || loading}
				className={`${hideButton ? "hidden" : "w-full bg-primary text-white font-bold py-3 rounded-none flex items-center justify-center gap-2 disabled:opacity-50 mt-4 text-sm"}`}
			>
				{loading ? (
					<Loader2 className="animate-spin size-4" />
				) : (
					<>
						<ShieldCheck size={16} />
						Xác nhận thanh toán {formattedAmount}
					</>
				)}
			</button>
		</form>
	);
};
