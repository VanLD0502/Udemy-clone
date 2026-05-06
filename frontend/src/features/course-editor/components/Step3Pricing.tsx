import React from 'react';

const Step3Pricing: React.FC<{ onNext: () => void; onBack: () => void; onExit: () => void }> = ({ onNext, onBack, onExit }) => {
    return (
         <div className="min-h-screen bg-background-light dark:bg-background-dark font-display text-slate-800 dark:text-slate-200">
             <header className="sticky top-0 z-50 bg-white dark:bg-slate-900 border-b border-primary/10 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-4">
                <span className="material-icons-outlined text-primary text-3xl">school</span>
                <h1 className="text-xl font-bold tracking-tight">EduFlow Studio <span className="text-slate-400 font-normal">| Instructor</span></h1>
                </div>
                <div className="flex items-center gap-3">
                <button onClick={onExit} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary transition-colors">Save Draft</button>
                <button onClick={onNext} className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:shadow-lg hover:shadow-primary/30 transition-all flex items-center gap-2">
                                    Next Step <span className="material-icons-outlined text-sm">arrow_forward</span>
                </button>
                </div>
                </div>
            </header>
            <main className="max-w-5xl mx-auto px-4 py-8">
                 {/* Progress Stepper */}
                <div className="mb-10">
                    <div className="flex items-center justify-between max-w-3xl mx-auto relative">
                        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 dark:bg-slate-700 -translate-y-1/2"></div>
                        <div className="absolute top-1/2 left-0 w-3/4 h-0.5 bg-primary -translate-y-1/2"></div>
                        <div className="relative flex flex-col items-center cursor-pointer" onClick={() => onBack()}>
                            <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shadow-md">
                                <span className="material-icons-outlined text-lg">check</span>
                            </div>
                            <span className="absolute -bottom-8 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">Basic Info</span>
                        </div>
                        <div className="relative flex flex-col items-center cursor-pointer" onClick={onBack}>
                            <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shadow-md">
                                <span className="material-icons-outlined text-lg">check</span>
                            </div>
                            <span className="absolute -bottom-8 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">Curriculum</span>
                        </div>
                        <div className="relative flex flex-col items-center">
                            <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold ring-4 ring-primary/20 shadow-md">3</div>
                            <span className="absolute -bottom-8 text-xs font-semibold text-primary uppercase tracking-wider whitespace-nowrap">Pricing</span>
                        </div>
                        <div className="relative flex flex-col items-center">
                             <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-slate-400">4</div>
                            <span className="absolute -bottom-8 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">Publish</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-16">
                    {/* Left Col */}
                    <div className="lg:col-span-2 space-y-6">
                        <h2 className="text-2xl font-bold">Pricing and Promotion</h2>
                         <p className="text-slate-500 dark:text-slate-400 -mt-4 mb-4">Set your course value and create marketing incentives.</p>

                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                            <div className="flex items-center gap-3 mb-6">
                                <span className="material-icons text-primary">payments</span>
                                <h3 className="font-bold text-lg">Set your course price</h3>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <label className="flex items-center gap-3 p-4 border-2 border-primary/20 bg-primary/5 rounded-xl cursor-pointer">
                                    <input type="radio" name="price_type" defaultChecked className="text-primary focus:ring-primary" />
                                    <div>
                                        <p className="font-bold">Paid Course</p>
                                        <p className="text-xs text-slate-500">Earn revenue from enrollments</p>
                                    </div>
                                </label>
                                <label className="flex items-center gap-3 p-4 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                                    <input type="radio" name="price_type" className="text-primary focus:ring-primary" />
                                    <div>
                                        <p className="font-bold">Free Course</p>
                                        <p className="text-xs text-slate-500">Drive traffic & brand awareness</p>
                                    </div>
                                </label>
                            </div>

                            <div className="grid grid-cols-2 gap-6 mb-8">
                                <div>
                                    <label className="block text-sm font-bold mb-2">Currency</label>
                                    <select className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-primary focus:border-primary">
                                        <option>USD - US Dollar ($)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-2">Standard Price</label>
                                     <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                                        <input type="number" defaultValue="49.99" className="w-full pl-8 rounded-lg border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-primary focus:border-primary" />
                                    </div>
                                </div>
                            </div>

                             <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl flex gap-3 text-sm text-blue-700 dark:text-blue-300">
                                <span className="material-icons text-sm mt-0.5">info</span>
                                <p><strong>Pro-tip:</strong> Courses priced between $49 and $99 tend to perform best for professional skills development.</p>
                            </div>

                            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <p className="font-bold">Discounted Price (Sale)</p>
                                        <p className="text-xs text-slate-500">Limited time offer to boost initial enrollments</p>
                                    </div>
                                     <div className="relative inline-flex h-6 w-11 items-center rounded-full bg-primary">
                                        <span className="translate-x-6 inline-block h-4 w-4 transform rounded-full bg-white transition"></span>
                                    </div>
                                </div>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                                    <input type="number" defaultValue="19.99" className="w-full pl-8 rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-primary focus:border-primary" />
                                </div>
                            </div>
                        </div>

                         <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                             <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-2">
                                    <span className="material-icons text-primary text-lg">local_offer</span>
                                    <h3 className="font-bold text-lg">Active Coupons</h3>
                                </div>
                                <span className="text-xs font-bold text-slate-400 uppercase">2 Created</span>
                             </div>
                             
                             <table className="w-full text-left text-sm">
                                <thead className="text-xs text-slate-500 uppercase font-bold border-b border-slate-100 dark:border-slate-800">
                                    <tr>
                                        <th className="pb-3">Code</th>
                                        <th className="pb-3">Discount</th>
                                        <th className="pb-3">Expiry</th>
                                        <th className="pb-3">Redeemed</th>
                                        <th className="pb-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    <tr>
                                        <td className="py-4 font-bold text-primary">LAUNCH2024</td>
                                        <td className="py-4 font-bold">50% OFF</td>
                                        <td className="py-4 text-slate-500">Dec 31, 2024</td>
                                        <td className="py-4 text-slate-500">12/100</td>
                                        <td className="py-4"><span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-xs font-bold">ACTIVE</span></td>
                                    </tr>
                                    <tr>
                                        <td className="py-4 font-bold text-primary">EARLYBIRD</td>
                                        <td className="py-4 font-bold">30% OFF</td>
                                        <td className="py-4 text-slate-500">Nov 15, 2024</td>
                                        <td className="py-4 text-slate-500">0/50</td>
                                        <td className="py-4"><span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-xs font-bold">PENDING</span></td>
                                    </tr>
                                </tbody>
                             </table>
                        </div>
                    </div>

                    {/* Right Col */}
                    <div className="space-y-6">
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                             <div className="flex items-center gap-2 mb-6">
                                <span className="material-icons text-primary">add_circle_outline</span>
                                <h3 className="font-bold text-lg">Create Coupon</h3>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Coupon Code</label>
                                    <input type="text" placeholder="E.G. SUMMER50" className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-primary focus:border-primary uppercase placeholder:normal-case" />
                                </div>
                                <div>
                                    <div className="flex justify-between mb-1">
                                        <label className="block text-xs font-bold text-slate-500 uppercase">Discount Percentage</label>
                                        <span className="text-xs font-bold text-primary">25%</span>
                                    </div>
                                    <input type="range" min="5" max="90" defaultValue="25" className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary" />
                                    <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                                        <span>5%</span>
                                        <span>90%</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Expiry Date</label>
                                    <div className="relative">
                                         <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">calendar_today</span>
                                        <input type="text" placeholder="mm/dd/yyyy" className="w-full pl-9 rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-primary focus:border-primary" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Usage Limit</label>
                                    <input type="text" placeholder="No limit" className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-primary focus:border-primary" />
                                    <p className="text-[10px] text-slate-400 mt-1">Leave empty for unlimited uses</p>
                                </div>
                                <button className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:shadow-lg hover:shadow-primary/30 transition-all flex items-center justify-center gap-2">
                                    <span className="material-icons text-sm">add</span> Generate Coupon
                                </button>
                            </div>
                        </div>

                        <div className="bg-primary text-white rounded-xl p-6 shadow-lg relative overflow-hidden">
                             <div className="relative z-10">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="material-icons">trending_up</span>
                                    <h3 className="font-bold">Boost Sales</h3>
                                </div>
                                <p className="text-sm text-white/90 mb-4 leading-relaxed">Instructors who offer at least one active coupon during launch week see 3x higher enrollment rates.</p>
                                <button className="text-xs font-bold underline decoration-2 underline-offset-4 hover:text-white/80">LEARN MARKETING STRATEGIES</button>
                             </div>
                             <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/20 rounded-full blur-2xl"></div>
                        </div>
                    </div>
                </div>
            </main>
         </div>
    )
}


export default Step3Pricing;
