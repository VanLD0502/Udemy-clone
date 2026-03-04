import React from 'react';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
  const menuItems = [
    { id: 'dashboard', icon: 'dashboard', label: 'Dashboard' },
    { id: 'courses', icon: 'menu_book', label: 'My Courses' },
    { id: 'students', icon: 'group', label: 'Students' },
    { id: 'assignments', icon: 'assignment', label: 'Assignments' },
    { id: 'reports', icon: 'bar_chart', label: 'Reports' },
  ];

  const adminItems = [
    { id: 'admin-categories', icon: 'category', label: 'Categories' },
    { id: 'admin-requests', icon: 'assignment_turned_in', label: 'Course Requests' },
  ];

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col fixed h-full z-50 transition-all duration-300 overflow-y-auto no-scrollbar">
      <div className="p-6 flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('dashboard')}>
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg shadow-primary/20">
          <span className="material-icons-round">school</span>
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">EduFlow</span>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {menuItems.map((item) => {
          const isActive = currentPage === item.id || (currentPage === 'create-course' && item.id === 'courses');
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-primary text-white shadow-md shadow-primary/20'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className={`material-icons-round transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'}`}>
                {item.icon}
              </span>
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}

        <div className="pt-4 pb-2">
            <p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Admin</p>
        </div>

        {adminItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-primary text-white shadow-md shadow-primary/20'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className={`material-icons-round transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'}`}>
                {item.icon}
              </span>
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}

        <div className="pt-4 pb-2">
            <p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">System</p>
        </div>
         <button
              onClick={() => onNavigate('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                currentPage === 'settings'
                  ? 'bg-primary text-white shadow-md shadow-primary/20'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className={`material-icons-round transition-colors ${currentPage === 'settings' ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'}`}>
                settings
              </span>
              <span className="font-medium">Settings</span>
            </button>

      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 mt-2">
        <div className="bg-primary/5 dark:bg-primary/10 p-4 rounded-xl border border-primary/10">
          <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2 flex items-center justify-between">
            Storage
            <span className="material-icons-round text-sm">cloud_queue</span>
          </p>
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full mb-2 overflow-hidden">
            <div className="bg-primary h-2 rounded-full w-3/4 animate-pulse"></div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">7.5 GB of 10 GB used</p>
        </div>
      </div>
    </aside>
  );
};