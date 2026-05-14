import React from "react";
import { cn } from "@/shared/lib/utils";

type TabId = "courseContent" | "overview" | "qa" | "ratings" | "announcements";

type Tab = {
    id: TabId;
    label: string;
    icon: string;
};

const allTabs: Tab[] = [
    { id: "courseContent", label: "Course Content", icon: "list_alt" },
    { id: "overview", label: "Overview", icon: "info" },
    { id: "qa", label: "Q&A", icon: "forum" },
    { id: "ratings", label: "Ratings", icon: "star" },
    { id: "announcements", label: "Announcements", icon: "campaign" },
];

type CourseViewTabsProps = {
    activeTab: TabId;
    onTabChange: (id: TabId) => void;
    isTheaterMode: boolean;
};

const CourseViewTabs: React.FC<CourseViewTabsProps> = ({ activeTab, onTabChange, isTheaterMode }) => {
    // Show "Course Content" tab ONLY in theater mode as it's already in the sidebar otherwise
    const visibleTabs = allTabs.filter(tab => {
        if (tab.id === "courseContent") return isTheaterMode;
        return true;
    });

    return (
        <div className="border-b border-slate-200 dark:border-slate-800 mb-4 overflow-x-auto no-scrollbar">
            <div className="flex gap-6 min-w-max">
                {visibleTabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => onTabChange(tab.id)}
                            className={cn(
                                "flex items-center gap-2 border-b-[3px] pb-3 transition-all duration-200 whitespace-nowrap group",
                                isActive 
                                    ? "border-primary text-primary font-bold" 
                                    : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-900 dark:hover:border-slate-200"
                            )}
                        >
                            <span 
                                className={cn(
                                    "material-symbols-outlined text-lg transition-all duration-200",
                                    isActive ? "fill-[1]" : "fill-[0]"
                                )}
                                style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                            >
                                {tab.icon}
                            </span>
                            <span className="font-lexend tracking-tight uppercase text-[12px]">{tab.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default CourseViewTabs;
