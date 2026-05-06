import React from 'react';

const Step4Publish: React.FC<{ onBack: () => void; onExit: () => void }> = ({ onBack, onExit }) => {
    return (
        <div className="min-h-screen bg-background-light dark:bg-background-dark font-display text-slate-800 dark:text-slate-100">
            {/* Navigation Header */}
            <nav className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-brand-green rounded-lg flex items-center justify-center">
                <span className="material-icons text-white text-sm">school</span>
                </div>
                <span className="font-bold text-lg tracking-tight">EduFlow Studio</span>
                </div>
                <div className="flex items-center gap-4 text-sm font-medium">
                <button onClick={onExit} className="text-slate-500 hover:text-brand-green transition-colors">Drafts</button>
                <div className="w-px h-4 bg-slate-200 dark:bg-slate-700"></div>
                <button onClick={onExit} className="text-slate-500 hover:text-brand-green transition-colors">Exit Creator</button>
                </div>
                </div>
            </nav>
            {/* Progress Stepper */}
            <div className="max-w-4xl mx-auto mt-8 px-4">
                <div className="flex items-center justify-between relative">
                <div className="absolute top-1/2 left-0 w-full h-1 bg-brand-green/20 -translate-y-1/2 -z-10"></div>
                <div className="absolute top-1/2 left-0 w-full h-1 bg-brand-green -translate-y-1/2 -z-10 transition-all duration-500" style={{width: '100%'}}></div>
                {/* Step 1 */}
                <div className="flex flex-col items-center cursor-pointer" onClick={onBack}>
                <div className="w-10 h-10 rounded-full bg-brand-green flex items-center justify-center text-white ring-4 ring-background-light dark:ring-background-dark">
                <span className="material-icons text-sm">check</span>
                </div>
                <span className="text-xs mt-2 font-medium text-slate-500">Details</span>
                </div>
                {/* Step 2 */}
                <div className="flex flex-col items-center cursor-pointer" onClick={onBack}>
                <div className="w-10 h-10 rounded-full bg-brand-green flex items-center justify-center text-white ring-4 ring-background-light dark:ring-background-dark">
                <span className="material-icons text-sm">check</span>
                </div>
                <span className="text-xs mt-2 font-medium text-slate-500">Curriculum</span>
                </div>
                {/* Step 3 */}
                <div className="flex flex-col items-center cursor-pointer" onClick={onBack}>
                <div className="w-10 h-10 rounded-full bg-brand-green flex items-center justify-center text-white ring-4 ring-background-light dark:ring-background-dark">
                <span className="material-icons text-sm">check</span>
                </div>
                <span className="text-xs mt-2 font-medium text-slate-500">Pricing</span>
                </div>
                {/* Step 4 */}
                <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-brand-green flex items-center justify-center text-white ring-4 ring-background-light dark:ring-background-dark">
                <span className="material-icons text-sm">publish</span>
                </div>
                <span className="text-xs mt-2 font-bold text-brand-green">Publish</span>
                </div>
                </div>
            </div>
            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Settings */}
                <div className="lg:col-span-8 space-y-8">
                <section>
                <h1 className="text-3xl font-bold mb-2">Finish & Launch 🚀</h1>
                <p className="text-slate-500 dark:text-slate-400">You're almost there! Review your settings and make your course available to the world.</p>
                </section>
                {/* Visibility Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-brand-green/10 rounded-lg">
                <span className="material-icons text-brand-green">visibility</span>
                </div>
                <h2 className="text-xl font-bold">Course Visibility</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="relative flex cursor-pointer rounded-xl border border-brand-green/20 p-4 shadow-sm focus:outline-none bg-brand-green/5">
                <input defaultChecked className="sr-only" name="visibility" type="radio" value="public"/>
                <span className="flex flex-1">
                <span className="flex flex-col">
                <span className="block text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Public</span>
                <span className="mt-1 flex items-center text-xs text-slate-500">Available to everyone on the marketplace.</span>
                </span>
                </span>
                <span className="material-icons text-brand-green">check_circle</span>
                </label>
                <label className="relative flex cursor-pointer rounded-xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm focus:outline-none hover:border-brand-green/50 transition-colors">
                <input className="sr-only" name="visibility" type="radio" value="private"/>
                <span className="flex flex-1">
                <span className="flex flex-col">
                <span className="block text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Private</span>
                <span className="mt-1 flex items-center text-xs text-slate-500">Only accessible via a direct invitation link.</span>
                </span>
                </span>
                <span className="material-icons text-slate-300">radio_button_unchecked</span>
                </label>
                </div>
                </div>
                {/* Enrollment Options Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-brand-green/10 rounded-lg">
                <span className="material-icons text-brand-green">event</span>
                </div>
                <h2 className="text-xl font-bold">Enrollment Options</h2>
                </div>
                <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <div>
                <h3 className="font-semibold">Open Enrollment</h3>
                <p className="text-xs text-slate-500">Allow students to join at any time.</p>
                </div>
                <div className="relative inline-flex h-6 w-11 items-center rounded-full bg-brand-green">
                <span className="translate-x-6 inline-block h-4 w-4 transform rounded-full bg-white transition"></span>
                </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Start Date (Optional)</label>
                <div className="relative">
                <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">calendar_today</span>
                <input className="w-full pl-10 pr-4 py-2 bg-background-light dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-brand-green text-sm" placeholder="Immediately" type="text"/>
                </div>
                </div>
                <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Expiration Days</label>
                <div className="relative">
                <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">timer</span>
                <input className="w-full pl-10 pr-4 py-2 bg-background-light dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-brand-green text-sm" placeholder="Lifetime access" type="number"/>
                </div>
                </div>
                </div>
                </div>
                </div>
                </div>
                {/* Right Column: Sidebar Checklist & Actions */}
                <div className="lg:col-span-4 space-y-6">
                {/* Checklist */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-brand-green/5 p-4 border-b border-brand-green/10">
                <h3 className="font-bold flex items-center gap-2">
                <span className="material-icons text-brand-green text-lg">fact_check</span>
                                            Ready to Launch?
                                        </h3>
                </div>
                <div className="p-6 space-y-4">
                <div className="flex items-start gap-3">
                <span className="material-icons text-brand-green">check_circle</span>
                <div className="text-sm">
                <p className="font-medium">Course Description</p>
                <p className="text-xs text-slate-400">High quality copy written</p>
                </div>
                </div>
                <div className="flex items-start gap-3">
                <span className="material-icons text-brand-green">check_circle</span>
                <div className="text-sm">
                <p className="font-medium">Video Lessons</p>
                <p className="text-xs text-slate-400">12/12 videos uploaded</p>
                </div>
                </div>
                <div className="flex items-start gap-3">
                <span className="material-icons text-brand-green">check_circle</span>
                <div className="text-sm">
                <p className="font-medium">Pricing & Tiers</p>
                <p className="text-xs text-slate-400">Basic & Pro plans set</p>
                </div>
                </div>
                <div className="flex items-start gap-3 opacity-60">
                <span className="material-icons text-amber-500">warning</span>
                <div className="text-sm">
                <p className="font-medium">Course Thumbnail</p>
                <p className="text-xs text-slate-400">Custom cover is recommended</p>
                </div>
                </div>
                </div>
                </div>
                {/* Summary Card */}
                <div className="bg-slate-900 text-white rounded-xl p-6 shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                <h4 className="text-xs font-bold uppercase tracking-widest text-brand-green mb-4">Course Preview</h4>
                <div className="aspect-video rounded-lg overflow-hidden mb-4 relative group">
                <img className="w-full h-full object-cover" data-alt="Modern workspace with laptop and notebook" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB0YpfW1XZ581Xoh1Lcqqqft_9jCz8yH_X8j-9yo60O18DkUyFJATiAMl_vtA3MnQQ2o3unbdNEO2-pfA8hmTzhtHLCB8MKGxDTJ90P1SyVgux0r7TPkvF4UDYa68j05Ayd4DKP_5r3P0d0XRecwijs63xLbeSXc3u3h3CcEmFcN8jhM7CR3mw98wfZ6CobDQ4y54Ap_kpBajkG-5vbDZrlLQLitwuNoh-7Pmt1y5PnwZLfu0nkhzAw7fI_GZW2DmmpidEpl_d3-qVd"/>
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="bg-white text-slate-900 px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2">
                <span className="material-icons text-sm">play_arrow</span>
                                                    Watch Intro
                                                </button>
                </div>
                </div>
                <h3 className="font-bold text-lg leading-tight mb-2">Mastering Modern UI/UX with Web3 Frameworks</h3>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="bg-brand-green/20 text-brand-green px-2 py-0.5 rounded">Expert Level</span>
                <span>• 14.5 Hours Content</span>
                </div>
                </div>
                {/* Decorative background element */}
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-brand-green/10 rounded-full blur-3xl"></div>
                </div>
                {/* Final Actions */}
                <div className="space-y-3">
                <button onClick={onExit} className="w-full py-4 bg-brand-green text-slate-900 font-bold rounded-xl flex items-center justify-center gap-2 hover:brightness-105 transition-all shadow-lg shadow-brand-green/20">
                <span className="material-icons">rocket_launch</span>
                                        Publish Course Now
                                    </button>
                <button className="w-full py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors">
                <span className="material-icons text-lg">visibility</span>
                                        Preview as Student
                                    </button>
                <p className="text-center text-[10px] text-slate-400 px-4">
                                        By publishing, you agree to the Course Creator Terms & Conditions and content quality guidelines.
                                    </p>
                </div>
                </div>
                </div>
            </main>
        </div>
    )
}


export default Step4Publish;
