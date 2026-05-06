import React from 'react';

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


export default Step1BasicInfo;
