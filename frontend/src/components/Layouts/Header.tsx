import { motion } from "framer-motion";
import { useState } from "react";
import { Button } from "../ui/button";
import { Bell, PlusCircle, Search, User } from "lucide-react";
import MiddleHeader from "./MiddleHeader";
import { useAuthStore } from "@/stores/useAuthStore";
import UserDropdown from "../Auth/UserDropdown";
import SearchSystem from "./SearchSystem";
import { Link, useNavigate } from "react-router-dom";
import AnonymousHeader from "./AnonymousHeader";
import UserHeader from "./UserHeader";

const Header = () => {
	const user = useAuthStore((state) => state.user);
	// </header><nav classNameName="flex gap-8">
	return (
		<header className="sticky top-0 z-50 w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm">
			<div className="container mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
				<div className="flex items-center gap-2 md:gap-8 flex-shrink-0">
					<Link
						className="flex items-center gap-2 text-slate-900 dark:text-white group"
						to="/"
					>
						<div className="size-8 text-primary">
							<span className="material-symbols-outlined text-4xl leading-none">
								school
							</span>
						</div>
						<h2 className="hidden md:block text-xl font-bold tracking-tight group-hover:text-primary transition-colors">
							LearnSphere
						</h2>
					</Link>
				</div>
				<div className="flex-1 max-w-2xl px-4 hidden sm:block">
					<SearchSystem />
				</div>
				<div className="flex items-center gap-3 md:gap-6 flex-shrink-0">
					<div className="flex items-center gap-3">
						<button className="sm:hidden text-slate-600 dark:text-slate-300">
							<span className="material-symbols-outlined">
								search
							</span>
						</button>

						{user ? (
							<UserHeader user={user} />
						) : (
							<AnonymousHeader />
						)}
					</div>
				</div>
			</div>
		</header>
	);
};

export default Header;
