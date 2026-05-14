import React, { useState, useEffect, useRef } from "react";
import { useCartStore } from "@/features/cart/store";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "@/shared/lib/axios";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, CheckCircle2, Loader2, Lock } from "lucide-react";
import Header from "@/shared/components/layouts/Header";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { StripePaymentForm } from "@/features/cart/components/StripePaymentForm";
import { CheckoutSummary } from "../components/CheckoutSummary";
import { CheckoutItemsList } from "../components/CheckoutItemsList";

const stripePromise = loadStripe(
	"pk_test_51TE89FRXfT4KzbbDfF3Gzpns58dgCjyaII0tC5dGBzow037LYfPm1SKVTE0Bt8Ckk5zzxOncz996Ev4hdwiXxcMT000kYUjhpc",
);

const formatCcy = (num: number, currencyCode: string = "VND") =>
	num.toLocaleString(currencyCode === "VND" ? "vi-VN" : "en-US", {
		style: "currency",
		currency: currencyCode,
	});

interface CheckoutItem {
	courseId: number;
	title: string;
	thumbnail: string;
	priceBeforeDiscount: number;
	discountedPrice: number;
	instructorName: string;
	basePriceInfo: any;
	discountedPriceInfo: any;
}

interface CheckoutInfo {
	items: CheckoutItem[];
	originalTotal: number;
	totalPrice: number;
	discountAmount: number;
	currencyCode: string;
	formattedOriginalTotal: string;
	formattedTotalPrice: string;
}

