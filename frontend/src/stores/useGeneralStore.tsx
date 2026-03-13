import { create } from "zustand";

interface GeneralData {
	title: string;
	loading: boolean;
	setLoading: (loading: boolean) => void;
}
export const useGeneralStore = create<GeneralData>()((set, get) => ({
	title: "",
	loading: false,
	setLoading: (loading: boolean) => set({ loading }),
}));
