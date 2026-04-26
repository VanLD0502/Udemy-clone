import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface FilterOption {
	id: string | number;
	label: string;
	count?: number;
	icon?: React.ReactNode;
}

interface FilterSectionProps {
	title: string;
	options: FilterOption[];
	selectedValue: string | number | null | (string | number)[];
	onChange: (value: any) => void;
	defaultOpen?: boolean;
}

const FilterSection: React.FC<FilterSectionProps> = ({
	title,
	options,
	selectedValue,
	onChange,
	defaultOpen = true,
}) => {
	const [isOpen, setIsOpen] = useState(defaultOpen);

	const isOptionSelected = (id: string | number) => {
		if (Array.isArray(selectedValue)) {
			return selectedValue.some(
				(val) => val.toString() === id.toString(),
			);
		}
		return selectedValue?.toString() === id.toString();
	};

	const handleToggle = (id: string | number) => {
		if (Array.isArray(selectedValue)) {
			if (isOptionSelected(id)) {
				onChange(
					selectedValue.filter(
						(val) => val.toString() !== id.toString(),
					),
				);
			} else {
				onChange([...selectedValue, id.toString()]);
			}
		} else {
			// Toggle-Radio logic: if clicking the current selected, deselect it
			if (selectedValue === id.toString() || selectedValue === id) {
				onChange(null);
			} else {
				onChange(id);
			}
		}
	};

	return (
		<div className="border-b border-slate-100 dark:border-slate-800 pb-6 mb-6 last:border-0">
			<button
				onClick={() => setIsOpen(!isOpen)}
				className="flex items-center justify-between w-full mb-4 group cursor-pointer"
			>
				<h3 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white group-hover:text-primary transition-colors">
					{title}
				</h3>
				{isOpen ? (
					<ChevronUp className="size-4 text-slate-400 group-hover:text-primary" />
				) : (
					<ChevronDown className="size-4 text-slate-400 group-hover:text-primary" />
				)}
			</button>

			<AnimatePresence initial={false}>
				{isOpen && (
					<motion.div
						initial={{ height: 0, opacity: 0 }}
						animate={{ height: "auto", opacity: 1 }}
						exit={{ height: 0, opacity: 0 }}
						transition={{ duration: 0.3, ease: "easeInOut" }}
						className="overflow-hidden"
					>
						<div className="space-y-2.5">
							{options.map((option) => {
								const isSelected = isOptionSelected(option.id);

								return (
									<label
										key={option.id}
										className="flex items-center gap-3 cursor-pointer group"
									>
										<div className="relative flex items-center">
											<input
												type="checkbox"
												checked={isSelected}
												onChange={() =>
													handleToggle(option.id)
												}
												className="peer appearance-none size-4 border-2 border-slate-200 dark:border-slate-700 rounded-sm checked:bg-primary checked:border-primary transition-all duration-200 cursor-pointer"
											/>
											<motion.div
												initial={false}
												animate={{
													scale: isSelected ? 1 : 0,
												}}
												className="absolute inset-0 flex items-center justify-center pointer-events-none"
											>
												<svg
													className="size-3 text-white fill-current"
													viewBox="0 0 20 20"
												>
													<path
														fillRule="evenodd"
														d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
														clipRule="evenodd"
													/>
												</svg>
											</motion.div>
										</div>

										<div className="flex-1 flex items-center justify-between">
											<span
												className={`text-sm font-bold transition-colors ${
													isSelected
														? "text-primary"
														: "text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white"
												}`}
											>
												{option.icon && (
													<span className="mr-2 inline-flex align-middle">
														{option.icon}
													</span>
												)}
												{option.label}
											</span>
											{option.count !== undefined && (
												<span className="text-[10px] font-black text-slate-300 dark:text-slate-600">
													(
													{option.count.toLocaleString()}
													)
												</span>
											)}
										</div>
									</label>
								);
							})}
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

export default FilterSection;