const PaymentPage = () => {
	const { fetchCart } = useCartStore();
	const [searchParams] = useSearchParams();
	const isDirect = searchParams.get("direct") === "true";
	const directCourseId = searchParams.get("courseId");
	const directCoupon = searchParams.get("coupon");

	// Checkout state from backend
	const [checkoutData, setCheckoutData] = useState<CheckoutInfo | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	const [selectedMethod, setSelectedMethod] = useState<
		"card" | "paypal" | "vnpay" | "mock"
	>("card");
	const [isProcessing, setIsProcessing] = useState(false);
	const [isStripeProcessing, setIsStripeProcessing] = useState(false);
	const [step, setStep] = useState<"payment" | "processing" | "success">(
		"payment",
	);
	const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
	const [isLoadingMethods, setIsLoadingMethods] = useState(false);
	const [agreed, setAgreed] = useState(false);
	const stripeSubmitRef = useRef<HTMLButtonElement>(null);
	const navigate = useNavigate();

	// Xử lý thông báo lỗi từ Redirect URL (VNPay/PayPal)
	useEffect(() => {
		const status = searchParams.get("status");
		const message = searchParams.get("message");

		if (status === "failed" && message) {
			toast.error(message, {
				id: "payment-error", // Tránh duplicate toast
			});
			// Xóa params để nếu user F5 không hiện lại
			const newParams = new URLSearchParams(searchParams);
			newParams.delete("status");
			newParams.delete("message");
			navigate(`/checkout?${newParams.toString()}`, { replace: true });
		}
	}, [searchParams, navigate]);

	// Fetch unified checkout info
	useEffect(() => {
		const fetchCheckoutInfo = async () => {
			setIsLoading(true);
			try {
				const currentGlobalCode = useCartStore.getState().globalCode;
				const params = new URLSearchParams();
				if (isDirect && directCourseId)
					params.append("courseId", directCourseId);
				if (currentGlobalCode)
					params.append("globalCouponCode", currentGlobalCode);
				if (isDirect && directCoupon)
					params.append("courseCouponCode", directCoupon);

				const res = await api.get(
					`/Checkout/info?${params.toString()}`,
				);
				setCheckoutData(res.data);
			} catch (error) {
				console.error("Failed to fetch checkout info", error);
				toast.error("Không thể tải thông tin thanh toán.");
				navigate(-1);
			} finally {
				setIsLoading(false);
			}
		};

		fetchCheckoutInfo();
	}, [isDirect, directCourseId, directCoupon, navigate]);

	// Fetch payment methods info (conversion, rates, etc.)
	useEffect(() => {
		if (!checkoutData) return;

		const fetchPaymentMethods = async () => {
			setIsLoadingMethods(true);
			try {
				const res = await api.get(
					`/Checkout/payment-methods?amount=${checkoutData.totalPrice}&currency=${checkoutData.currencyCode}`,
				);

				// Sort methods: Stripe (card) first
				const sorted = [...res.data].sort((a, b) => {
					if (a.providerKey.toLowerCase() === "card") return -1;
					if (b.providerKey.toLowerCase() === "card") return 1;
					return 0;
				});

				setPaymentMethods(sorted);

				// Auto select first supported method if current not supported or none selected
				if (sorted.length > 0) {
					const supported = sorted.find((m: any) => m.isSupported);
					const currentSelectedSupported = sorted.find(
						(m: any) =>
							m.providerKey.toLowerCase() === selectedMethod,
					)?.isSupported;

					if (supported && !currentSelectedSupported) {
						setSelectedMethod(
							supported.providerKey.toLowerCase() as any,
						);
					}
				}
			} catch (error) {
				console.error("Failed to fetch payment methods", error);
			} finally {
				setIsLoadingMethods(false);
			}
		};

		fetchPaymentMethods();
	}, [checkoutData]); // Removed selectedMethod to prevent flicker on switch

	// Summary data from backend
	const checkoutItems = checkoutData?.items || [];
	const totalPrice = checkoutData?.totalPrice || 0;
	const originalTotal = checkoutData?.originalTotal || 0;
	const discountAmount = checkoutData?.discountAmount || 0;

	const handleExternalPayment = async (
		provider: "paypal" | "vnpay" | "mock",
	) => {
		if (!agreed) {
			toast.error("Vui lòng xác nhận đồng ý với Điều khoản dịch vụ");
			return;
		}

		setIsProcessing(true);
		try {
			const listPrice = checkoutItems.map(
				(item: any) => item.discountedPrice,
			);
			const currentGlobalCode = useCartStore.getState().globalCode;

			const payload: any = {
				listPrice,
				providerKey: provider,
				globalCouponCode: currentGlobalCode || "",
				courseCouponCode: (isDirect ? directCoupon : "") || "",
			};

			if (isDirect && directCourseId) {
				payload.courseId = directCourseId;
				payload.type = 1; // OrderType.Direct
			}

			const response = await api.post("/Checkout", payload);
			const data = response.data;
			const redirectUrl =
				data?.redirectUrl ||
				data?.RedirectUrl ||
				data?.paymentUrl ||
				data?.PaymentUrl;

			if (redirectUrl) {
				window.location.href = redirectUrl;
			} else if (typeof data === "string" && data.startsWith("http")) {
				window.location.href = data;
			} else {
				console.error("Invalid checkout response:", data);
				toast.error(
					"Không nhận được URL thanh toán hợp lệ từ hệ thống.",
				);
				setIsProcessing(false);
			}
		} catch (error: any) {
			console.error("Payment Error:", error);
			const errorMessage =
				error.response?.data ||
				"Khởi tạo thanh toán thất bại. Vui lòng thử lại.";
			toast.error(errorMessage);
			setIsProcessing(false);
		}
	};

	const handleGlobalPayClick = () => {
		if (!agreed) {
			toast.error("Vui lòng xác nhận đồng ý với Điều khoản dịch vụ");
			return;
		}

		if (selectedMethod === "card") {
			setIsStripeProcessing(true);
			stripeSubmitRef.current?.click();
		} else {
			handleExternalPayment(selectedMethod as any);
		}
	};

	const handleStripeError = () => {
		setIsStripeProcessing(false);
	};

	if (isLoading || step === "processing") {
		return (
			<div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
				<div className="text-center space-y-3">
					<Loader2 className="w-8 h-8 text-primary animate-spin mx-auto" />
					<p className="text-xs font-medium text-slate-500">
						{isLoading
							? "Đang tải thông tin thanh toán..."
							: "Đang xử lý kết nối an toàn..."}
					</p>
				</div>
			</div>
		);
	}

	if (step === "success") {
		return (
			<div className="min-h-screen bg-[#fcfcfc] dark:bg-slate-950 flex items-center justify-center p-4 font-sans">
				<div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-none p-10 text-center border border-slate-200 dark:border-slate-800 shadow-sm">
					<div className="relative mb-6">
						<CheckCircle2
							size={60}
							className="text-emerald-500 mx-auto"
						/>
						<motion.div 
							initial={{ scale: 0 }}
							animate={{ scale: 1 }}
							className="absolute -top-1 -right-1"
						>
							<div className="size-4 bg-emerald-500 rounded-full border-4 border-white dark:border-slate-900" />
						</motion.div>
					</div>
					
					<h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3 uppercase tracking-tight">
						Hệ thống đã tiếp nhận yêu cầu
					</h2>
					<p className="text-slate-500 text-sm mb-8 leading-relaxed">
						Cảm ơn bạn! Quá trình ghi danh khóa học có thể mất một vài phút để hệ thống xác nhận. Bạn sẽ thấy khóa học trong danh sách của mình sớm thôi.
					</p>

					<div className="space-y-3">
						<button
							onClick={() => navigate("/transactions")}
							className="w-full bg-primary text-white font-bold py-3.5 rounded-none hover:bg-blue-700 transition-all text-[11px] uppercase tracking-widest"
						>
							Xem lịch sử thanh toán
						</button>
						<button
							onClick={() => navigate("/")}
							className="w-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold py-3.5 border border-slate-200 dark:border-slate-700 rounded-none hover:bg-slate-50 transition-all text-[11px] uppercase tracking-widest"
						>
							Về trang chủ
						</button>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-[#fcfcfc] dark:bg-slate-950 font-sans">
			<Header />

			<Elements stripe={stripePromise}>
				<main className="max-w-5xl mx-auto px-4 py-8">
				<h1 className="text-xl font-bold text-slate-900 dark:text-white mb-6 uppercase tracking-tight">
					Thanh toán
				</h1>

				<div className="lg:flex lg:gap-8 items-start">
					<div className="lg:w-2/3 space-y-6 min-w-0 flex-shrink-0">
						<motion.div
							layout
							className="bg-white dark:bg-slate-900 rounded-none border border-slate-200 dark:border-slate-800 overflow-hidden shadow-none"
						>
							{isLoadingMethods ? (
								<div className="p-12 text-center">
									<Loader2 className="w-6 h-6 text-primary animate-spin mx-auto mb-2" />
									<p className="text-[10px] text-slate-400">
										Đang kiểm tra các phương thức khả
										dụng...
									</p>
								</div>
							) : (
								paymentMethods.map((method) => (
									<motion.div
										layout
										key={method.providerKey}
										className={`border-b border-slate-200 dark:border-slate-800 last:border-0 transition-colors duration-200 ${
											selectedMethod ===
											method.providerKey.toLowerCase()
												? "bg-blue-50/30"
												: ""
										} ${!method.isSupported ? "opacity-60 grayscale-[0.5]" : ""}`}
									>
										<label
											className={`flex items-center gap-3 p-4 transition-all ${
												method.isSupported
													? "cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/50"
													: "cursor-not-allowed"
											}`}
											onClick={() => {
												if (method.isSupported) {
													setSelectedMethod(
														method.providerKey.toLowerCase() as any,
													);
												} else {
													toast.info(
														method.description ||
															method.message ||
															"Phương thức này không khả dụng cho đơn hàng này.",
													);
												}
											}}
										>
											<input
												type="radio"
												name="paymentMethod"
												checked={
													selectedMethod ===
													method.providerKey.toLowerCase()
												}
												disabled={!method.isSupported}
												readOnly
												className="w-4 h-4 accent-primary cursor-pointer mt-0.5"
											/>
											<div className="flex-1 flex items-center justify-between">
												<div className="flex flex-col">
													<span className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
														{method.displayName}
														{!method.isSupported && (
															<span className="text-[8px] px-1 py-0 bg-slate-100 text-slate-500 rounded uppercase">
																Không hỗ trợ
															</span>
														)}
													</span>
													{method.isSupported &&
														method.originalCurrency !==
															method.convertedCurrency && (
															<span className="text-[10px] text-slate-500 font-medium">
																Quy đổi sang{" "}
																{
																	method.convertedCurrency
																}
															</span>
														)}
												</div>
												<div className="flex gap-1 items-center">
													{method.providerKey.toLowerCase() ===
														"card" && (
														<>
															<span className="text-[9px] px-1 py-0.5 border border-slate-200 text-slate-400 font-bold rounded-[2px] tracking-tighter bg-white">
																VISA
															</span>
															<span className="text-[9px] px-1 py-0.5 border border-slate-200 text-slate-400 font-bold rounded-[2px] tracking-tighter bg-white">
																MASTER
															</span>
														</>
													)}
													<span
														className={`text-[9px] px-1.5 py-0.5 text-white font-black rounded-[2px] tracking-tight ${
															method.providerKey.toLowerCase() ===
															"paypal"
																? "bg-[#003087]"
																: method.providerKey.toLowerCase() ===
																	  "vnpay"
																	? "bg-red-600"
																	: method.providerKey.toLowerCase() ===
																		  "card"
																		? "bg-[#635bff]"
																		: "bg-slate-500"
														}`}
													>
														{method.providerKey.toUpperCase()}
													</span>
												</div>
											</div>
										</label>

										<AnimatePresence initial={false}>
											{selectedMethod ===
												method.providerKey.toLowerCase() && (
												<motion.div
													initial={{
														height: 0,
														opacity: 0,
													}}
													animate={{
														height: "auto",
														opacity: 1,
													}}
													exit={{
														height: 0,
														opacity: 0,
													}}
													transition={{
														duration: 0.3,
														ease: "easeInOut",
													}}
													className="overflow-hidden"
												>
													<div className="px-6 md:px-10 pb-1 pt-2 space-y-4">
														{method.providerKey.toLowerCase() ===
															"card" && (
															<div className="max-w-sm w-full">
																<StripePaymentForm
																		listPrice={checkoutItems.map(
																			(
																				item: any,
																			) =>
																				item.discountedPrice,
																		)}
																		globalCouponCode={
																			useCartStore.getState()
																				.globalCode ||
																			""
																		}
																		courseCouponCode={
																			(isDirect
																				? directCoupon
																				: "") ||
																			""
																		}
																		courseId={
																			isDirect
																				? Number(
																						directCourseId,
																					) ||
																					undefined
																				: undefined
																		}
																		type={
																			isDirect
																				? 1
																				: undefined
																		}
																		formattedAmount={formatCcy(
																			totalPrice,
																			checkoutData?.currencyCode,
																		)}
																		onSuccess={async (info) => {
																			setIsStripeProcessing(
																				false,
																			);
																			
																			// GỌI BACKEND XÁC NHẬN VÀ GHI DANH
																			try {
																				await api.post("/checkout/stripe/confirm", {
																					paymentIntentId: info.transactionId
																				});
																				console.log("---> Stripe payment confirmed & enrolled");
																			} catch (err) {
																				console.error("Failed to confirm stripe payment on backend:", err);
																			}

																			setStep(
																				"success",
																			);
																			if (
																				!isDirect
																			)
																				fetchCart();
																		}}
																		onError={
																			handleStripeError
																		}
																		submitButtonRef={
																			stripeSubmitRef
																		}
																		hideButton={
																			true
																		}
																	/>
															</div>
														)}

														<div className="space-y-3">
															{method.providerKey.toLowerCase() !==
																"card" &&
																method.description && (
																	<p className="text-[11px] text-slate-500 leading-relaxed max-w-sm italic">
																		{
																			method.description
																		}
																	</p>
																)}

															{method.originalCurrency !==
																method.convertedCurrency && (
																<div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/20 p-3 flex gap-2">
																	<ShieldCheck
																		size={
																			14
																		}
																		className="text-blue-500 flex-shrink-0 mt-0.5"
																	/>
																	<div className="space-y-1">
																		<p className="text-[10px] font-medium text-blue-700 dark:text-blue-400 leading-tight">
																			Giá
																			trị
																			quy
																			đổi
																			chính
																			thức
																			(Tỷ
																			giá:
																			1{" "}
																			{
																				method.originalCurrency
																			}{" "}
																			≈{" "}
																			{
																				method.exchangeRate
																			}{" "}
																			{
																				method.convertedCurrency
																			}
																			)
																		</p>
																		<p className="text-xs font-black text-slate-700 dark:text-slate-200">
																			Số
																			tiền
																			thanh
																			toán:{" "}
																			<span className="text-primary">
																				{formatCcy(
																					method.convertedAmount,
																					method.convertedCurrency,
																				)}
																			</span>
																		</p>
																	</div>
																</div>
															)}
														</div>
													</div>
												</motion.div>
											)}
										</AnimatePresence>
									</motion.div>
								))
							)}
						</motion.div>

						<CheckoutItemsList
							selectedItems={checkoutItems}
							formatCcy={(num) =>
								formatCcy(num, checkoutData?.currencyCode)
							}
						/>
					</div>

					<div className="lg:w-1/3 min-w-0 flex-shrink-0">
						<CheckoutSummary
							originalTotal={originalTotal}
							discountAmount={discountAmount}
							totalPrice={totalPrice}
							agreed={agreed}
							setAgreed={setAgreed}
							isProcessing={isProcessing}
							isStripeProcessing={isStripeProcessing}
							handleGlobalPayClick={handleGlobalPayClick}
							formatCcy={(num) =>
								formatCcy(num, checkoutData?.currencyCode)
							}
						/>
					</div>
				</div>
			</main>
			</Elements>
		</div>
	);
};

export default PaymentPage;
