import React from 'react';

interface HeaderProps {
  title: string;
  subtitle: string;
  showSearch?: boolean;
  action?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle, showSearch = true, action }) => {
  return (
    <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 px-8 py-4 flex items-center justify-between transition-all duration-300">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{title}</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5 font-medium">{subtitle}</p>
      </div>
      <div className="flex items-center gap-4">
        {showSearch && (
          <div className="relative hidden md:block group">
            <input
              type="text"
              placeholder="Search..."
              className="pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border-transparent focus:bg-white dark:focus:bg-slate-900 border-2 rounded-xl text-sm focus:ring-0 focus:border-primary w-64 transition-all duration-200"
            />
            <span className="material-icons-round absolute left-3 top-3 text-slate-400 group-focus-within:text-primary transition-colors text-sm">
              search
            </span>
          </div>
        )}
        
        {action}

        <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 mx-1 hidden md:block"></div>

        <button className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl relative transition-all">
          <span className="material-icons-round">notifications</span>
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
        </button>

        <div className="h-10 w-10 rounded-full overflow-hidden border-2 border-white dark:border-slate-800 shadow-sm cursor-pointer hover:ring-2 hover:ring-primary hover:ring-offset-2 transition-all">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBJ4QpDpGbRBJlwm5pMKwzsFWr-O-qlXpBUfkxCcIMeoYyTMG7OrTJ8_cFCcWasNhDGHTQJJqsLNKXVxkg693KwlAl_-R8l8gSmNRchQ95c4ZZ9en2uAjobAeMWlemgNJLxYVIgRYS7R20syxWt6yUoJQJyHG-78LdK7wSW6mBtVsY0hIWDq8qBlFivjaYfQnqOWpDBV_1pBJTrWUZVgAcg69hNL87PNy29-mEQkYT01uPFdmV4J051HIZivN0ZoPcuZIu8cU4NnpkW"
            alt="Profile"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </header>
  );
};
