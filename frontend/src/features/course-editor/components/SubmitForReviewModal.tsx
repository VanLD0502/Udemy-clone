import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X, Loader2, CheckCircle2 } from "lucide-react";
import { Dialog, DialogContent } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import api from "@/shared/lib/axios";
import { toast } from "sonner";

interface ValidationSection {
	sectionName: string;
	pagePath: string;
	incompleteItems: string[];
}

interface ValidationResult {
	isEligible: boolean;
	sections: ValidationSection[];
}

interface SubmitForReviewModalProps {
	isOpen: boolean;
	onClose: () => void;
	courseId: string;
	onSuccess?: () => void;
}

const SubmitForReviewModal: React.FC<SubmitForReviewModalProps> = ({
	isOpen,
	onClose,
	courseId,
	onSuccess,
}) => {
	const [isValidating, setIsValidating] = useState(false);
	const [validationResult, setValidationResult] =
		useState<ValidationResult | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const fetchValidation = async () => {
		setIsValidating(true);
		try {
			const response = await api.get(`/courses/${courseId}/validation`);
			setValidationResult(response.data);
		} catch (error) {
			console.error("Failed to fetch validation:", error);
			toast.error("Failed to load validation requirements");
		} finally {
			setIsValidating(false);
		}
	};

	useEffect(() => {
		if (isOpen) {
			fetchValidation();
		}
	}, [isOpen, courseId]);

	const handleSubmit = async () => {
		setIsSubmitting(true);
		try {
			await api.patch(`/courses/${courseId}/submit-for-review`);
			toast.success("Course submitted for review successfully");
			onSuccess?.();
			onClose();
		} catch (error: any) {
			toast.error(error.response?.data || "Failed to submit course");
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent
				className="fixed inset-0 z-[999] flex items-center justify-center p-4 border-none shadow-none bg-transparent translate-x-0 translate-y-0 top-0 left-0 w-full h-full sm:max-w-none sm:translate-x-0 sm:translate-y-0 grid-cols-1 grid-rows-1"
				showCloseButton={false}
			>
				<div className="sm:max-w-[600px] w-full max-h-[90vh] overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl rounded-2xl flex flex-col pointer-events-auto">
					<div className="relative flex flex-col h-full overflow-hidden">
						{/* Header */}
						<div className="flex items-center justify-between px-8 pt-8 pb-4 shrink-0">
							<h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
								{isValidating
									? "Đang kiểm tra điều kiện..."
									: validationResult?.isEligible
										? "Sẵn sàng gửi duyệt?"
										: "Tại sao tôi chưa thể gửi duyệt?"}
							</h2>
							<button
								onClick={onClose}
								className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
							>
								<X size={24} />
							</button>
						</div>

						{/* Body với thanh cuộn và padding bottom */}
						<div className="px-8 pb-10 overflow-y-auto">
							{isValidating ? (
								<div className="py-12 flex flex-col items-center justify-center gap-4">
									<Loader2 className="w-10 h-10 text-primary animate-spin" />
									<p className="text-slate-500 font-medium">
										Đang phân tích nội dung khóa học của
										bạn...
									</p>
								</div>
							) : validationResult?.isEligible ? (
								<div className="py-4">
									<div className="flex items-center gap-4 mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl">
										<div className="w-12 h-12 flex items-center justify-center rounded-full bg-green-500 text-white shrink-0">
											<CheckCircle2 size={28} />
										</div>
										<div>
											<h3 className="font-bold text-green-800 dark:text-green-300 text-lg">
												Tin tốt!
											</h3>
											<p className="text-green-700 dark:text-green-400">
												Khóa học của bạn đã đạt đủ các
												yêu cầu để gửi duyệt.
											</p>
										</div>
									</div>

									<p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
										Sau khi bạn gửi, đội ngũ đánh giá của
										chúng tôi sẽ kiểm tra nội dung, chất
										lượng và tiêu chuẩn của khóa học. Quá
										trình này thường mất từ 1-2 ngày làm
										việc. Trong khoảng thời gian này bạn
										không được phép chỉnh sửa khóa học, hãy
										cân nhắc kỹ. Bạn sẽ nhận được thông báo
										qua email sau khi khóa học được phê
										duyệt hoặc nếu cần thay đổi.
									</p>

									<div className="flex items-center gap-4">
										<Button
											variant="outline"
											onClick={onClose}
											className="flex-1 h-12 font-bold rounded-lg border-slate-300"
											disabled={isSubmitting}
										>
											Để sau
										</Button>
										{/* Nút màu xanh (blue) */}
										<Button
											onClick={handleSubmit}
											className="flex-1 h-12 font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
											disabled={isSubmitting}
										>
											{isSubmitting ? (
												<Loader2 className="animate-spin mr-2" />
											) : null}
											Gửi duyệt ngay
										</Button>
									</div>
								</div>
							) : (
								<div className="py-4">
									<p className="text-slate-600 dark:text-slate-400 mb-6 text-lg">
										Bạn gần như đã sẵn sàng để gửi duyệt
										khóa học. Dưới đây là một số mục bạn cần
										hoàn thiện:
									</p>

									<ul className="space-y-6 mb-8">
										{validationResult?.sections.map(
											(section, idx) => (
												<li
													key={idx}
													className="flex flex-col gap-2"
												>
													<div className="flex items-start gap-3">
														<div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-slate-800 dark:bg-slate-200 shrink-0" />
														<p className="text-slate-800 dark:text-slate-200 text-lg leading-snug">
															Tại trang{" "}
															<Link
																to={`/instructor/course/${courseId}/manage/${section.pagePath}`}
																onClick={
																	onClose
																}
																className="text-primary hover:underline font-medium decoration-primary/30 underline-offset-4"
															>
																{
																	section.sectionName
																}
															</Link>
															, bạn phải:
														</p>
													</div>
													<ul className="ml-8 space-y-3">
														{section.incompleteItems.map(
															(item, iIdx) => (
																<li
																	key={iIdx}
																	className="flex items-start gap-3"
																>
																	<div className="mt-2 w-2 h-2 rounded-full border border-slate-400 shrink-0" />
																	<p className="text-slate-600 dark:text-slate-400 text-lg">
																		{item}
																	</p>
																</li>
															),
														)}
													</ul>
												</li>
											),
										)}
									</ul>

									<p className="text-slate-600 dark:text-slate-400 mb-6 text-lg leading-relaxed">
										Khi bạn hoàn thành các bước này, bạn sẽ
										có thể gửi duyệt khóa học thành công.
									</p>

									<div className="flex flex-col gap-4">
										<p className="text-slate-500 dark:text-slate-500 text-lg">
											Vẫn gặp vấn đề?{" "}
											<a
												href="#"
												className="text-primary hover:underline decoration-primary/30 underline-offset-4"
											>
												Kiểm tra trang Hỗ trợ
											</a>
										</p>
										{/* Nút màu xanh (blue) */}
										<Button
											onClick={onClose}
											className="w-full h-14 font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-lg transition-all"
										>
											Đã hiểu
										</Button>
									</div>
								</div>
							)}
						</div>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default SubmitForReviewModal;
