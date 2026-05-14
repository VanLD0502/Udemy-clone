import React, { createContext, useContext, useMemo } from "react";
import type { FlatCurriculumItem } from "@/features/common/types/course";

interface CurriculumContextType {
	items: FlatCurriculumItem[];
	actions: {
		onReplaceAsset: (lectureId: number, asset: any) => void;
		onRemoveAsset: (lectureId: number, assetId: number) => Promise<void>;
	};
}

const CurriculumContext = createContext<CurriculumContextType | undefined>(
	undefined,
);

export const CurriculumProvider: React.FC<{
	children: React.ReactNode;
	items: FlatCurriculumItem[];
	actions: CurriculumContextType["actions"];
}> = ({ children, items, actions }) => {
	// Gom cả data và actions vào một object memoized
	const value = useMemo(
		() => ({
			items,
			actions,
		}),
		[items, actions],
	); // Khi 'items' ở cha setCurriculumItems, 'value' này sẽ mới hoàn toàn

	return (
		<CurriculumContext.Provider value={value}>
			{children}
		</CurriculumContext.Provider>
	);
};

export const useCurriculum = () => {
	const context = useContext(CurriculumContext);
	if (!context) throw new Error("Phải bọc trong CurriculumProvider");
	return context;
};
