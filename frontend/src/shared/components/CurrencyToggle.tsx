import { useCurrencyStore } from "@/shared/stores/useCurrencyStore";
import { useAuthStore } from "@/features/auth/store";
import { useEffect } from "react";
import { Button } from "@/shared/components/ui/button";
import { Globe, DollarSign } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const CurrencyToggle = () => {
	const { user } = useAuthStore();
	const { displayCurrency, toggleCurrency, setLocalCurrency, localCurrencyCode } =
		useCurrencyStore();

	// Sync with user's preferred currency from profile
	useEffect(() => {
		if (user?.currencyCode) {
			// In a real app, you'd fetch the latest market rate here
			// For now, we use the code from identity service
			// The market rate will be fetched when the app loads or via a specific API
			setLocalCurrency(user.currencyCode, user.currencyCode === "VND" ? 25450 : 1);
		}
	}, [user, setLocalCurrency]);

	return (
		<Button
			variant="outline"
			size="sm"
			onClick={toggleCurrency}
			className="relative overflow-hidden group border-primary/20 hover:border-primary/50 bg-background/50 backdrop-blur-sm px-3 h-9 transition-all duration-300"
		>
			<div className="flex items-center gap-2 relative z-10">
				<AnimatePresence mode="wait">
					{displayCurrency === "USD" ? (
						<motion.div
							key="usd"
							initial={{ y: 20, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							exit={{ y: -20, opacity: 0 }}
							className="flex items-center gap-1.5"
						>
							<DollarSign className="w-4 h-4 text-emerald-500" />
							<span className="text-xs font-bold tracking-wider">USD</span>
						</motion.div>
					) : (
						<motion.div
							key="local"
							initial={{ y: 20, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							exit={{ y: -20, opacity: 0 }}
							className="flex items-center gap-1.5"
						>
							<Globe className="w-4 h-4 text-blue-500" />
							<span className="text-xs font-bold tracking-wider">
								{localCurrencyCode}
							</span>
						</motion.div>
					)}
				</AnimatePresence>
			</div>

			{/* Background slide effect */}
			<motion.div
				className="absolute inset-0 bg-primary/5"
				initial={false}
				animate={{
					x: displayCurrency === "USD" ? "-100%" : "0%",
				}}
				transition={{ type: "spring", stiffness: 300, damping: 30 }}
			/>
		</Button>
	);
};
