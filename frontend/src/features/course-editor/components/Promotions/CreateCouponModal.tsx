import { useState, useEffect, useCallback } from "react";
import api from "@/shared/lib/axios";
import { toast } from "sonner";
import { Loader2, Plus, X } from "lucide-react";

interface CreateCouponModalProps {
	onClose: () => void;
	courseId: string;
	currentPriceTierId: number | null;
	onSuccess: () => void;
}

const CreateCouponModal = ({ onClose, courseId, currentPriceTierId, onSuccess }: CreateCouponModalProps) => {
	const [type, setType] = useState<number>(1); // 0: FixedPrice, 1: Percentage, 2: Free
	const [discountValue, setDiscountValue] = useState(20);
	const [couponCode, setCouponCode] = useState("");
	const [limitUsers, setLimitUsers] = useState(100);
	const [hasLimit, setHasLimit] = useState(true);
	const [duration, setDuration] = useState(3); // 1, 3, 5, 7 days
	const [isLoading, setIsLoading] = useState(false);
	const [priceTiers, setPriceTiers] = useState<any[]>([]);
	const [isFetchingTiers, setIsFetchingTiers] = useState(false);

	const generateCode = useCallback(() => {
        const timestamp = Date.now().toString(36).slice(-4).toUpperCase();
        const random = Math.random().toString(36).substring(2, 5).toUpperCase();
		setCouponCode(`SALE_${timestamp}${random}`);
	}, []);

	useEffect(() => {
		generateCode();
	}, [generateCode]);

    useEffect(() => {
        const fetchTiers = async () => {
            setIsFetchingTiers(true);
            try {
                const res = await api.get("/PriceTiers/price-all");
                const tiers = res.data.pricingData["USD"] || [];
                setPriceTiers(tiers);
            } catch (error) {
                console.error("Lỗi khi tải Price Tiers:", error);
            } finally {
                setIsFetchingTiers(false);
            }
        };
        fetchTiers();
    }, []);

    const currentTier = priceTiers.find(t => t.tierId === currentPriceTierId);
    const currentPrice = currentTier?.price || 999999;
    const validFixedTiers = priceTiers.filter(t => t.tierId >= 1 && t.tierId <= 3 && t.price < currentPrice);

    const handleTypeChange = (newType: number) => {
        setType(newType);
        if (newType === 0) {
            setDiscountValue(validFixedTiers.length > 0 ? validFixedTiers[0].tierId : 0);
        } else if (newType === 1) {
            setDiscountValue(20);
        } else {
            setDiscountValue(0);
        }
    };

    const validate = () => {
        if (!couponCode.trim()) return "Vui lòng nhập mã coupon";
        if (type === 1) {
            if (discountValue <= 0 || discountValue > 100) return "Phần trăm giảm phải từ 1-100%";
        }
        if (type === 0 && discountValue === 0) return "Không có bậc giá phù hợp.";
        if (hasLimit && (limitUsers < 10 || limitUsers > 100)) return "Giới hạn từ 10-100 người.";
        if (type === 1 && discountValue >= 30 && discountValue <= 90 && !hasLimit) return "Mức giảm 30-90% bắt buộc giới hạn số lượng.";
        return null;
    };

	const handleCreate = async () => {
		const errorMsg = validate();
        if (errorMsg) {
            toast.error(errorMsg);
            return;
        }

		setIsLoading(true);
		try {
			const expiryDate = new Date();
			expiryDate.setDate(expiryDate.getDate() + duration);

			let finalDiscountValue = discountValue;
            if (type === 0) {
                const selectedTier = priceTiers.find(t => t.tierId === discountValue);
                finalDiscountValue = selectedTier?.price || 0;
            }

			const formData = new FormData();
			formData.append("Code", couponCode);
			formData.append("DiscountValue", finalDiscountValue.toString());
			formData.append("UsageLimit", hasLimit ? limitUsers.toString() : "0");
			formData.append("StartDate", new Date().toISOString());
			formData.append("ExpiryDate", expiryDate.toISOString());
			formData.append("Type", type.toString());

			await api.post(`/coupon?courseId=${courseId}`, formData);
			toast.success("Tạo mã giảm giá thành công!");
			onSuccess();
			onClose();
		} catch (error: any) {
			toast.error(error.response?.data || "Lỗi tạo coupon");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
			<div className="bg-white dark:bg-[#1a222d] w-full max-w-lg rounded-xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200">
				{/* Header */}
				<div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
					<h2 className="text-lg font-bold text-slate-800 dark:text-white">
						Create New Coupon
					</h2>
					<button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
						<X size={20} />
					</button>
				</div>

				<div className="p-6 space-y-6">
					{/* Type Select - Simple list */}
					<div className="flex flex-col gap-2">
						<label className="text-sm font-medium text-slate-700 dark:text-slate-300">
							Coupon Type
						</label>
						<div className="grid grid-cols-3 gap-2">
							{[
								{ id: 2, label: "Free" },
								{ id: 1, label: "Percentage" },
								{ id: 0, label: "Fixed Price" }
							].map(t => (
								<button
									key={t.id}
									onClick={() => handleTypeChange(t.id)}
									className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all ${
										type === t.id 
										? "bg-primary/5 border-primary text-primary" 
										: "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300"
									}`}
								>
									{t.label}
								</button>
							))}
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="flex flex-col gap-2">
							<label className="text-sm font-medium text-slate-700 dark:text-slate-300">
								Coupon Code
							</label>
							<input
								type="text"
								value={couponCode}
								onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
								className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2.5 px-4 font-bold text-slate-900 dark:text-white outline-none focus:ring-1 focus:ring-primary"
							/>
						</div>
						<div className="flex flex-col gap-2">
							<label className="text-sm font-medium text-slate-700 dark:text-slate-300">
								{type === 0 ? "Price Tier" : type === 1 ? "Discount (%)" : "Discount"}
							</label>
                            {type === 0 ? (
                                <select
                                    value={discountValue}
                                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2.5 px-4 font-bold text-primary outline-none focus:ring-1 focus:ring-primary"
                                >
                                    {validFixedTiers.length > 0 ? (
                                        validFixedTiers.map(tier => (
                                            <option key={tier.tierId} value={tier.tierId}>Tier {tier.tierId} (${tier.price})</option>
                                        ))
                                    ) : (
                                        <option value={0}>N/A</option>
                                    )}
                                </select>
                            ) : (
                                <input
                                    type="number"
                                    disabled={type === 2}
                                    value={discountValue}
                                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2.5 px-4 font-bold text-primary outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                                />
                            )}
						</div>
					</div>

					{/* Duration Select */}
                    <div className="flex flex-col gap-2">
						<label className="text-sm font-medium text-slate-700 dark:text-slate-300">
							Duration (Days)
						</label>
						<div className="grid grid-cols-4 gap-2">
							{[1, 3, 5, 7].map(d => (
								<button
									key={d}
									onClick={() => setDuration(d)}
									className={`py-2 text-xs font-bold rounded-lg border transition-all ${
										duration === d 
										? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100" 
										: "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300"
									}`}
								>
									{d} days
								</button>
							))}
						</div>
					</div>

					{/* Usage Limit */}
					<div className="flex flex-col gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800">
						<div className="flex items-center justify-between">
							<div className="flex flex-col">
								<span className="text-sm font-bold text-slate-800 dark:text-slate-200">Usage Limit</span>
								<span className="text-xs text-slate-500">Giới hạn số người áp dụng (10-100)</span>
							</div>
							<input
                                type="checkbox"
                                checked={hasLimit}
                                onChange={(e) => setHasLimit(e.target.checked)}
                                className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary"
                            />
						</div>
						{hasLimit && (
							<input
								type="range"
								min="10"
								max="100"
								step="5"
								value={limitUsers}
								onChange={(e) => setLimitUsers(Number(e.target.value))}
								className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary"
							/>
						)}
                        {hasLimit && (
                            <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                <span>10 users</span>
                                <span className="text-primary">{limitUsers} users</span>
                                <span>100 users</span>
                            </div>
                        )}
					</div>
				</div>

				<div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
					<button onClick={onClose} className="px-4 py-2 font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 text-sm">
						Cancel
					</button>
					<button
						onClick={handleCreate}
						disabled={isLoading || isFetchingTiers}
						className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-all flex items-center gap-2 text-sm disabled:opacity-50"
					>
						{isLoading ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
						Create Coupon
					</button>
				</div>
			</div>
		</div>
	);
};

export default CreateCouponModal;
