import { Link } from "react-router-dom";

const AnonymousHeader = () => {
	return (
		<div className="flex items-center gap-2">
			<Link to="/login">
				<button className="flex items-center justify-center h-10 px-5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap border border-slate-900 dark:border-white">
					Login
				</button>
			</Link>
			<Link to="/register">
				<button className="hidden sm:flex items-center justify-center h-10 px-5 rounded-full bg-primary text-white text-sm font-bold shadow-md shadow-primary/20 hover:bg-primary-dark transition-all transform hover:-translate-y-0.5 whitespace-nowrap">
					Sign up
				</button>
			</Link>
		</div>
	);
};

export default AnonymousHeader;
