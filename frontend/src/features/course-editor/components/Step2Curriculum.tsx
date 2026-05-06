import React from 'react';

const Step2Curriculum: React.FC<{ onNext: () => void; onBack: () => void; onExit: () => void }> = ({ onNext, onBack, onExit }) => {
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
                <div className="absolute top-1/2 left-0 w-1/2 h-0.5 bg-primary -translate-y-1/2"></div>
                {/* Step 1 */}
                <div className="relative flex flex-col items-center cursor-pointer" onClick={onBack}>
                <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shadow-md">
                <span className="material-icons-outlined text-lg">check</span>
                </div>
                <span className="absolute -bottom-8 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">Basic Info</span>
                </div>
                {/* Step 2 (Active) */}
                <div className="relative flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold ring-4 ring-primary/20 shadow-md">
                                        2
                                    </div>
                <span className="absolute -bottom-8 text-xs font-semibold text-primary uppercase tracking-wider whitespace-nowrap">Curriculum</span>
                </div>
                {/* Step 3 */}
                <div className="relative flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-slate-400">
                                        3
                                    </div>
                <span className="absolute -bottom-8 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">Pricing</span>
                </div>
                {/* Step 4 */}
                <div className="relative flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-slate-400">
                                        4
                                    </div>
                <span className="absolute -bottom-8 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">Publish</span>
                </div>
                </div>
                </div>
                {/* Curriculum Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-16">
                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-bold">Course Curriculum</h2>
                <p className="text-sm text-slate-500">2 Sections • 4 Lessons</p>
                </div>
                {/* Section 1 (Expanded) */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="p-4 flex items-center gap-4 bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                <div className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-primary">
                <span className="material-icons-outlined">drag_indicator</span>
                </div>
                <div className="flex-1 flex items-center gap-3">
                <span className="text-xs font-bold text-primary px-2 py-0.5 bg-primary/10 rounded">SECTION 01</span>
                <input className="bg-transparent border-none focus:ring-0 font-semibold text-lg p-0 w-full" placeholder="Section title..." type="text" defaultValue="Getting Started & Introduction"/>
                </div>
                <div className="flex items-center gap-2">
                <button className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                <span className="material-icons-outlined text-xl">delete_outline</span>
                </button>
                <button className="p-2 text-slate-400 hover:text-primary transition-colors">
                <span className="material-icons-outlined text-xl">expand_less</span>
                </button>
                </div>
                </div>
                <div className="p-4 space-y-3">
                {/* Lesson 1 */}
                <div className="group flex items-center gap-4 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-primary/50 transition-colors">
                <div className="cursor-grab active:cursor-grabbing text-slate-300 group-hover:text-primary transition-colors">
                <span className="material-icons-outlined">drag_indicator</span>
                </div>
                <div className="w-10 h-10 rounded bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-icons-outlined">play_circle</span>
                </div>
                <div className="flex-1">
                <input className="block w-full text-sm font-medium bg-transparent border-none focus:ring-0 p-0" placeholder="Lesson title..." type="text" defaultValue="Course Welcome & Roadmap"/>
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-tighter">Video Lesson • 05:20</span>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"><span className="material-icons-outlined text-lg">edit</span></button>
                <button className="p-1.5 text-slate-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 rounded"><span className="material-icons-outlined text-lg">delete</span></button>
                </div>
                </div>
                {/* Lesson 2 */}
                <div className="group flex items-center gap-4 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-primary/50 transition-colors">
                <div className="cursor-grab active:cursor-grabbing text-slate-300 group-hover:text-primary transition-colors">
                <span className="material-icons-outlined">drag_indicator</span>
                </div>
                <div className="w-10 h-10 rounded bg-orange-100 text-orange-600 flex items-center justify-center">
                <span className="material-icons-outlined">description</span>
                </div>
                <div className="flex-1">
                <input className="block w-full text-sm font-medium bg-transparent border-none focus:ring-0 p-0" placeholder="Lesson title..." type="text" defaultValue="Prerequisites and Required Materials"/>
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-tighter">PDF File • 1.2 MB</span>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"><span className="material-icons-outlined text-lg">edit</span></button>
                <button className="p-1.5 text-slate-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 rounded"><span className="material-icons-outlined text-lg">delete</span></button>
                </div>
                </div>
                {/* Add Lesson Trigger */}
                <div className="pt-4 border-t border-dashed border-slate-200 dark:border-slate-800 mt-2">
                <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Quick add content:</p>
                <div className="flex gap-2">
                <button className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-all">
                <span className="material-icons-outlined text-sm">add_circle</span> Video
                                                    </button>
                <button className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-all">
                <span className="material-icons-outlined text-sm">quiz</span> Quiz
                                                    </button>
                <button className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-orange-100 text-orange-700 hover:bg-orange-200 transition-all">
                <span className="material-icons-outlined text-sm">upload_file</span> File
                                                    </button>
                </div>
                </div>
                </div>
                </div>
                </div>
                {/* Section 2 (Collapsed) */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm opacity-80 hover:opacity-100 transition-opacity">
                <div className="p-4 flex items-center gap-4">
                <div className="cursor-grab active:cursor-grabbing text-slate-400">
                <span className="material-icons-outlined">drag_indicator</span>
                </div>
                <div className="flex-1 flex items-center gap-3">
                <span className="text-xs font-bold text-slate-400 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded">SECTION 02</span>
                <span className="font-semibold text-lg text-slate-600 dark:text-slate-400">Advanced Design Principles</span>
                </div>
                <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 mr-2">2 Lessons</span>
                <button className="p-2 text-slate-400 hover:text-primary transition-colors">
                <span className="material-icons-outlined text-xl">expand_more</span>
                </button>
                </div>
                </div>
                </div>
                {/* Add Section Button */}
                <button className="w-full py-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all group">
                <span className="material-icons-outlined text-3xl group-hover:scale-110 transition-transform">add_circle_outline</span>
                <span className="font-semibold">Add New Course Section</span>
                </button>
                </div>
                {/* Sidebar Panel */}
                <div className="space-y-6">
                {/* Instructor Tips Card */}
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3 text-primary">
                <span className="material-icons-outlined">lightbulb</span>
                <h3 className="font-bold">Pro Tips</h3>
                </div>
                <ul className="space-y-4 text-sm text-slate-600 dark:text-slate-400">
                <li className="flex gap-3">
                <span className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 shrink-0"></span>
                <span>Keep your sections concise. Aim for 3-7 lessons per section for better learning retention.</span>
                </li>
                <li className="flex gap-3">
                <span className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 shrink-0"></span>
                <span>Mix content types! Use Quizzes after complex topics to reinforce learning.</span>
                </li>
                <li className="flex gap-3">
                <span className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 shrink-0"></span>
                <span>You can drag and drop any section or lesson to reorder them instantly.</span>
                </li>
                </ul>
                </div>
                {/* Summary Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                <h3 className="font-bold mb-4">Course Preview</h3>
                <div className="rounded-lg overflow-hidden relative group cursor-pointer mb-4">
                <img alt="Course thumbnail preview" className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-500" data-alt="Modern digital workplace with laptop and notebook" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCdSmwsbexxMAmdpGLxCB9EwErAH43C5zUtsUOwLh9oJP0kETLaExvy74ToO6wUpTBQzMM_4kFD1jxdRQ3BERD1bFkpe22JecNK7uGbH1H5AVrXZ7m6S3a8dhWUt0HIwuMB1YNu-ZnX8z5Y4ZhieDT0-pjX7NAKmFqT_GDXeAPNoj0WLkv55LnrgCFLWkMC-ZW_k4R-9-E347MnZVIDSB0Qib1eDLqZodeuQT_nfOu8CtyASqS5DLHnSrv3vRc5EDuoQJXgCx9DLibd"/>
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-white text-xs font-bold uppercase tracking-widest px-3 py-1 border border-white rounded-full">Preview Layout</span>
                </div>
                </div>
                <div className="space-y-3">
                <div className="flex justify-between text-sm">
                <span className="text-slate-500">Total Duration</span>
                <span className="font-semibold text-slate-800 dark:text-white">1h 15m</span>
                </div>
                <div className="flex justify-between text-sm">
                <span className="text-slate-500">Estimated Effort</span>
                <span className="font-semibold text-slate-800 dark:text-white">Intermediate</span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-4">
                <div className="h-full bg-primary w-1/3"></div>
                </div>
                <p className="text-[10px] text-slate-400 text-center uppercase font-bold tracking-widest mt-1">Curriculum Completion: 35%</p>
                </div>
                </div>
                {/* Support Card */}
                <div className="bg-slate-900 text-white rounded-xl p-6 relative overflow-hidden">
                <div className="relative z-10">
                <h3 className="font-bold text-lg mb-2">Need Help?</h3>
                <p className="text-slate-400 text-sm mb-4">Our instructor support team is ready to assist you with curriculum design.</p>
                <button className="w-full py-2 bg-white text-slate-900 rounded-lg text-sm font-bold hover:bg-primary hover:text-white transition-colors">
                                            Contact Support
                                        </button>
                </div>
                {/* Abstract Background Pattern */}
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-primary/20 rounded-full blur-3xl"></div>
                </div>
                </div>
                </div>
            </main>
        </div>
    )
}


export default Step2Curriculum;
