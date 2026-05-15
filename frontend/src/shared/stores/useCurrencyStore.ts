import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CurrencyState {
	displayCurrency: "USD" | "LOCAL";
	localCurrencyCode: string; // e.g., "VND", "JPY"
	marketRate: number; // USD to Local rate
	toggleCurrency: () => void;
	setLocalCurrency: (code: string, rate: number) => void;
	fetchMarketRates: () => Promise<void>;
}

export const useCurrencyStore = create<CurrencyState>()(
	persist(
		(set, get) => ({
			displayCurrency: "USD",
			localCurrencyCode: "VND",
			marketRate: 25450, // Default fallback
			toggleCurrency: () =>
				set((state) => ({
					displayCurrency: state.displayCurrency === "USD" ? "LOCAL" : "USD",
				})),
			setLocalCurrency: (code, rate) =>
				set({ localCurrencyCode: code, marketRate: rate }),
			fetchMarketRates: async () => {
				try {
					const response = await fetch(`${import.meta.env.VITE_API_URL}/api/ExchangeRate/latest`);
					if (response.ok) {
						const rates = await response.json();
						const localCode = get().localCurrencyCode;
						if (rates[localCode]) {
							set({ marketRate: rates[localCode] });
						}
					}
				} catch (error) {
					console.error("Failed to fetch exchange rates:", error);
				}
			}
		}),
		{
			name: "currency-storage",
		}
	)
);

/**
 * Hook to format money based on global currency state
 */
export const useFormatMoney = () => {
	const { displayCurrency, localCurrencyCode, marketRate } = useCurrencyStore();

	return (amountInUsd: number) => {
		if (displayCurrency === "USD") {
			return new Intl.NumberFormat("en-US", {
				style: "currency",
				currency: "USD",
			}).format(amountInUsd);
		} else {
			const localAmount = amountInUsd * marketRate;
			return new Intl.NumberFormat(
				localCurrencyCode === "VND" ? "vi-VN" : "en-US",
				{
					style: "currency",
					currency: localCurrencyCode,
					maximumFractionDigits: localCurrencyCode === "VND" ? 0 : 2,
				}
			).format(localAmount);
		}
	};
};
