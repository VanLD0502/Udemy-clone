import React, { useState } from 'react';

interface CreateCourseProps {
    onExit: () => void;
}

const Step1BasicInfo: React.FC<{ onNext: () => void; onExit: () => void }> = ({ onNext, onExit }) => {
     return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark font-display text-slate-800 dark:text-slate-200 pb-20">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-8 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white shadow-md shadow-primary/20">
            <span className="material-icons-round">school</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">EduFlow</span>
        </div>
        <div className="flex items-center gap-4">
            <button className="text-slate-500 hover:text-primary transition-colors font-bold text-sm px-4 py-2">Save Draft</button>
            <button onClick={onExit} className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl px-6 py-2.5 font-bold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">Exit</button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-12 px-6">
        <div className="mb-16">
            <div className="flex items-center justify-between relative">
                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 z-0"></div>
                <div className="absolute top-1/2 left-0 w-[16%] h-0.5 bg-primary -translate-y-1/2 z-0 transition-all duration-500"></div>
                
                {['Basic Info', 'Curriculum', 'Pricing', 'Publish'].map((step, index) => (
                     <div key={index} className="relative z-10 flex flex-col items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-background-dark transition-all duration-300 ${
                            index === 0 ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-110' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                        }`}>
                            <span className="font-bold text-sm">{index + 1}</span>
                        </div>
                        <span className={`text-xs font-bold uppercase tracking-wider transition-colors ${index === 0 ? 'text-primary' : 'text-slate-400'}`}>{step}</span>
                    </div>
                ))}
            </div>
        </div>

        <div className="mb-10 text-center md:text-left">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Basic Information</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Fill in the primary details to start building your course.</p>
        </div>

        <div className="bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-8 space-y-8">
                
                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider" htmlFor="course-title">Course Title</label>
                    <input 
                        id="course-title" 
                        type="text" 
                        className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-slate-400 text-sm font-medium"
                        placeholder="e.g., Advanced JavaScript Patterns"
                    />
                    <p className="text-xs text-slate-400 font-medium text-right">0/80</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider" htmlFor="category">Category</label>
                        <div className="relative">
                            <select id="category" className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all appearance-none cursor-pointer text-sm font-medium text-slate-700 dark:text-slate-300">
                                <option value="" disabled selected>Select a category</option>
                                <option value="development">Development</option>
                                <option value="design">Design</option>
                                <option value="business">Business</option>
                            </select>
                            <span className="material-icons-round absolute right-4 top-3.5 text-slate-400 pointer-events-none">expand_more</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Difficulty Level</label>
                        <div className="flex p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl">
                            <button className="flex-1 py-2 text-sm font-bold rounded-lg bg-white dark:bg-slate-700 shadow-sm text-primary transition-all">Beginner</button>
                            <button className="flex-1 py-2 text-sm font-bold rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-all">Intermediate</button>
                            <button className="flex-1 py-2 text-sm font-bold rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-all">Advanced</button>
                        </div>
                    </div>
                </div>

                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Course Description</label>
                    <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-primary focus-within:border-primary transition-all">
                        <div className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-2 flex gap-1">
                            {['format_bold', 'format_italic', 'format_list_bulleted'].map(icon => (
                                <button key={icon} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors text-slate-500">
                                    <span className="material-icons-round text-lg">{icon}</span>
                                </button>
                            ))}
                            <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 mx-2 self-center"></div>
                             {['link', 'image'].map(icon => (
                                <button key={icon} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors text-slate-500">
                                    <span className="material-icons-round text-lg">{icon}</span>
                                </button>
                            ))}
                        </div>
                        <textarea 
                            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border-none focus:ring-0 outline-none resize-none placeholder:text-slate-400 text-sm min-h-[160px]" 
                            placeholder="Tell your students what they will learn..."
                        ></textarea>
                    </div>
                </div>

                <div className="space-y-4">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Course Thumbnail</label>
                    <div className="flex flex-col md:flex-row gap-8 items-start">
                        <div className="w-full md:w-72 aspect-video bg-slate-50 dark:bg-slate-800 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center group hover:border-primary hover:bg-primary/5 transition-all cursor-pointer relative overflow-hidden">
                             <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center bg-white/50 dark:bg-black/50 backdrop-blur-sm z-10">
                                 <span className="bg-white text-primary px-3 py-1 rounded-full text-xs font-bold shadow-sm">Change Image</span>
                             </div>
                             <div className="relative z-0 flex flex-col items-center">
                                <span className="material-icons-round text-4xl text-slate-300 group-hover:text-primary transition-colors mb-2">cloud_upload</span>
                                <span className="text-xs font-bold text-slate-400 group-hover:text-primary transition-colors">Click to upload</span>
                             </div>
                        </div>
                        <div className="flex-1 space-y-4">
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">Upload your course thumbnail here. It must meet our course image quality standards to be accepted.</p>
                            <ul className="space-y-2">
                                {['1280 x 720 pixels', '.jpg, .jpeg, .gif, or .png', 'No text or logos on the image'].map((req, i) => (
                                    <li key={i} className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                                        <span className="material-icons-round text-sm text-emerald-500">check_circle</span> {req}
                                    </li>
                                ))}
                            </ul>
                            <button className="px-5 py-2.5 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 rounded-xl transition-all">Browse Files</button>
                        </div>
                    </div>
                </div>

            </div>
            
            <div className="bg-slate-50 dark:bg-slate-800/50 px-8 py-6 border-t border-slate-200 dark:border-slate-800 flex justify-end">
                <button onClick={onNext} className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center gap-2 hover:translate-x-1">
                    Next Step
                    <span className="material-icons-round text-lg">arrow_forward</span>
                </button>
            </div>
        </div>

        {/* Tip */}
        <div className="mt-8 flex items-start gap-4 bg-primary/5 border border-primary/10 p-5 rounded-2xl">
            <div className="bg-primary/20 p-2 rounded-full shrink-0">
                <span className="material-icons-round text-primary text-xl">lightbulb</span>
            </div>
            <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Pro Tip</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">A clear title and description can increase your course enrollment by up to 40%. Make sure to use relevant keywords that students might search for.</p>
            </div>
        </div>

      </main>
    </div>
    );
}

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

export const CreateCourse: React.FC<CreateCourseProps> = ({ onExit }) => {
    const [step, setStep] = useState(1);

    const nextStep = () => setStep(s => Math.min(s + 1, 4));
    const prevStep = () => setStep(s => Math.max(s - 1, 1));

    if (step === 1) return <Step1BasicInfo onNext={nextStep} onExit={onExit} />;
    if (step === 2) return <Step2Curriculum onNext={nextStep} onBack={prevStep} onExit={onExit} />;
    if (step === 3) return <Step3Pricing onNext={nextStep} onBack={prevStep} onExit={onExit} />;
    if (step === 4) return <Step4Publish onBack={prevStep} onExit={onExit} />;

    return null;
};