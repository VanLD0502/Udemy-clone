import React, { useEffect } from "react";
import Header from "@/shared/components/layouts/Header";
import { useCartStore } from "@/stores/useCartStore";
import CartItem from "@/features/cart/components/CartItem";
import OrderSummary from "@/features/cart/components/OrderSummary";
import { ShoppingBag, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const CartPage = () => {
    const { items, isLoading, fetchCart } = useCartStore();

    useEffect(() => {
        fetchCart();
        window.scrollTo(0, 0);
    }, [fetchCart]);

    // Phân loại danh sách: Giỏ hàng (đang chọn) và Mua sau (đã bỏ chọn)
    const activeItems = items.filter(item => item.isSelected === true);
    const savedItems = items.filter(item => item.isSelected === false);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-background-dark font-display">
            <Header />
            
            <main className="max-w-7xl mx-auto px-0 py-2">
                <div className="flex flex-col lg:flex-row lg:items-start md:gap-6">
                    
                    {/* Danh sách sản phẩm */}
                    <div className="flex-1 w-full px-2">
                        {/* Section 1: Giỏ hàng */}
                        <div className="mb-4">
                            <div className="flex items-baseline gap-2 mb-1">
                                <h1 className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Giỏ hàng</h1>
                                <span className="text-[11px] font-medium text-slate-400">({activeItems.length})</span>
                            </div>
                            
                            {/* Continue Shopping trên một dòng riêng biệt bên trái */}
                            <Link 
                                to="/" 
                                className="flex items-center gap-1.5 text-[11px] font-bold text-primary hover:text-blue-700 transition-all w-fit group mb-4"
                            >
                                <ArrowLeft size={12} className="group-hover:-translate-x-0.5 transition-transform" />
                                Continue Shopping
                            </Link>
                        </div>

                        {activeItems.length > 0 ? (
                            <div className="space-y-3">
                                {activeItems.map((item) => (
                                    <CartItem key={item.id} item={item} />
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-8 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                                <ShoppingBag size={32} className="text-slate-200 mb-2" />
                                <p className="text-xs font-medium text-slate-400">Giỏ hàng đang trống</p>
                            </div>
                        )}

                        <hr className="my-6 border-slate-200 dark:border-slate-800" />

                        {/* Section 2: Mua sau */}
                        {savedItems.length > 0 && (
                            <div className="mt-6">
                                <div className="flex items-baseline gap-2 mb-4 px-1">
                                    <h2 className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Mua sau</h2>
                                    <span className="text-[11px] font-medium text-slate-400">({savedItems.length})</span>
                                </div>
                                <div className="space-y-3 opacity-80 hover:opacity-100 transition-opacity">
                                    {savedItems.map((item) => (
                                        <CartItem key={item.id} item={item} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar: Order Summary - Luôn hiển thị để giữ bố cục */}
                    <aside className="mt-6 lg:mt-0 lg:w-[420px] grow-0 sticky top-20 px-2 lg:px-0">
                        <OrderSummary />
                    </aside>
                </div>

                {/* Suggestions Section */}
                {items.length > 0 && (
                    <section className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 px-2">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">You might also like</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                             {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-2 shadow-sm">
                                    <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-lg mb-2 animate-pulse" />
                                    <div className="h-3 w-3/4 bg-slate-100 dark:bg-slate-800 rounded mb-1" />
                                    <div className="h-2 w-1/2 bg-slate-50 dark:bg-slate-800 rounded" />
                                </div>
                             ))}
                        </div>
                    </section>
                )}
            </main>

            <footer className="py-6 mt-12 text-center text-slate-400 text-[10px] font-medium border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <p>© 2024 LearnSphere Inc. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default CartPage;
