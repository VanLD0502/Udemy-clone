import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { instructorService } from "../service";
import { 
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter 
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { 
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/shared/components/ui/select";
import { toast } from "sonner";
import { AlertCircle, Landmark, CheckCircle2, Loader2 } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";

interface PayoutRequestModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

import { useFormatMoney } from "@/shared/stores/useCurrencyStore";

export function PayoutRequestModal({ open, onOpenChange }: PayoutRequestModalProps) {
    const formatMoney = useFormatMoney();
    const queryClient = useQueryClient();
    const [amount, setAmount] = useState<string>("");
    const [paymentMethodId, setPaymentMethodId] = useState<string>("");

    const { data: eligibility, isLoading: isEligibilityLoading } = useQuery({
        queryKey: ["payout-eligibility"],
        queryFn: () => instructorService.getPayoutEligibility(),
        enabled: open
    });

    const { data: paymentMethods, isLoading: isMethodsLoading } = useQuery({
        queryKey: ["instructor-payment-methods"],
        queryFn: () => instructorService.getPaymentMethods(),
        enabled: open
    });

    const mutation = useMutation({
        mutationFn: () => instructorService.requestPayout(Number(amount), paymentMethodId),
        onSuccess: () => {
            toast.success("Payout request submitted successfully!");
            queryClient.invalidateQueries({ queryKey: ["instructor-payout-history"] });
            queryClient.invalidateQueries({ queryKey: ["instructor-revenue-overview"] });
            onOpenChange(false);
            setAmount("");
        },
        onError: (error: any) => {
            toast.error(error.response?.data || "Failed to submit payout request");
        }
    });

    const handleRequest = () => {
        if (!amount || Number(amount) <= 0) {
            toast.error("Please enter a valid amount");
            return;
        }
        if (!paymentMethodId) {
            toast.error("Please select a payment method");
            return;
        }
        mutation.mutate();
    };

    const isEligible = eligibility?.isEligible;
    const availableBalance = eligibility?.availableBalance || 0;
    const minAmount = eligibility?.minPayoutAmount || 50;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px] rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
                <div className="bg-primary p-8 text-white">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black font-lexend">Withdraw Funds</DialogTitle>
                        <DialogDescription className="text-blue-100/80">
                            Transfer your earnings to your bank account or wallet.
                        </DialogDescription>
                    </DialogHeader>
                </div>

                <div className="p-8 space-y-6 bg-white dark:bg-slate-900">
                    {isEligibilityLoading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="animate-spin text-primary size-8" />
                        </div>
                    ) : !isEligible ? (
                        <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-2xl border border-amber-100 dark:border-amber-800 flex items-center gap-4">
                            <AlertCircle className="text-amber-600 shrink-0" />
                            <div>
                                <p className="text-sm font-bold text-amber-900 dark:text-amber-400">Not Eligible for Payout</p>
                                <p className="text-xs text-amber-700 dark:text-amber-500 mt-1">{eligibility?.reason}</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-4">
                                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                    <div>
                                        <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Available Balance</p>
                                        <p className="text-2xl font-black text-slate-900 dark:text-white font-lexend">
                                            {formatMoney(availableBalance)}
                                        </p>
                                    </div>
                                    <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 rounded-lg">
                                        Verified
                                    </Badge>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="amount" className="text-sm font-bold text-slate-700 dark:text-slate-300">Amount to Withdraw</Label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">$</span>
                                        <Input 
                                            id="amount"
                                            type="number"
                                            placeholder="0.00"
                                            className="pl-8 h-12 rounded-xl border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 focus:ring-primary"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                        />
                                    </div>
                                    <p className="text-[10px] text-slate-400">Minimum withdrawal amount: {formatMoney(minAmount)}</p>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-slate-700 dark:text-slate-300">Payment Method</Label>
                                    <Select value={paymentMethodId} onValueChange={setPaymentMethodId}>
                                        <SelectTrigger className="h-12 rounded-xl border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                                            <SelectValue placeholder="Select destination" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-slate-100 dark:border-slate-800">
                                            {paymentMethods?.map(method => (
                                                <SelectItem key={method.id} value={method.id} className="rounded-lg">
                                                    <div className="flex items-center gap-2">
                                                        <Landmark className="size-4 text-slate-400" />
                                                        <span>{method.provider}: {method.providerValue}</span>
                                                    </div>
                                                </SelectItem>
                                            ))}
                                            {(!paymentMethods || paymentMethods.length === 0) && (
                                                <div className="p-4 text-center text-xs text-slate-400">
                                                    No payment methods found. 
                                                    <Button variant="link" size="sm" className="h-auto p-0 ml-1 text-primary">Add one</Button>
                                                </div>
                                            )}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <DialogFooter className="p-8 pt-0 bg-white dark:bg-slate-900">
                    <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl font-bold">Cancel</Button>
                    <Button 
                        onClick={handleRequest} 
                        disabled={!isEligible || mutation.isPending || !amount || !paymentMethodId}
                        className="rounded-xl bg-primary hover:bg-primary/90 px-8 font-bold shadow-lg shadow-primary/20"
                    >
                        {mutation.isPending ? <Loader2 className="animate-spin size-4 mr-2" /> : <CheckCircle2 className="size-4 mr-2" />}
                        Confirm Withdrawal
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
