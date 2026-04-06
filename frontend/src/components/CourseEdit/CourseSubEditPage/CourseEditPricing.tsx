import { useState, useMemo, useEffect } from "react";
import CreateCouponModal from "../Promotions/CreateCouponModal";
import CouponList from "../Promotions/CouponList";
import CourseHeader from "../Utils/CourseHeader";
import api from "@/lib/axios";
import { toast } from "sonner";
import { useNavigate, useParams } from "react-router-dom";

interface TierDetailDto {
	tierId: number;
	price: number;
}

interface CurrencySelectDto {
	code: string;
	symbol: string;
}

interface PricingContainerDto {
	currencies: CurrencySelectDto[];
	pricingData: Record<string, TierDetailDto[]>;
}

const CourseEditPricing = () => {
	const { courseId = "" } = useParams();
	const navigate = useNavigate();

	const [pricingContainer, setPricingContainer] =
		useState<PricingContainerDto | null>(null);
	const [loading, setLoading] = useState(true);
	const [isSaving, setIsSaving] = useState(false);

	// --- STATE UI ---
	const [currencyKey, setCurrencyKey] = useState<string>("USD");
	const [selectedTierId, setSelectedTierId] = useState<string>("");

	// 1. Thêm state để lưu giá trị gốc từ server
	const [initialTierId, setInitialTierId] = useState<string>("");

	// 2. Xác định trạng thái "Dirty" (đã bị thay đổi)
	// Nút Save sẽ chỉ sáng khi selectedTierId khác với initialTierId
	const isDirty = useMemo(() => {
		return selectedTierId !== initialTierId;
	}, [selectedTierId, initialTierId]);

	useEffect(() => {
		const fetchPricing = async () => {
			try {
				const [resPricing, resCourse] = await Promise.all([
					api.get<PricingContainerDto>("/priceTiers/price-all"),
					api.get<any>(`/courses/${courseId}?fields=priceTierId`),
				]);

				setPricingContainer(resPricing.data);

				if (resCourse.data?.priceTierId) {
					const tierIdStr = resCourse.data.priceTierId.toString();
					setSelectedTierId(tierIdStr);
					// 3. Gán giá trị gốc khi load lần đầu
					setInitialTierId(tierIdStr);
				}

				if (resPricing.data.currencies.length > 0) {
					setCurrencyKey(resPricing.data.currencies[0].code);
				}
			} catch (error) {
				if ((error as any).response?.status === 403) {
					navigate("/forbidden");
				}
			} finally {
				setLoading(false);
			}
		};
		fetchPricing();
	}, [courseId]);

	const handleSave = async () => {
		try {
			setIsSaving(true);
			await api.patch(`/courses/${courseId}/pricing`, {
				priceTierId: selectedTierId,
			});

			// 4. Quan trọng: Sau khi lưu thành công, cập nhật lại initialTierId
			// để nút Save mờ đi vì dữ liệu hiện tại đã khớp với server
			setInitialTierId(selectedTierId);

			toast.success("Pricing updated successfully");
		} catch (error) {
			console.error(error);
			toast.error("Failed to update pricing");
		} finally {
			setIsSaving(false);
		}
	};

	// --- RENDER ---
	const convertedTiers = useMemo(() => {
		if (!pricingContainer || !pricingContainer.pricingData[currencyKey])
			return [];

		return pricingContainer.pricingData[currencyKey].map((tier, index) => ({
			id: tier.tierId.toString(),
			label: `Tier ${index}`,
			price: tier.price,
			formatted: new Intl.NumberFormat(
				currencyKey === "VND" ? "vi-VN" : "en-US",
				{ style: "currency", currency: currencyKey },
			).format(tier.price),
		}));
	}, [currencyKey, pricingContainer]);

	if (loading) return null;

	return (
		<main className="flex-1 min-h-screen bg-[#fcfcfd] dark:bg-[#020617] pb-20 custom-scrollbar">
			<div className="flex flex-col max-w-5xl mx-auto pt-12">
				<CourseHeader
					title="Pricing & Promotions"
					description="Thiết lập giá và các chương trình ưu đãi."
				/>

				<div className="bg-white dark:bg-[#1a222d] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-8 flex flex-col gap-8 transition-all">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						{/* Currency Select */}
						<div className="flex flex-col gap-2">
							<label className="text-sm font-medium text-slate-700 dark:text-slate-300">
								Currency
							</label>
							<select
								value={currencyKey}
								onChange={(e) => setCurrencyKey(e.target.value)}
								className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-3 px-4 outline-none focus:ring-1 focus:ring-primary"
							>
								{pricingContainer?.currencies.map((c) => (
									<option key={c.code} value={c.code}>
										{c.code}
									</option>
								))}
							</select>
						</div>

						{/* Tier Select & Save Button */}
						<div className="flex flex-col gap-4">
							<div className="flex flex-col gap-2">
								<label className="text-sm font-medium text-slate-700 dark:text-slate-300">
									Base Price (Tier)
								</label>
								<select
									value={selectedTierId}
									onChange={(e) =>
										setSelectedTierId(e.target.value)
									}
									className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-3 px-4 font-bold text-primary focus:ring-2 focus:ring-indigo-500/20"
								>
									{convertedTiers.map((tier) => (
										<option key={tier.id} value={tier.id}>
											{tier.label} ({tier.formatted})
										</option>
									))}
								</select>
							</div>

							<div className="flex justify-end mt-4">
								<button
									type="button"
									onClick={handleSave}
									// 5. Vô hiệu hóa nút nếu không có thay đổi hoặc đang lưu
									disabled={!isDirty || isSaving}
									className={`px-8 py-2.5 rounded-lg font-bold text-sm transition-all flex items-center gap-2 
                                        ${
											!isDirty || isSaving
												? "bg-slate-200 text-slate-500 cursor-not-allowed opacity-60"
												: "bg-primary text-white shadow-md shadow-primary/20 hover:bg-blue-600 active:scale-95"
										}`}
								>
									{isSaving ? "Saving..." : "Save"}
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</main>
	);
};

export default CourseEditPricing;
